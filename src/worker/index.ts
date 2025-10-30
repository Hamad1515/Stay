import { Hono } from "hono";
import { cors } from "hono/cors";
import { getCookie, setCookie } from "hono/cookie";
import {
  exchangeCodeForSessionToken,
  getOAuthRedirectUrl,
  authMiddleware,
  deleteSession,
  MOCHA_SESSION_TOKEN_COOKIE_NAME,
} from "@getmocha/users-service/backend";
import {
  SearchFiltersSchema,
  CreateBookingSchema,
  CreateReviewSchema,
  CreateUserProfileSchema,
  CreatePropertySchema,
  CreatePaymentGroupSchema,
} from "@/shared/types";

// Augment the Env interface to include Mocha Users Service environment variables
interface Env {
  DB: D1Database;
  MOCHA_USERS_SERVICE_API_URL: string;
  MOCHA_USERS_SERVICE_API_KEY: string;
}

const app = new Hono<{ Bindings: Env }>();

// Enable CORS
app.use('*', cors({
  origin: ['http://localhost:5173', 'https://localhost:5173'],
  credentials: true,
}));

// Authentication routes
app.get('/api/oauth/google/redirect_url', async (c) => {
  try {
    const redirectUrl = await getOAuthRedirectUrl('google', {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });
    return c.json({ redirectUrl }, 200);
  } catch (error) {
    return c.json({ error: 'Failed to get redirect URL' }, 500);
  }
});

app.post("/api/sessions", async (c) => {
  try {
    const body = await c.req.json();
    if (!body.code) {
      return c.json({ error: "No authorization code provided" }, 400);
    }

    const sessionToken = await exchangeCodeForSessionToken(body.code, {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });

    setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      path: "/",
      sameSite: "none",
      secure: true,
      maxAge: 60 * 24 * 60 * 60, // 60 days
    });

    return c.json({ success: true }, 200);
  } catch (error) {
    return c.json({ error: 'Failed to exchange code for session token' }, 500);
  }
});

app.get("/api/users/me", authMiddleware, async (c) => {
  const user = c.get("user");
  
  // Get user profile if exists
  const profile = await c.env.DB.prepare(
    'SELECT * FROM user_profiles WHERE user_id = ?'
  ).bind(user!.id).first();

  return c.json({ ...user, profile });
});

app.get('/api/logout', async (c) => {
  try {
    const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);
    
    if (typeof sessionToken === 'string') {
      await deleteSession(sessionToken, {
        apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
        apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
      });
    }

    setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, '', {
      httpOnly: true,
      path: '/',
      sameSite: 'none',
      secure: true,
      maxAge: 0,
    });

    return c.json({ success: true }, 200);
  } catch (error) {
    return c.json({ error: 'Failed to logout' }, 500);
  }
});

// User profile routes
app.post('/api/user/profile', authMiddleware, async (c) => {
  try {
    const user = c.get('user')!;
    const body = await c.req.json();
    const profileData = CreateUserProfileSchema.parse(body);

    await c.env.DB.prepare(`
      INSERT OR REPLACE INTO user_profiles (user_id, role, first_name, last_name, phone)
      VALUES (?, ?, ?, ?, ?)
    `).bind(
      user.id,
      profileData.role,
      profileData.first_name || null,
      profileData.last_name || null,
      profileData.phone || null
    ).run();

    return c.json({ success: true }, 201);
  } catch (error) {
    return c.json({ error: 'Failed to create user profile' }, 500);
  }
});

// Properties routes
app.get('/api/properties', async (c) => {
  try {
    const url = new URL(c.req.url);
    const filters = SearchFiltersSchema.partial().parse({
      city: url.searchParams.get('city') || undefined,
      check_in: url.searchParams.get('check_in') || undefined,
      check_out: url.searchParams.get('check_out') || undefined,
      guests: url.searchParams.get('guests') ? parseInt(url.searchParams.get('guests')!) : undefined,
      property_type: url.searchParams.get('property_type') || undefined,
      sports_field_type: url.searchParams.get('sports_field_type') || undefined,
      field_size: url.searchParams.get('field_size') || undefined,
      turf_type: url.searchParams.get('turf_type') || undefined,
      min_price: url.searchParams.get('min_price') ? parseFloat(url.searchParams.get('min_price')!) : undefined,
      max_price: url.searchParams.get('max_price') ? parseFloat(url.searchParams.get('max_price')!) : undefined,
      sort_by: url.searchParams.get('sort_by') || undefined,
    });

    let query = 'SELECT * FROM properties WHERE is_active = 1';
    const params: any[] = [];

    if (filters.city) {
      query += ' AND city LIKE ?';
      params.push(`%${filters.city}%`);
    }

    if (filters.property_type) {
      query += ' AND property_type = ?';
      params.push(filters.property_type);
    }

    if (filters.sports_field_type) {
      query += ' AND sports_field_type = ?';
      params.push(filters.sports_field_type);
    }

    if (filters.field_size) {
      query += ' AND field_size = ?';
      params.push(filters.field_size);
    }

    if (filters.turf_type) {
      query += ' AND turf_type = ?';
      params.push(filters.turf_type);
    }

    if (filters.guests) {
      query += ' AND max_guests >= ?';
      params.push(filters.guests);
    }

    if (filters.min_price) {
      query += ' AND price_per_night >= ?';
      params.push(filters.min_price);
    }

    if (filters.max_price) {
      query += ' AND price_per_night <= ?';
      params.push(filters.max_price);
    }

    // Add sorting
    switch (filters.sort_by) {
      case 'price_low':
        query += ' ORDER BY price_per_night ASC';
        break;
      case 'price_high':
        query += ' ORDER BY price_per_night DESC';
        break;
      case 'newest':
        query += ' ORDER BY created_at DESC';
        break;
      default:
        query += ' ORDER BY created_at DESC';
    }

    const { results } = await c.env.DB.prepare(query).bind(...params).all();
    return c.json(results);
  } catch (error) {
    return c.json({ error: 'Failed to fetch properties' }, 500);
  }
});

app.get('/api/properties/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'));
    const property = await c.env.DB.prepare(
      'SELECT * FROM properties WHERE id = ? AND is_active = 1'
    ).bind(id).first();

    if (!property) {
      return c.json({ error: 'Property not found' }, 404);
    }

    return c.json(property);
  } catch (error) {
    return c.json({ error: 'Failed to fetch property' }, 500);
  }
});

// Owner property management
app.post('/api/owner/properties', authMiddleware, async (c) => {
  try {
    const user = c.get('user')!;
    const body = await c.req.json();
    const propertyData = CreatePropertySchema.parse(body);

    // Check if user is an owner
    const profile = await c.env.DB.prepare(
      'SELECT role FROM user_profiles WHERE user_id = ?'
    ).bind(user.id).first() as { role: string } | null;

    if (!profile || profile.role !== 'owner') {
      return c.json({ error: 'Only owners can create properties' }, 403);
    }

    const result = await c.env.DB.prepare(`
      INSERT INTO properties (
        owner_id, name, description, property_type, city, address, latitude, longitude,
        price_per_night, max_guests, bedrooms, bathrooms, images, amenities, instant_booking,
        sports_field_type, field_size, turf_type, available_time_slots
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      user.id,
      propertyData.name,
      propertyData.description || null,
      propertyData.property_type,
      propertyData.city,
      propertyData.address || null,
      propertyData.latitude || null,
      propertyData.longitude || null,
      propertyData.price_per_night,
      propertyData.max_guests,
      propertyData.bedrooms || 0,
      propertyData.bathrooms || 0,
      JSON.stringify(propertyData.images || []),
      JSON.stringify(propertyData.amenities || []),
      propertyData.instant_booking || false,
      propertyData.sports_field_type || null,
      propertyData.field_size || null,
      propertyData.turf_type || null,
      JSON.stringify(propertyData.available_time_slots || [])
    ).run();

    return c.json({ id: result.meta.last_row_id }, 201);
  } catch (error) {
    return c.json({ error: 'Failed to create property' }, 500);
  }
});

app.get('/api/owner/properties', authMiddleware, async (c) => {
  try {
    const user = c.get('user')!;
    const { results } = await c.env.DB.prepare(
      'SELECT * FROM properties WHERE owner_id = ? ORDER BY created_at DESC'
    ).bind(user.id).all();

    return c.json(results);
  } catch (error) {
    return c.json({ error: 'Failed to fetch owner properties' }, 500);
  }
});

app.get('/api/owner/bookings', authMiddleware, async (c) => {
  try {
    const user = c.get('user')!;
    const { results } = await c.env.DB.prepare(`
      SELECT b.*, p.name as property_name 
      FROM bookings b 
      JOIN properties p ON b.property_id = p.id 
      WHERE p.owner_id = ? 
      ORDER BY b.created_at DESC
    `).bind(user.id).all();

    return c.json(results);
  } catch (error) {
    return c.json({ error: 'Failed to fetch owner bookings' }, 500);
  }
});

app.get('/api/owner/earnings', authMiddleware, async (c) => {
  try {
    const user = c.get('user')!;
    const { results } = await c.env.DB.prepare(
      'SELECT * FROM owner_earnings WHERE owner_id = ? ORDER BY created_at DESC'
    ).bind(user.id).all();

    return c.json(results);
  } catch (error) {
    return c.json({ error: 'Failed to fetch owner earnings' }, 500);
  }
});

// Reviews for a property
app.get('/api/properties/:id/reviews', async (c) => {
  try {
    const id = parseInt(c.req.param('id'));
    const { results } = await c.env.DB.prepare(
      'SELECT * FROM reviews WHERE property_id = ? ORDER BY created_at DESC'
    ).bind(id).all();

    return c.json(results);
  } catch (error) {
    return c.json({ error: 'Failed to fetch reviews' }, 500);
  }
});

// Bookings routes (protected)
app.post('/api/bookings', authMiddleware, async (c) => {
  try {
    const user = c.get('user')!;
    const body = await c.req.json();
    const bookingData = CreateBookingSchema.parse(body);

    // Calculate total price (simplified - you might want to add seasonal pricing logic)
    const property = await c.env.DB.prepare(
      'SELECT price_per_night, owner_id FROM properties WHERE id = ? AND is_active = 1'
    ).bind(bookingData.property_id).first() as { price_per_night: number; owner_id: string } | null;

    if (!property) {
      return c.json({ error: 'Property not found' }, 404);
    }

    const checkIn = new Date(bookingData.check_in_date);
    const checkOut = new Date(bookingData.check_out_date);
    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    const totalPrice = nights * property.price_per_night;

    const result = await c.env.DB.prepare(`
      INSERT INTO bookings (property_id, user_id, check_in_date, check_out_date, guests, total_price, special_requests)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(
      bookingData.property_id,
      user.id,
      bookingData.check_in_date,
      bookingData.check_out_date,
      bookingData.guests,
      totalPrice,
      bookingData.special_requests || null
    ).run();

    // Create owner earnings record
    const commissionRate = 0.15; // 15% commission
    const commissionAmount = totalPrice * commissionRate;
    const netAmount = totalPrice - commissionAmount;

    await c.env.DB.prepare(`
      INSERT INTO owner_earnings (owner_id, property_id, booking_id, amount, commission_rate, commission_amount, net_amount, payment_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      property.owner_id,
      bookingData.property_id,
      result.meta.last_row_id,
      totalPrice,
      commissionRate,
      commissionAmount,
      netAmount,
      bookingData.check_out_date
    ).run();

    return c.json({ id: result.meta.last_row_id, total_price: totalPrice }, 201);
  } catch (error) {
    return c.json({ error: 'Failed to create booking' }, 500);
  }
});

app.get('/api/bookings', authMiddleware, async (c) => {
  try {
    const user = c.get('user')!;
    const { results } = await c.env.DB.prepare(
      'SELECT * FROM bookings WHERE user_id = ? ORDER BY created_at DESC'
    ).bind(user.id).all();

    return c.json(results);
  } catch (error) {
    return c.json({ error: 'Failed to fetch bookings' }, 500);
  }
});

// Group payment routes
app.post('/api/payment-groups', authMiddleware, async (c) => {
  try {
    const user = c.get('user')!;
    const body = await c.req.json();
    const groupData = CreatePaymentGroupSchema.parse(body);

    // Get booking details
    const booking = await c.env.DB.prepare(
      'SELECT total_price FROM bookings WHERE id = ? AND user_id = ?'
    ).bind(groupData.booking_id, user.id).first() as { total_price: number } | null;

    if (!booking) {
      return c.json({ error: 'Booking not found' }, 404);
    }

    const numberOfPeople = groupData.member_names.length;
    const amountPerPerson = booking.total_price / numberOfPeople;
    const paymentLinkId = `pg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Create payment group
    const groupResult = await c.env.DB.prepare(`
      INSERT INTO payment_groups (booking_id, organizer_user_id, total_amount, number_of_people, amount_per_person, payment_link_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(
      groupData.booking_id,
      user.id,
      booking.total_price,
      numberOfPeople,
      amountPerPerson,
      paymentLinkId
    ).run();

    // Create payment group members
    for (let i = 0; i < numberOfPeople; i++) {
      await c.env.DB.prepare(`
        INSERT INTO payment_group_members (payment_group_id, name, email, phone, amount_due)
        VALUES (?, ?, ?, ?, ?)
      `).bind(
        groupResult.meta.last_row_id,
        groupData.member_names[i],
        groupData.member_emails?.[i] || null,
        groupData.member_phones?.[i] || null,
        amountPerPerson
      ).run();
    }

    return c.json({ 
      id: groupResult.meta.last_row_id, 
      payment_link_id: paymentLinkId,
      amount_per_person: amountPerPerson 
    }, 201);
  } catch (error) {
    return c.json({ error: 'Failed to create payment group' }, 500);
  }
});

app.get('/api/payment-groups/:linkId', async (c) => {
  try {
    const linkId = c.req.param('linkId');
    
    const group = await c.env.DB.prepare(
      'SELECT * FROM payment_groups WHERE payment_link_id = ?'
    ).bind(linkId).first();

    if (!group) {
      return c.json({ error: 'Payment group not found' }, 404);
    }

    const { results: members } = await c.env.DB.prepare(
      'SELECT * FROM payment_group_members WHERE payment_group_id = ?'
    ).bind(group.id).all();

    return c.json({ group, members });
  } catch (error) {
    return c.json({ error: 'Failed to fetch payment group' }, 500);
  }
});

// Subscription plans
app.get('/api/subscription-plans', async (c) => {
  try {
    const { results } = await c.env.DB.prepare(
      'SELECT * FROM subscription_plans WHERE is_active = 1 ORDER BY duration_months ASC'
    ).all();

    return c.json(results);
  } catch (error) {
    return c.json({ error: 'Failed to fetch subscription plans' }, 500);
  }
});

app.post('/api/subscriptions', authMiddleware, async (c) => {
  try {
    const user = c.get('user')!;
    const body = await c.req.json();
    const { plan_id } = body;

    const plan = await c.env.DB.prepare(
      'SELECT * FROM subscription_plans WHERE id = ? AND is_active = 1'
    ).bind(plan_id).first() as any;

    if (!plan) {
      return c.json({ error: 'Subscription plan not found' }, 404);
    }

    const startDate = new Date().toISOString().split('T')[0];
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + plan.duration_months);

    const result = await c.env.DB.prepare(`
      INSERT INTO user_subscriptions (user_id, plan_id, start_date, end_date)
      VALUES (?, ?, ?, ?)
    `).bind(
      user.id,
      plan_id,
      startDate,
      endDate.toISOString().split('T')[0]
    ).run();

    return c.json({ id: result.meta.last_row_id }, 201);
  } catch (error) {
    return c.json({ error: 'Failed to create subscription' }, 500);
  }
});

// Reviews routes (protected)
app.post('/api/reviews', authMiddleware, async (c) => {
  try {
    const user = c.get('user')!;
    const body = await c.req.json();
    const reviewData = CreateReviewSchema.parse(body);

    const result = await c.env.DB.prepare(`
      INSERT INTO reviews (property_id, user_id, rating, title, comment)
      VALUES (?, ?, ?, ?, ?)
    `).bind(
      reviewData.property_id,
      user.id,
      reviewData.rating,
      reviewData.title || null,
      reviewData.comment || null
    ).run();

    return c.json({ id: result.meta.last_row_id }, 201);
  } catch (error) {
    return c.json({ error: 'Failed to create review' }, 500);
  }
});

// Favorites routes (protected)
app.post('/api/favorites/:propertyId', authMiddleware, async (c) => {
  try {
    const user = c.get('user')!;
    const propertyId = parseInt(c.req.param('propertyId'));

    await c.env.DB.prepare(`
      INSERT OR IGNORE INTO user_favorites (user_id, property_id)
      VALUES (?, ?)
    `).bind(user.id, propertyId).run();

    return c.json({ success: true }, 201);
  } catch (error) {
    return c.json({ error: 'Failed to add favorite' }, 500);
  }
});

app.delete('/api/favorites/:propertyId', authMiddleware, async (c) => {
  try {
    const user = c.get('user')!;
    const propertyId = parseInt(c.req.param('propertyId'));

    await c.env.DB.prepare(`
      DELETE FROM user_favorites WHERE user_id = ? AND property_id = ?
    `).bind(user.id, propertyId).run();

    return c.json({ success: true }, 200);
  } catch (error) {
    return c.json({ error: 'Failed to remove favorite' }, 500);
  }
});

app.get('/api/favorites', authMiddleware, async (c) => {
  try {
    const user = c.get('user')!;
    const { results } = await c.env.DB.prepare(`
      SELECT p.* FROM properties p
      JOIN user_favorites uf ON p.id = uf.property_id
      WHERE uf.user_id = ? AND p.is_active = 1
      ORDER BY uf.created_at DESC
    `).bind(user.id).all();

    return c.json(results);
  } catch (error) {
    return c.json({ error: 'Failed to fetch favorites' }, 500);
  }
});

// Notifications routes (protected)
app.get('/api/notifications', authMiddleware, async (c) => {
  try {
    const user = c.get('user')!;
    const { results } = await c.env.DB.prepare(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC'
    ).bind(user.id).all();

    return c.json(results);
  } catch (error) {
    return c.json({ error: 'Failed to fetch notifications' }, 500);
  }
});

app.patch('/api/notifications/:id/read', authMiddleware, async (c) => {
  try {
    const user = c.get('user')!;
    const id = parseInt(c.req.param('id'));

    await c.env.DB.prepare(`
      UPDATE notifications SET is_read = 1, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND user_id = ?
    `).bind(id, user.id).run();

    return c.json({ success: true }, 200);
  } catch (error) {
    return c.json({ error: 'Failed to mark notification as read' }, 500);
  }
});

export default app;

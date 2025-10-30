import z from "zod";

// Property types - now includes sports fields
export const PropertyTypeSchema = z.enum(['chalet', 'camp', 'farm', 'rest_house', 'sports_field']);
export type PropertyType = z.infer<typeof PropertyTypeSchema>;

// Sports field specific types
export const SportsFieldTypeSchema = z.enum(['football', 'padel', 'basketball', 'tennis']);
export type SportsFieldType = z.infer<typeof SportsFieldTypeSchema>;

export const FieldSizeSchema = z.enum(['small', 'medium', 'large', 'full_size']);
export type FieldSize = z.infer<typeof FieldSizeSchema>;

export const TurfTypeSchema = z.enum(['natural_grass', 'artificial_turf', 'indoor_court']);
export type TurfType = z.infer<typeof TurfTypeSchema>;

// User roles
export const UserRoleSchema = z.enum(['owner', 'customer']);
export type UserRole = z.infer<typeof UserRoleSchema>;

// User profile schema
export const UserProfileSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  role: UserRoleSchema,
  first_name: z.string().nullable(),
  last_name: z.string().nullable(),
  phone: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type UserProfile = z.infer<typeof UserProfileSchema>;

// Property schema - enhanced with sports fields
export const PropertySchema = z.object({
  id: z.number(),
  owner_id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  property_type: PropertyTypeSchema,
  city: z.string(),
  address: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  price_per_night: z.number(),
  max_guests: z.number(),
  bedrooms: z.number(),
  bathrooms: z.number(),
  images: z.string(), // JSON array of image URLs
  amenities: z.string(), // JSON array of amenities
  is_active: z.boolean(),
  instant_booking: z.boolean(),
  // Sports field specific fields
  sports_field_type: SportsFieldTypeSchema.nullable(),
  field_size: FieldSizeSchema.nullable(),
  turf_type: TurfTypeSchema.nullable(),
  available_time_slots: z.string().nullable(), // JSON array of time slots
  created_at: z.string(),
  updated_at: z.string(),
});

export type Property = z.infer<typeof PropertySchema>;

// Subscription plans
export const SubscriptionPlanSchema = z.object({
  id: z.number(),
  name: z.string(),
  duration_months: z.number(),
  base_monthly_price: z.number(),
  discounted_monthly_price: z.number(),
  total_price: z.number(),
  features: z.string(), // JSON array of features
  is_active: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type SubscriptionPlan = z.infer<typeof SubscriptionPlanSchema>;

// User subscriptions
export const SubscriptionStatusSchema = z.enum(['active', 'expired', 'cancelled']);
export type SubscriptionStatus = z.infer<typeof SubscriptionStatusSchema>;

export const UserSubscriptionSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  plan_id: z.number(),
  start_date: z.string(),
  end_date: z.string(),
  status: SubscriptionStatusSchema,
  payment_reference: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type UserSubscription = z.infer<typeof UserSubscriptionSchema>;

// Group payment system
export const PaymentGroupStatusSchema = z.enum(['pending', 'partial', 'completed', 'cancelled']);
export type PaymentGroupStatus = z.infer<typeof PaymentGroupStatusSchema>;

export const PaymentGroupSchema = z.object({
  id: z.number(),
  booking_id: z.number(),
  organizer_user_id: z.string(),
  total_amount: z.number(),
  number_of_people: z.number(),
  amount_per_person: z.number(),
  payment_link_id: z.string(),
  status: PaymentGroupStatusSchema,
  created_at: z.string(),
  updated_at: z.string(),
});

export type PaymentGroup = z.infer<typeof PaymentGroupSchema>;

export const PaymentStatusSchema = z.enum(['pending', 'paid', 'failed']);
export type PaymentStatus = z.infer<typeof PaymentStatusSchema>;

export const PaymentGroupMemberSchema = z.object({
  id: z.number(),
  payment_group_id: z.number(),
  name: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  amount_due: z.number(),
  amount_paid: z.number(),
  payment_status: PaymentStatusSchema,
  payment_reference: z.string().nullable(),
  paid_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type PaymentGroupMember = z.infer<typeof PaymentGroupMemberSchema>;

// Owner earnings
export const EarningsStatusSchema = z.enum(['pending', 'paid', 'withheld']);
export type EarningsStatus = z.infer<typeof EarningsStatusSchema>;

export const OwnerEarningsSchema = z.object({
  id: z.number(),
  owner_id: z.string(),
  property_id: z.number(),
  booking_id: z.number(),
  amount: z.number(),
  commission_rate: z.number(),
  commission_amount: z.number(),
  net_amount: z.number(),
  payment_date: z.string(),
  status: EarningsStatusSchema,
  created_at: z.string(),
  updated_at: z.string(),
});

export type OwnerEarnings = z.infer<typeof OwnerEarningsSchema>;

// Booking status
export const BookingStatusSchema = z.enum(['pending', 'confirmed', 'cancelled', 'completed']);
export type BookingStatus = z.infer<typeof BookingStatusSchema>;

// Booking schema
export const BookingSchema = z.object({
  id: z.number(),
  property_id: z.number(),
  user_id: z.string(),
  check_in_date: z.string(),
  check_out_date: z.string(),
  guests: z.number(),
  total_price: z.number(),
  status: BookingStatusSchema,
  special_requests: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Booking = z.infer<typeof BookingSchema>;

// Review schema
export const ReviewSchema = z.object({
  id: z.number(),
  property_id: z.number(),
  user_id: z.string(),
  booking_id: z.number().nullable(),
  rating: z.number().min(1).max(5),
  title: z.string().nullable(),
  comment: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Review = z.infer<typeof ReviewSchema>;

// Search filters - enhanced with sports fields
export const SearchFiltersSchema = z.object({
  city: z.string().optional(),
  check_in: z.string().optional(),
  check_out: z.string().optional(),
  guests: z.number().optional(),
  property_type: PropertyTypeSchema.optional(),
  sports_field_type: SportsFieldTypeSchema.optional(),
  field_size: FieldSizeSchema.optional(),
  turf_type: TurfTypeSchema.optional(),
  min_price: z.number().optional(),
  max_price: z.number().optional(),
  amenities: z.array(z.string()).optional(),
  sort_by: z.enum(['price_low', 'price_high', 'rating', 'newest']).optional(),
});

export type SearchFilters = z.infer<typeof SearchFiltersSchema>;

// API request/response schemas
export const CreateUserProfileSchema = z.object({
  role: UserRoleSchema,
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  phone: z.string().optional(),
});

export const CreatePropertySchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  property_type: PropertyTypeSchema,
  city: z.string(),
  address: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  price_per_night: z.number(),
  max_guests: z.number(),
  bedrooms: z.number().optional(),
  bathrooms: z.number().optional(),
  images: z.array(z.string()).optional(),
  amenities: z.array(z.string()).optional(),
  instant_booking: z.boolean().optional(),
  // Sports field specific
  sports_field_type: SportsFieldTypeSchema.optional(),
  field_size: FieldSizeSchema.optional(),
  turf_type: TurfTypeSchema.optional(),
  available_time_slots: z.array(z.string()).optional(),
});

export const CreateBookingSchema = z.object({
  property_id: z.number(),
  check_in_date: z.string(),
  check_out_date: z.string(),
  guests: z.number(),
  special_requests: z.string().optional(),
});

export const CreatePaymentGroupSchema = z.object({
  booking_id: z.number(),
  member_names: z.array(z.string()),
  member_emails: z.array(z.string()).optional(),
  member_phones: z.array(z.string()).optional(),
});

export const CreateReviewSchema = z.object({
  property_id: z.number(),
  rating: z.number().min(1).max(5),
  title: z.string().optional(),
  comment: z.string().optional(),
});

// Notification types
export const NotificationTypeSchema = z.enum(['booking', 'offer', 'reminder', 'payment']);
export type NotificationType = z.infer<typeof NotificationTypeSchema>;

export const NotificationSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  type: NotificationTypeSchema,
  title: z.string(),
  message: z.string().nullable(),
  is_read: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Notification = z.infer<typeof NotificationSchema>;

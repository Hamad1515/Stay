
-- Add user roles and subscription tables
CREATE TABLE user_profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL, -- 'owner', 'customer'
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE subscription_plans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  duration_months INTEGER NOT NULL,
  base_monthly_price REAL NOT NULL,
  discounted_monthly_price REAL NOT NULL,
  total_price REAL NOT NULL,
  features TEXT, -- JSON array of features
  is_active BOOLEAN DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  plan_id INTEGER NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status TEXT DEFAULT 'active', -- 'active', 'expired', 'cancelled'
  payment_reference TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Group payment system
CREATE TABLE payment_groups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_id INTEGER NOT NULL,
  organizer_user_id TEXT NOT NULL,
  total_amount REAL NOT NULL,
  number_of_people INTEGER NOT NULL,
  amount_per_person REAL NOT NULL,
  payment_link_id TEXT NOT NULL UNIQUE,
  status TEXT DEFAULT 'pending', -- 'pending', 'partial', 'completed', 'cancelled'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE payment_group_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  payment_group_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  amount_due REAL NOT NULL,
  amount_paid REAL DEFAULT 0,
  payment_status TEXT DEFAULT 'pending', -- 'pending', 'paid', 'failed'
  payment_reference TEXT,
  paid_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- Add sports fields support to properties
ALTER TABLE properties ADD COLUMN sports_field_type TEXT; -- 'football', 'padel', 'basketball', 'tennis'
ALTER TABLE properties ADD COLUMN field_size TEXT; -- 'small', 'medium', 'large', 'full_size'
ALTER TABLE properties ADD COLUMN turf_type TEXT; -- 'natural_grass', 'artificial_turf', 'indoor_court'
ALTER TABLE properties ADD COLUMN available_time_slots TEXT; -- JSON array of time slots

-- Update property_type enum to include sports_field
-- Note: SQLite doesn't support altering enums, so we'll handle validation in the app

-- Add owner earnings tracking
CREATE TABLE owner_earnings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  owner_id TEXT NOT NULL,
  property_id INTEGER NOT NULL,
  booking_id INTEGER NOT NULL,
  amount REAL NOT NULL,
  commission_rate REAL NOT NULL,
  commission_amount REAL NOT NULL,
  net_amount REAL NOT NULL,
  payment_date DATE NOT NULL,
  status TEXT DEFAULT 'pending', -- 'pending', 'paid', 'withheld'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_owner_earnings_owner_id ON owner_earnings(owner_id);
CREATE INDEX idx_owner_earnings_property_id ON owner_earnings(property_id);

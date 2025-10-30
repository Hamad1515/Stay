
DROP INDEX idx_owner_earnings_property_id;
DROP INDEX idx_owner_earnings_owner_id;
DROP TABLE owner_earnings;
ALTER TABLE properties DROP COLUMN available_time_slots;
ALTER TABLE properties DROP COLUMN turf_type;
ALTER TABLE properties DROP COLUMN field_size;
ALTER TABLE properties DROP COLUMN sports_field_type;

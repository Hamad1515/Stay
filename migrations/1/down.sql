
-- Drop indexes
DROP INDEX idx_notifications_user;
DROP INDEX idx_favorites_user;
DROP INDEX idx_reviews_user;
DROP INDEX idx_reviews_property;
DROP INDEX idx_bookings_dates;
DROP INDEX idx_bookings_user;
DROP INDEX idx_bookings_property;
DROP INDEX idx_properties_owner;
DROP INDEX idx_properties_type;
DROP INDEX idx_properties_city;

-- Drop tables
DROP TABLE notifications;
DROP TABLE user_favorites;
DROP TABLE reviews;
DROP TABLE bookings;
DROP TABLE properties;

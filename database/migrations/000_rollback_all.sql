-- ============================================================================
-- WUJHA TOURISM PLATFORM - DATABASE SCHEMA
-- ROLLBACK: Drop All Tables and Types
-- ============================================================================
-- WARNING: This script will DELETE ALL DATA and schema.
-- Use only for development/testing reset.
-- ============================================================================

-- Drop triggers first
DROP TRIGGER IF EXISTS update_admins_updated_at ON admins;
DROP TRIGGER IF EXISTS update_tourists_updated_at ON tourists;
DROP TRIGGER IF EXISTS update_guides_updated_at ON guides;
DROP TRIGGER IF EXISTS update_trips_updated_at ON trips;
DROP TRIGGER IF EXISTS update_bookings_updated_at ON bookings;
DROP TRIGGER IF EXISTS update_custom_guide_bookings_updated_at ON custom_guide_bookings;
DROP TRIGGER IF EXISTS update_payments_updated_at ON payments;
DROP TRIGGER IF EXISTS update_reviews_updated_at ON reviews;
DROP TRIGGER IF EXISTS check_guide_verified_before_trip ON trips;
DROP TRIGGER IF EXISTS single_default_payment_method ON payment_methods;
DROP TRIGGER IF EXISTS single_default_bank_account ON guide_bank_accounts;
DROP TRIGGER IF EXISTS limit_bank_accounts ON guide_bank_accounts;
DROP TRIGGER IF EXISTS auto_create_guide_earnings ON guides;
DROP TRIGGER IF EXISTS auto_create_availability_schedule ON guides;
DROP TRIGGER IF EXISTS validate_withdrawal_balance ON withdrawal_requests;
DROP TRIGGER IF EXISTS set_auto_approval_date ON withdrawal_requests;
DROP TRIGGER IF EXISTS update_ratings_on_review_insert ON reviews;
DROP TRIGGER IF EXISTS update_ratings_on_review_update ON reviews;

-- Drop functions
DROP FUNCTION IF EXISTS update_updated_at_column();
DROP FUNCTION IF EXISTS check_guide_can_create_trip();
DROP FUNCTION IF EXISTS ensure_single_default_payment_method();
DROP FUNCTION IF EXISTS ensure_single_default_bank_account();
DROP FUNCTION IF EXISTS check_max_bank_accounts();
DROP FUNCTION IF EXISTS create_guide_earnings_on_guide_insert();
DROP FUNCTION IF EXISTS create_availability_schedule_on_guide_insert();
DROP FUNCTION IF EXISTS check_withdrawal_balance();
DROP FUNCTION IF EXISTS set_withdrawal_auto_approval_date();
DROP FUNCTION IF EXISTS update_ratings_after_review();

-- Drop tables in dependency order
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS availability_schedules CASCADE;
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS withdrawal_requests CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS guide_bank_accounts CASCADE;
DROP TABLE IF EXISTS guide_earnings CASCADE;
DROP TABLE IF EXISTS tickets CASCADE;
DROP TABLE IF EXISTS invoices CASCADE;
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS payment_methods CASCADE;
DROP TABLE IF EXISTS custom_guide_bookings CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS trips CASCADE;
DROP TABLE IF EXISTS admin_sessions CASCADE;
DROP TABLE IF EXISTS guides CASCADE;
DROP TABLE IF EXISTS tourists CASCADE;
DROP TABLE IF EXISTS admins CASCADE;

-- Drop ENUM types
DROP TYPE IF EXISTS audit_target_type CASCADE;
DROP TYPE IF EXISTS audit_action CASCADE;
DROP TYPE IF EXISTS notification_type CASCADE;
DROP TYPE IF EXISTS withdrawal_status CASCADE;
DROP TYPE IF EXISTS transaction_status CASCADE;
DROP TYPE IF EXISTS transaction_type CASCADE;
DROP TYPE IF EXISTS review_status CASCADE;
DROP TYPE IF EXISTS ticket_status CASCADE;
DROP TYPE IF EXISTS refund_status CASCADE;
DROP TYPE IF EXISTS currency_type CASCADE;
DROP TYPE IF EXISTS payment_method_type CASCADE;
DROP TYPE IF EXISTS payment_status CASCADE;
DROP TYPE IF EXISTS booking_type CASCADE;
DROP TYPE IF EXISTS booking_status CASCADE;
DROP TYPE IF EXISTS trip_status CASCADE;
DROP TYPE IF EXISTS verification_status CASCADE;
DROP TYPE IF EXISTS admin_role CASCADE;
DROP TYPE IF EXISTS account_status CASCADE;
DROP TYPE IF EXISTS user_role CASCADE;

-- Drop extensions
DROP EXTENSION IF EXISTS "uuid-ossp";

-- ============================================================================
-- END OF ROLLBACK
-- ============================================================================


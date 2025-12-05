-- ============================================================================
-- WUJHA TOURISM PLATFORM - DATABASE SCHEMA
-- Migration 007: Create Performance Indexes
-- ============================================================================
-- This migration creates indexes for query optimization.
-- Indexes are based on common query patterns from the backend services.
-- ============================================================================

-- ============================================================================
-- ADMIN INDEXES
-- ============================================================================

-- Admin authentication lookups
CREATE INDEX idx_admins_email ON admins(email);
CREATE INDEX idx_admins_is_active ON admins(is_active) WHERE is_active = true;

-- Admin sessions
CREATE INDEX idx_admin_sessions_admin_id ON admin_sessions(admin_id);
CREATE INDEX idx_admin_sessions_token ON admin_sessions(token);
CREATE INDEX idx_admin_sessions_active ON admin_sessions(is_active, expires_at) WHERE is_active = true;

-- ============================================================================
-- TOURIST INDEXES
-- ============================================================================

-- Tourist authentication lookups
CREATE INDEX idx_tourists_email ON tourists(email);

-- Tourist status filtering
CREATE INDEX idx_tourists_account_status ON tourists(account_status);
CREATE INDEX idx_tourists_active ON tourists(account_status) WHERE account_status = 'active';

-- Tourist verification
CREATE INDEX idx_tourists_email_verification ON tourists(is_email_verified);
CREATE INDEX idx_tourists_unverified ON tourists(is_email_verified) WHERE is_email_verified = false;

-- Password reset tokens
CREATE INDEX idx_tourists_reset_token ON tourists(reset_password_token) WHERE reset_password_token IS NOT NULL;

-- Activity tracking
CREATE INDEX idx_tourists_last_active ON tourists(last_active_at DESC);
CREATE INDEX idx_tourists_created_at ON tourists(created_at DESC);

-- ============================================================================
-- GUIDE INDEXES
-- ============================================================================

-- Guide authentication lookups
CREATE INDEX idx_guides_email ON guides(email);

-- Guide verification status (for admin approval queue)
CREATE INDEX idx_guides_verification_status ON guides(verification_status);
CREATE INDEX idx_guides_pending_verification ON guides(verification_status, created_at) 
    WHERE verification_status IN ('pending', 'pending_verification', 'submitted');

-- Guide account status
CREATE INDEX idx_guides_account_status ON guides(account_status);
CREATE INDEX idx_guides_active_verified ON guides(account_status, is_verified) 
    WHERE account_status = 'active' AND is_verified = true;

-- Guide search/filtering
CREATE INDEX idx_guides_rating ON guides(rating DESC);
CREATE INDEX idx_guides_hourly_rate ON guides(hourly_rate);
CREATE INDEX idx_guides_completed_tours ON guides(completed_tours DESC);

-- Guide languages (GIN for array containment queries)
CREATE INDEX idx_guides_languages ON guides USING GIN (languages);
CREATE INDEX idx_guides_specialties ON guides USING GIN (specialties);

-- Auto-approval candidates
CREATE INDEX idx_guides_auto_approval ON guides(auto_approval_eligible_at) 
    WHERE auto_approval_eligible_at IS NOT NULL AND verification_status = 'pending';

-- Password reset tokens
CREATE INDEX idx_guides_reset_token ON guides(reset_password_token) WHERE reset_password_token IS NOT NULL;

-- ============================================================================
-- TRIP INDEXES
-- ============================================================================

-- Trip ownership
CREATE INDEX idx_trips_guide_id ON trips(guide_id);

-- Trip status filtering
CREATE INDEX idx_trips_status ON trips(status);
CREATE INDEX idx_trips_published ON trips(status, is_suspended) 
    WHERE status = 'PUBLISHED' AND is_suspended = false;

-- Trip search/discovery
CREATE INDEX idx_trips_destination ON trips(destination);
CREATE INDEX idx_trips_rating ON trips(rating DESC);
CREATE INDEX idx_trips_price ON trips(price);
CREATE INDEX idx_trips_duration ON trips(duration_hours);

-- Trip categories (GIN for array containment queries)
CREATE INDEX idx_trips_categories ON trips USING GIN (categories);
CREATE INDEX idx_trips_languages ON trips USING GIN (languages);
CREATE INDEX idx_trips_start_dates ON trips USING GIN (start_dates);

-- Featured trips
CREATE INDEX idx_trips_featured ON trips(is_featured, featured_until) 
    WHERE is_featured = true;

-- Suspended trips (for admin)
CREATE INDEX idx_trips_suspended ON trips(is_suspended, suspended_at) 
    WHERE is_suspended = true;

-- Trip timeline
CREATE INDEX idx_trips_created_at ON trips(created_at DESC);
CREATE INDEX idx_trips_updated_at ON trips(updated_at DESC);

-- ============================================================================
-- BOOKING INDEXES
-- ============================================================================

-- Booking reference lookup (for guests)
CREATE INDEX idx_bookings_reference ON bookings(booking_reference);

-- Booking ownership
CREATE INDEX idx_bookings_tourist_id ON bookings(tourist_id);
CREATE INDEX idx_bookings_trip_id ON bookings(trip_id);
CREATE INDEX idx_bookings_guide_id ON bookings(guide_id);

-- Booking status filtering
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_pending ON bookings(status, created_at DESC) WHERE status = 'PENDING';
CREATE INDEX idx_bookings_confirmed ON bookings(status, trip_date) WHERE status = 'CONFIRMED';

-- Booking dates
CREATE INDEX idx_bookings_trip_date ON bookings(trip_date);
CREATE INDEX idx_bookings_booking_date ON bookings(booking_date DESC);
CREATE INDEX idx_bookings_upcoming ON bookings(trip_date) 
    WHERE status IN ('PENDING', 'CONFIRMED') AND trip_date >= CURRENT_DATE;

-- Booking type
CREATE INDEX idx_bookings_type ON bookings(booking_type);

-- Guest booking email lookup (partial index on JSONB)
CREATE INDEX idx_bookings_guest_email ON bookings((guest_info->>'email')) 
    WHERE guest_info IS NOT NULL;

-- ============================================================================
-- CUSTOM GUIDE BOOKING INDEXES
-- ============================================================================

CREATE INDEX idx_custom_bookings_reference ON custom_guide_bookings(booking_reference);
CREATE INDEX idx_custom_bookings_guide_id ON custom_guide_bookings(guide_id);
CREATE INDEX idx_custom_bookings_tourist_id ON custom_guide_bookings(tourist_id);
CREATE INDEX idx_custom_bookings_status ON custom_guide_bookings(status);
CREATE INDEX idx_custom_bookings_start_date ON custom_guide_bookings(start_date_time);

-- ============================================================================
-- PAYMENT INDEXES
-- ============================================================================

CREATE INDEX idx_payments_booking_id ON payments(booking_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_transaction_id ON payments(transaction_id) WHERE transaction_id IS NOT NULL;
CREATE INDEX idx_payments_pending ON payments(status, created_at) WHERE status = 'PENDING';

-- ============================================================================
-- INVOICE INDEXES
-- ============================================================================

CREATE INDEX idx_invoices_payment_id ON invoices(payment_id);
CREATE INDEX idx_invoices_booking_id ON invoices(booking_id);
CREATE INDEX idx_invoices_number ON invoices(invoice_number);
CREATE INDEX idx_invoices_issued_at ON invoices(issued_at DESC);

-- ============================================================================
-- TICKET INDEXES
-- ============================================================================

CREATE INDEX idx_tickets_booking_id ON tickets(booking_id);
CREATE INDEX idx_tickets_number ON tickets(ticket_number);
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_tickets_trip_date ON tickets(trip_date);
CREATE INDEX idx_tickets_valid ON tickets(status, trip_date) WHERE status = 'VALID';

-- ============================================================================
-- PAYMENT METHOD INDEXES
-- ============================================================================

CREATE INDEX idx_payment_methods_tourist_id ON payment_methods(tourist_id);
CREATE INDEX idx_payment_methods_default ON payment_methods(tourist_id, is_default) WHERE is_default = true;

-- ============================================================================
-- REVIEW INDEXES
-- ============================================================================

CREATE INDEX idx_reviews_tourist_id ON reviews(tourist_id);
CREATE INDEX idx_reviews_trip_id ON reviews(trip_id);
CREATE INDEX idx_reviews_guide_id ON reviews(guide_id);
CREATE INDEX idx_reviews_status ON reviews(status);
CREATE INDEX idx_reviews_visible ON reviews(status, created_at DESC) WHERE status = 'visible';
CREATE INDEX idx_reviews_reported ON reviews(is_reported, created_at DESC) WHERE is_reported = true;
CREATE INDEX idx_reviews_rating ON reviews(rating);
CREATE INDEX idx_reviews_created_at ON reviews(created_at DESC);

-- ============================================================================
-- NOTIFICATION INDEXES
-- ============================================================================

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id, is_read, created_at DESC) WHERE is_read = false;
CREATE INDEX idx_notifications_type ON notifications(type);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

-- ============================================================================
-- GUIDE EARNINGS INDEXES
-- ============================================================================

-- Primary key on guide_id already covers most queries

-- ============================================================================
-- GUIDE BANK ACCOUNT INDEXES
-- ============================================================================

CREATE INDEX idx_bank_accounts_guide_id ON guide_bank_accounts(guide_id);
CREATE INDEX idx_bank_accounts_default ON guide_bank_accounts(guide_id, is_default) WHERE is_default = true;

-- ============================================================================
-- TRANSACTION INDEXES
-- ============================================================================

CREATE INDEX idx_transactions_guide_id ON transactions(guide_id);
CREATE INDEX idx_transactions_booking_id ON transactions(booking_id);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_created_at ON transactions(created_at DESC);

-- ============================================================================
-- WITHDRAWAL REQUEST INDEXES
-- ============================================================================

CREATE INDEX idx_withdrawals_guide_id ON withdrawal_requests(guide_id);
CREATE INDEX idx_withdrawals_status ON withdrawal_requests(status);
CREATE INDEX idx_withdrawals_pending ON withdrawal_requests(status, requested_at DESC) WHERE status = 'pending';
CREATE INDEX idx_withdrawals_auto_approval ON withdrawal_requests(auto_approval_eligible_at) 
    WHERE status = 'pending' AND auto_approval_eligible_at IS NOT NULL;
CREATE INDEX idx_withdrawals_requested_at ON withdrawal_requests(requested_at DESC);

-- ============================================================================
-- AUDIT LOG INDEXES
-- ============================================================================

CREATE INDEX idx_audit_logs_admin_id ON audit_logs(admin_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_target_type ON audit_logs(target_type);
CREATE INDEX idx_audit_logs_target_id ON audit_logs(target_id);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp DESC);
CREATE INDEX idx_audit_logs_admin_action ON audit_logs(admin_id, action, timestamp DESC);
CREATE INDEX idx_audit_logs_target ON audit_logs(target_type, target_id, timestamp DESC);

-- ============================================================================
-- COMPOSITE INDEXES FOR COMPLEX QUERIES
-- ============================================================================

-- Trip search with multiple filters
CREATE INDEX idx_trips_search ON trips(status, destination, price, rating) 
    WHERE status = 'PUBLISHED' AND is_suspended = false;

-- Guide bookings dashboard
CREATE INDEX idx_bookings_guide_dashboard ON bookings(guide_id, status, trip_date DESC);

-- Tourist bookings history
CREATE INDEX idx_bookings_tourist_history ON bookings(tourist_id, status, created_at DESC);

-- Admin withdrawal queue
CREATE INDEX idx_withdrawals_admin_queue ON withdrawal_requests(status, amount DESC, requested_at) 
    WHERE status IN ('pending', 'approved', 'processing');

-- Guide earnings history
CREATE INDEX idx_transactions_guide_history ON transactions(guide_id, type, created_at DESC);

-- ============================================================================
-- END OF MIGRATION 007
-- ============================================================================


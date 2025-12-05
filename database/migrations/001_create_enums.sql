-- ============================================================================
-- WUJHA TOURISM PLATFORM - DATABASE SCHEMA
-- Migration 001: Create ENUM Types
-- ============================================================================
-- This migration creates all ENUM types used throughout the database.
-- ENUMs provide type safety and constraint validation at the database level.
-- ============================================================================

-- ============================================================================
-- USER & AUTHENTICATION ENUMS
-- ============================================================================

-- User roles in the system
CREATE TYPE user_role AS ENUM (
    'TOURIST',
    'GUIDE', 
    'ADMIN'
);

COMMENT ON TYPE user_role IS 'Defines the role of a user in the system';

-- Account status for tourists and guides
CREATE TYPE account_status AS ENUM (
    'active',
    'suspended',
    'deleted'
);

COMMENT ON TYPE account_status IS 'Account status for user lifecycle management';

-- Admin role types
CREATE TYPE admin_role AS ENUM (
    'super_admin'
);

COMMENT ON TYPE admin_role IS 'Admin role hierarchy';

-- ============================================================================
-- GUIDE VERIFICATION ENUMS
-- ============================================================================

-- Guide verification status state machine
CREATE TYPE verification_status AS ENUM (
    'pending',              -- Initial state after registration
    'pending_verification', -- Waiting for admin review
    'submitted',            -- Documents submitted
    'documents_requested',  -- Admin requested additional documents
    'verified',             -- Approved by admin
    'rejected'              -- Rejected by admin
);

COMMENT ON TYPE verification_status IS 'Guide verification workflow states';

-- ============================================================================
-- TRIP ENUMS
-- ============================================================================

-- Trip publication status
CREATE TYPE trip_status AS ENUM (
    'DRAFT',      -- Not visible to public
    'PUBLISHED',  -- Visible and bookable
    'CANCELLED'   -- No longer available
);

COMMENT ON TYPE trip_status IS 'Trip publication status';

-- ============================================================================
-- BOOKING ENUMS
-- ============================================================================

-- Booking status state machine
CREATE TYPE booking_status AS ENUM (
    'PENDING',    -- Awaiting guide confirmation
    'CONFIRMED',  -- Guide confirmed, awaiting trip date
    'CANCELLED',  -- Cancelled by tourist, guide, or admin
    'COMPLETED'   -- Trip completed successfully
);

COMMENT ON TYPE booking_status IS 'Booking lifecycle states';

-- Booking type
CREATE TYPE booking_type AS ENUM (
    'TRIP',         -- Standard trip booking
    'CUSTOM_GUIDE'  -- Hourly guide booking
);

COMMENT ON TYPE booking_type IS 'Type of booking';

-- ============================================================================
-- PAYMENT ENUMS
-- ============================================================================

-- Payment status
CREATE TYPE payment_status AS ENUM (
    'PENDING',   -- Payment initiated
    'COMPLETED', -- Payment successful
    'FAILED',    -- Payment failed
    'REFUNDED'   -- Payment refunded
);

COMMENT ON TYPE payment_status IS 'Payment transaction states';

-- Payment method types
CREATE TYPE payment_method_type AS ENUM (
    'CARD',      -- Credit/Debit card
    'APPLE_PAY', -- Apple Pay
    'MADA',      -- Saudi local cards
    'STC_PAY'    -- STC Pay
);

COMMENT ON TYPE payment_method_type IS 'Supported payment methods';

-- Currency types
CREATE TYPE currency_type AS ENUM (
    'SAR', -- Saudi Riyal
    'USD'  -- US Dollar
);

COMMENT ON TYPE currency_type IS 'Supported currencies';

-- Refund status
CREATE TYPE refund_status AS ENUM (
    'PENDING',
    'APPROVED',
    'REJECTED',
    'PROCESSED'
);

COMMENT ON TYPE refund_status IS 'Refund request states';

-- ============================================================================
-- TICKET ENUMS
-- ============================================================================

-- Ticket validity status
CREATE TYPE ticket_status AS ENUM (
    'VALID',     -- Can be used
    'USED',      -- Already validated
    'CANCELLED'  -- Ticket cancelled
);

COMMENT ON TYPE ticket_status IS 'Ticket validity states';

-- ============================================================================
-- REVIEW ENUMS
-- ============================================================================

-- Review visibility status
CREATE TYPE review_status AS ENUM (
    'visible',  -- Publicly visible
    'hidden',   -- Hidden by admin
    'deleted'   -- Soft deleted
);

COMMENT ON TYPE review_status IS 'Review moderation states';

-- ============================================================================
-- FINANCIAL ENUMS
-- ============================================================================

-- Transaction types for guide earnings
CREATE TYPE transaction_type AS ENUM (
    'earning',          -- Money earned from booking
    'platform_fee',     -- Platform fee deduction
    'withdrawal',       -- Withdrawal from balance
    'refund_deduction'  -- Deduction due to refund
);

COMMENT ON TYPE transaction_type IS 'Types of financial transactions';

-- Transaction status
CREATE TYPE transaction_status AS ENUM (
    'pending',
    'completed',
    'failed'
);

COMMENT ON TYPE transaction_status IS 'Transaction processing states';

-- Withdrawal request status state machine
CREATE TYPE withdrawal_status AS ENUM (
    'pending',     -- Awaiting admin approval
    'approved',    -- Approved by admin
    'rejected',    -- Rejected by admin
    'processing',  -- Bank transfer in progress
    'completed',   -- Successfully transferred
    'failed',      -- Transfer failed
    'cancelled'    -- Cancelled by guide
);

COMMENT ON TYPE withdrawal_status IS 'Withdrawal request lifecycle states';

-- ============================================================================
-- NOTIFICATION ENUMS
-- ============================================================================

-- Notification types (comprehensive list from backend)
CREATE TYPE notification_type AS ENUM (
    -- Booking notifications
    'BOOKING_CONFIRMED',
    'BOOKING_CANCELLED',
    
    -- Payment notifications
    'PAYMENT_RECEIVED',
    'PAYMENT_REFUNDED',
    
    -- Trip notifications
    'TRIP_REMINDER',
    
    -- Review notifications
    'REVIEW_RESPONSE',
    
    -- Marketing notifications
    'PROMOTION',
    
    -- System notifications
    'SYSTEM',
    
    -- Guide approval notifications
    'GUIDE_APPROVED',
    'GUIDE_REJECTED',
    'GUIDE_DOCUMENTS_REQUESTED',
    'GUIDE_AUTO_APPROVED',
    
    -- Withdrawal notifications
    'WITHDRAWAL_APPROVED',
    'WITHDRAWAL_REJECTED',
    'WITHDRAWAL_PROCESSING',
    'WITHDRAWAL_COMPLETED',
    'WITHDRAWAL_AUTO_APPROVED',
    
    -- Admin content management notifications
    'ACCOUNT_SUSPENDED',
    'ACCOUNT_REACTIVATED',
    'ACCOUNT_DELETED',
    'TRIP_SUSPENDED',
    'TRIP_REACTIVATED',
    'TRIP_FEATURED',
    'BOOKING_CANCELLED_BY_ADMIN',
    'REFUND_PROCESSED',
    'REVIEW_HIDDEN',
    'REVIEW_DELETED'
);

COMMENT ON TYPE notification_type IS 'All notification types in the system';

-- ============================================================================
-- AUDIT ENUMS
-- ============================================================================

-- Audit action types
CREATE TYPE audit_action AS ENUM (
    -- Authentication actions
    'admin_login',
    'admin_logout',
    'admin_first_login',
    
    -- Guide verification actions
    'approve_guide',
    'reject_guide',
    'request_documents',
    'auto_approve_guide',
    
    -- User management actions
    'suspend_user',
    'reactivate_user',
    
    -- Tourist management actions
    'suspend_tourist',
    'reactivate_tourist',
    'delete_tourist',
    
    -- Guide management actions
    'suspend_guide',
    'reactivate_guide',
    'delete_guide',
    
    -- Trip management actions
    'suspend_trip',
    'reactivate_trip',
    'delete_trip',
    'feature_trip',
    'unfeature_trip',
    
    -- Booking management actions
    'cancel_booking',
    'process_refund',
    
    -- Withdrawal management actions
    'approve_withdrawal',
    'reject_withdrawal',
    'process_withdrawal',
    'complete_withdrawal',
    'auto_approve_withdrawal',
    
    -- Review moderation actions
    'hide_review',
    'unhide_review',
    'delete_review',
    'dismiss_review_report'
);

COMMENT ON TYPE audit_action IS 'All auditable admin actions';

-- Audit target entity types
CREATE TYPE audit_target_type AS ENUM (
    'guide',
    'tourist',
    'booking',
    'trip',
    'review',
    'payment',
    'withdrawal',
    'settings',
    'admin'
);

COMMENT ON TYPE audit_target_type IS 'Entity types that can be audit targets';

-- ============================================================================
-- END OF MIGRATION 001
-- ============================================================================


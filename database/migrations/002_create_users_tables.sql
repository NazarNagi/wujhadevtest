-- ============================================================================
-- WUJHA TOURISM PLATFORM - DATABASE SCHEMA
-- Migration 002: Create User Tables (Tourists, Guides, Admins)
-- ============================================================================
-- This migration creates the core user tables with all fields from backend models.
-- ============================================================================

-- ============================================================================
-- EXTENSION: UUID Generation
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- TABLE: admins
-- ============================================================================
-- Admin users with full system access
-- Source: src/models/Admin.ts
-- ============================================================================

CREATE TABLE admins (
    -- Primary Key
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Authentication
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    
    -- Profile
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    
    -- Role & Status
    role admin_role NOT NULL DEFAULT 'super_admin',
    is_active BOOLEAN NOT NULL DEFAULT true,
    
    -- Activity Tracking
    last_login_at TIMESTAMP WITH TIME ZONE,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT admins_email_unique UNIQUE (email),
    CONSTRAINT admins_email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

COMMENT ON TABLE admins IS 'System administrators with full platform access';
COMMENT ON COLUMN admins.password_hash IS 'Bcrypt hashed password (min 12 chars for admin)';
COMMENT ON COLUMN admins.role IS 'Admin role type - currently only super_admin';

-- ============================================================================
-- TABLE: tourists
-- ============================================================================
-- Registered travelers who can book trips and leave reviews
-- Source: src/models/Tourist.ts
-- ============================================================================

CREATE TABLE tourists (
    -- Primary Key
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Authentication
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'TOURIST',
    
    -- Profile
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    nationality VARCHAR(100),
    passport_number VARCHAR(50),
    preferred_language VARCHAR(10) NOT NULL DEFAULT 'en',
    
    -- Wishlist (array of trip IDs)
    wishlist UUID[] NOT NULL DEFAULT '{}',
    
    -- Email Verification
    is_email_verified BOOLEAN NOT NULL DEFAULT false,
    email_verification_token VARCHAR(255),
    
    -- Password Reset
    reset_password_token VARCHAR(255),
    reset_password_expiry TIMESTAMP WITH TIME ZONE,
    
    -- Account Status
    account_status account_status NOT NULL DEFAULT 'active',
    
    -- Suspension Info
    suspended_at TIMESTAMP WITH TIME ZONE,
    suspended_by UUID REFERENCES admins(id) ON DELETE SET NULL,
    suspension_reason TEXT,
    
    -- Deletion Info (Soft Delete)
    deleted_at TIMESTAMP WITH TIME ZONE,
    deleted_by UUID REFERENCES admins(id) ON DELETE SET NULL,
    deletion_reason TEXT,
    
    -- Activity Tracking
    last_active_at TIMESTAMP WITH TIME ZONE,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT tourists_email_unique UNIQUE (email),
    CONSTRAINT tourists_email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT tourists_phone_format CHECK (phone ~ '^\+?[0-9]{8,15}$'),
    CONSTRAINT tourists_password_length CHECK (LENGTH(password) >= 8)
);

COMMENT ON TABLE tourists IS 'Registered travelers who can book trips and leave reviews';
COMMENT ON COLUMN tourists.wishlist IS 'Array of trip IDs saved to wishlist';
COMMENT ON COLUMN tourists.preferred_language IS 'ISO language code (e.g., en, ar)';

-- ============================================================================
-- TABLE: guides
-- ============================================================================
-- Verified service providers who offer trips
-- Source: src/models/Guide.ts
-- ============================================================================

CREATE TABLE guides (
    -- Primary Key
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Authentication
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'GUIDE',
    
    -- Profile - Basic
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    bio TEXT NOT NULL,
    profile_image VARCHAR(500),
    cover_image VARCHAR(500),
    
    -- Profile - Professional
    languages VARCHAR(50)[] NOT NULL DEFAULT '{}',
    specialties VARCHAR(100)[] NOT NULL DEFAULT '{}',
    hourly_rate DECIMAL(10, 2) NOT NULL,
    
    -- Ratings & Stats
    rating DECIMAL(2, 1) NOT NULL DEFAULT 0,
    completed_tours INTEGER NOT NULL DEFAULT 0,
    review_count INTEGER NOT NULL DEFAULT 0,
    
    -- Social Links (JSONB for flexibility)
    social_links JSONB,
    
    -- Verification Status
    is_verified BOOLEAN NOT NULL DEFAULT false,
    verification_status verification_status NOT NULL DEFAULT 'pending',
    verification_documents VARCHAR(500)[],
    verification_submitted_at TIMESTAMP WITH TIME ZONE,
    verification_processed_at TIMESTAMP WITH TIME ZONE,
    verification_processed_by UUID REFERENCES admins(id) ON DELETE SET NULL,
    rejection_reason TEXT,
    auto_approval_eligible_at TIMESTAMP WITH TIME ZONE,
    document_request JSONB,
    
    -- Banking (Legacy field - prefer guide_bank_accounts table)
    iban VARCHAR(34),
    
    -- Availability Schedule (JSONB for complex structure)
    available_hours JSONB NOT NULL DEFAULT '{}'::jsonb,
    
    -- Email Verification
    is_email_verified BOOLEAN NOT NULL DEFAULT false,
    email_verification_token VARCHAR(255),
    
    -- Password Reset
    reset_password_token VARCHAR(255),
    reset_password_expiry TIMESTAMP WITH TIME ZONE,
    
    -- Account Status
    account_status account_status NOT NULL DEFAULT 'active',
    
    -- Suspension Info
    suspended_at TIMESTAMP WITH TIME ZONE,
    suspended_by UUID REFERENCES admins(id) ON DELETE SET NULL,
    suspension_reason TEXT,
    
    -- Deletion Info (Soft Delete)
    deleted_at TIMESTAMP WITH TIME ZONE,
    deleted_by UUID REFERENCES admins(id) ON DELETE SET NULL,
    deletion_reason TEXT,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT guides_email_unique UNIQUE (email),
    CONSTRAINT guides_email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT guides_phone_format CHECK (phone ~ '^\+?[0-9]{8,15}$'),
    CONSTRAINT guides_password_length CHECK (LENGTH(password) >= 8),
    CONSTRAINT guides_hourly_rate_range CHECK (hourly_rate >= 50 AND hourly_rate <= 2000),
    CONSTRAINT guides_rating_range CHECK (rating >= 0 AND rating <= 5),
    CONSTRAINT guides_bio_length CHECK (LENGTH(bio) >= 50 AND LENGTH(bio) <= 2000),
    CONSTRAINT guides_languages_count CHECK (array_length(languages, 1) <= 10),
    CONSTRAINT guides_specialties_count CHECK (array_length(specialties, 1) <= 10)
);

COMMENT ON TABLE guides IS 'Verified service providers who offer trips and custom bookings';
COMMENT ON COLUMN guides.bio IS 'Guide biography (50-2000 characters)';
COMMENT ON COLUMN guides.hourly_rate IS 'Rate in SAR for custom bookings (50-2000)';
COMMENT ON COLUMN guides.available_hours IS 'Weekly availability schedule as JSONB';
COMMENT ON COLUMN guides.document_request IS 'Info about requested documents from admin';
COMMENT ON COLUMN guides.social_links IS 'Social media links: {instagram, twitter, facebook, linkedin, website}';

-- ============================================================================
-- TABLE: admin_sessions
-- ============================================================================
-- Tracks active admin sessions for security
-- Source: src/models/Admin.ts (AdminSession interface)
-- ============================================================================

CREATE TABLE admin_sessions (
    -- Primary Key
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Foreign Key
    admin_id UUID NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
    
    -- Session Data
    token VARCHAR(500) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    
    -- Constraints
    CONSTRAINT admin_sessions_token_unique UNIQUE (token)
);

COMMENT ON TABLE admin_sessions IS 'Active admin sessions for security tracking';
COMMENT ON COLUMN admin_sessions.expires_at IS 'Session expires after 8 hours for admins';

-- ============================================================================
-- TRIGGERS: Auto-update updated_at timestamp
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_admins_updated_at
    BEFORE UPDATE ON admins
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tourists_updated_at
    BEFORE UPDATE ON tourists
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_guides_updated_at
    BEFORE UPDATE ON guides
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- END OF MIGRATION 002
-- ============================================================================


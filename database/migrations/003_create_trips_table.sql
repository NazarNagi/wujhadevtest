-- ============================================================================
-- WUJHA TOURISM PLATFORM - DATABASE SCHEMA
-- Migration 003: Create Trips Table
-- ============================================================================
-- This migration creates the trips table with all fields from backend models.
-- Source: src/models/Trip.ts
-- ============================================================================

-- ============================================================================
-- TABLE: trips
-- ============================================================================
-- Travel packages offered by guides
-- ============================================================================

CREATE TABLE trips (
    -- Primary Key
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Foreign Key - Guide Owner
    guide_id UUID NOT NULL REFERENCES guides(id) ON DELETE CASCADE,
    
    -- Basic Info
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    destination VARCHAR(100) NOT NULL,
    
    -- Media
    images VARCHAR(500)[] NOT NULL DEFAULT '{}',
    
    -- Duration
    duration_hours INTEGER NOT NULL,
    duration_days INTEGER,
    
    -- Capacity
    max_participants INTEGER NOT NULL,
    current_participants INTEGER NOT NULL DEFAULT 0,
    
    -- Pricing
    price DECIMAL(10, 2) NOT NULL,
    currency currency_type NOT NULL DEFAULT 'SAR',
    
    -- Services
    included_services TEXT[] NOT NULL DEFAULT '{}',
    excluded_services TEXT[] NOT NULL DEFAULT '{}',
    
    -- Location Details (JSONB for MeetingPoint structure)
    -- Structure: {name, address, latitude?, longitude?, instructions?}
    meeting_point JSONB NOT NULL,
    
    -- Schedule (JSONB array for ItineraryItem structure)
    -- Structure: [{order, time, title, description, duration, location?}]
    itinerary JSONB NOT NULL DEFAULT '[]'::jsonb,
    
    -- Available Dates
    start_dates DATE[] NOT NULL DEFAULT '{}',
    
    -- Status
    status trip_status NOT NULL DEFAULT 'DRAFT',
    
    -- Ratings & Stats
    rating DECIMAL(2, 1) NOT NULL DEFAULT 0,
    review_count INTEGER NOT NULL DEFAULT 0,
    
    -- Categories & Languages
    categories VARCHAR(50)[] NOT NULL DEFAULT '{}',
    languages VARCHAR(50)[] NOT NULL DEFAULT '{}',
    
    -- Featured Status (Admin managed)
    is_featured BOOLEAN NOT NULL DEFAULT false,
    featured_at TIMESTAMP WITH TIME ZONE,
    featured_until TIMESTAMP WITH TIME ZONE,
    featured_by UUID REFERENCES admins(id) ON DELETE SET NULL,
    
    -- Suspension Status (Admin managed)
    is_suspended BOOLEAN NOT NULL DEFAULT false,
    suspended_at TIMESTAMP WITH TIME ZONE,
    suspended_by UUID REFERENCES admins(id) ON DELETE SET NULL,
    suspension_reason TEXT,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT trips_title_length CHECK (LENGTH(title) >= 5 AND LENGTH(title) <= 200),
    CONSTRAINT trips_description_length CHECK (LENGTH(description) >= 50),
    CONSTRAINT trips_max_participants_positive CHECK (max_participants >= 1),
    CONSTRAINT trips_current_participants_valid CHECK (current_participants >= 0 AND current_participants <= max_participants),
    CONSTRAINT trips_price_positive CHECK (price > 0),
    CONSTRAINT trips_duration_hours_positive CHECK (duration_hours > 0),
    CONSTRAINT trips_duration_days_positive CHECK (duration_days IS NULL OR duration_days > 0),
    CONSTRAINT trips_rating_range CHECK (rating >= 0 AND rating <= 5),
    CONSTRAINT trips_images_count CHECK (array_length(images, 1) IS NULL OR array_length(images, 1) <= 20)
);

COMMENT ON TABLE trips IS 'Travel packages offered by guides';
COMMENT ON COLUMN trips.guide_id IS 'Guide who created and owns this trip';
COMMENT ON COLUMN trips.destination IS 'KSA destination name (e.g., Riyadh, Jeddah, AlUla)';
COMMENT ON COLUMN trips.meeting_point IS 'JSONB: {name, address, latitude?, longitude?, instructions?}';
COMMENT ON COLUMN trips.itinerary IS 'JSONB array: [{order, time, title, description, duration, location?}]';
COMMENT ON COLUMN trips.start_dates IS 'Array of available start dates for this trip';
COMMENT ON COLUMN trips.is_featured IS 'Admin-managed featured status for homepage display';
COMMENT ON COLUMN trips.is_suspended IS 'Admin-managed suspension for policy violations';

-- ============================================================================
-- TRIGGER: Auto-update updated_at
-- ============================================================================

CREATE TRIGGER update_trips_updated_at
    BEFORE UPDATE ON trips
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- FUNCTION: Check guide can create trips (must be verified)
-- ============================================================================

CREATE OR REPLACE FUNCTION check_guide_can_create_trip()
RETURNS TRIGGER AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM guides 
        WHERE id = NEW.guide_id 
        AND is_verified = true 
        AND account_status = 'active'
    ) THEN
        RAISE EXCEPTION 'Guide must be verified and active to create trips';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER check_guide_verified_before_trip
    BEFORE INSERT ON trips
    FOR EACH ROW
    EXECUTE FUNCTION check_guide_can_create_trip();

-- ============================================================================
-- END OF MIGRATION 003
-- ============================================================================


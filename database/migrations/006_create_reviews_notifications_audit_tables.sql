-- ============================================================================
-- WUJHA TOURISM PLATFORM - DATABASE SCHEMA
-- Migration 006: Create Reviews, Notifications, Availability, Audit Tables
-- ============================================================================
-- This migration creates remaining system tables.
-- Sources: src/models/Review.ts, Notification.ts, AvailabilitySchedule.ts, AuditLog.ts
-- ============================================================================

-- ============================================================================
-- TABLE: reviews
-- ============================================================================
-- Tourist reviews for trips and guides
-- Source: src/models/Review.ts
-- ============================================================================

CREATE TABLE reviews (
    -- Primary Key
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Foreign Keys
    tourist_id UUID NOT NULL REFERENCES tourists(id) ON DELETE RESTRICT,
    trip_id UUID REFERENCES trips(id) ON DELETE SET NULL,
    guide_id UUID REFERENCES guides(id) ON DELETE SET NULL,
    
    -- Review Content
    rating INTEGER NOT NULL,
    title VARCHAR(200) NOT NULL,
    comment TEXT NOT NULL,
    images VARCHAR(500)[] NOT NULL DEFAULT '{}',
    
    -- Guide Response (JSONB: {comment, respondedAt})
    guide_response JSONB,
    
    -- Status
    status review_status NOT NULL DEFAULT 'visible',
    
    -- Report Info
    is_reported BOOLEAN NOT NULL DEFAULT false,
    -- Report JSONB: {reportedAt, reportedBy, reason}
    report JSONB,
    
    -- Moderation Info
    hidden_at TIMESTAMP WITH TIME ZONE,
    hidden_by UUID REFERENCES admins(id) ON DELETE SET NULL,
    hidden_reason TEXT,
    
    -- Soft Delete
    deleted_at TIMESTAMP WITH TIME ZONE,
    deleted_by UUID REFERENCES admins(id) ON DELETE SET NULL,
    deletion_reason TEXT,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT reviews_rating_range CHECK (rating >= 1 AND rating <= 5),
    CONSTRAINT reviews_title_length CHECK (LENGTH(title) >= 5 AND LENGTH(title) <= 200),
    CONSTRAINT reviews_comment_length CHECK (LENGTH(comment) >= 10 AND LENGTH(comment) <= 2000),
    CONSTRAINT reviews_images_count CHECK (array_length(images, 1) IS NULL OR array_length(images, 1) <= 5),
    CONSTRAINT reviews_has_target CHECK (trip_id IS NOT NULL OR guide_id IS NOT NULL)
);

COMMENT ON TABLE reviews IS 'Tourist reviews for trips and guides';
COMMENT ON COLUMN reviews.rating IS 'Star rating (1-5)';
COMMENT ON COLUMN reviews.guide_response IS 'JSONB: {comment, respondedAt}';
COMMENT ON COLUMN reviews.report IS 'JSONB: {reportedAt, reportedBy, reason}';

-- ============================================================================
-- FUNCTION: Update trip/guide ratings after review
-- ============================================================================

CREATE OR REPLACE FUNCTION update_ratings_after_review()
RETURNS TRIGGER AS $$
BEGIN
    -- Update trip rating if trip_id exists
    IF NEW.trip_id IS NOT NULL THEN
        UPDATE trips 
        SET 
            rating = (
                SELECT COALESCE(AVG(rating), 0) 
                FROM reviews 
                WHERE trip_id = NEW.trip_id 
                AND status = 'visible'
            ),
            review_count = (
                SELECT COUNT(*) 
                FROM reviews 
                WHERE trip_id = NEW.trip_id 
                AND status = 'visible'
            )
        WHERE id = NEW.trip_id;
    END IF;
    
    -- Update guide rating if guide_id exists
    IF NEW.guide_id IS NOT NULL THEN
        UPDATE guides 
        SET 
            rating = (
                SELECT COALESCE(AVG(rating), 0) 
                FROM reviews 
                WHERE guide_id = NEW.guide_id 
                AND status = 'visible'
            ),
            review_count = (
                SELECT COUNT(*) 
                FROM reviews 
                WHERE guide_id = NEW.guide_id 
                AND status = 'visible'
            )
        WHERE id = NEW.guide_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_ratings_on_review_insert
    AFTER INSERT ON reviews
    FOR EACH ROW
    EXECUTE FUNCTION update_ratings_after_review();

CREATE TRIGGER update_ratings_on_review_update
    AFTER UPDATE OF rating, status ON reviews
    FOR EACH ROW
    EXECUTE FUNCTION update_ratings_after_review();

-- ============================================================================
-- TABLE: notifications
-- ============================================================================
-- User notifications
-- Source: src/models/Notification.ts
-- ============================================================================

CREATE TABLE notifications (
    -- Primary Key
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Foreign Key (can be tourist, guide, or admin)
    user_id UUID NOT NULL,
    
    -- Notification Content
    type notification_type NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    
    -- Additional Data (JSONB for flexibility)
    data JSONB,
    
    -- Read Status
    is_read BOOLEAN NOT NULL DEFAULT false,
    
    -- Timestamp
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE notifications IS 'User notifications for all user types';
COMMENT ON COLUMN notifications.user_id IS 'ID of tourist, guide, or admin receiving notification';
COMMENT ON COLUMN notifications.data IS 'Additional context data (bookingId, tripId, etc.)';

-- ============================================================================
-- TABLE: availability_schedules
-- ============================================================================
-- Guide availability for custom bookings
-- Source: src/models/AvailabilitySchedule.ts
-- ============================================================================

CREATE TABLE availability_schedules (
    -- Primary Key (guide_id is PK - one record per guide)
    guide_id UUID PRIMARY KEY REFERENCES guides(id) ON DELETE CASCADE,
    
    -- Weekly Schedule (JSONB for WeeklySchedule structure)
    -- Structure: {sunday?: {isAvailable, slots: [{startTime, endTime}]}, monday?: {...}, ...}
    weekly_schedule JSONB NOT NULL DEFAULT '{}'::jsonb,
    
    -- Blocked Dates (JSONB array for BlockedDate structure)
    -- Structure: [{date, reason?}]
    blocked_dates JSONB NOT NULL DEFAULT '[]'::jsonb,
    
    -- Custom Availability (JSONB array for CustomDateAvailability structure)
    -- Structure: [{date, slots: [{startTime, endTime}]}]
    custom_availability JSONB NOT NULL DEFAULT '[]'::jsonb
);

COMMENT ON TABLE availability_schedules IS 'Guide availability for custom bookings';
COMMENT ON COLUMN availability_schedules.weekly_schedule IS 'JSONB: {dayName: {isAvailable, slots: [{startTime, endTime}]}}';
COMMENT ON COLUMN availability_schedules.blocked_dates IS 'JSONB array: [{date, reason?}]';
COMMENT ON COLUMN availability_schedules.custom_availability IS 'JSONB array: [{date, slots: [{startTime, endTime}]}]';

-- ============================================================================
-- FUNCTION: Auto-create availability_schedule on guide creation
-- ============================================================================

CREATE OR REPLACE FUNCTION create_availability_schedule_on_guide_insert()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO availability_schedules (guide_id, weekly_schedule)
    VALUES (NEW.id, '{
        "sunday": {"isAvailable": false, "slots": []},
        "monday": {"isAvailable": true, "slots": [{"startTime": "09:00", "endTime": "17:00"}]},
        "tuesday": {"isAvailable": true, "slots": [{"startTime": "09:00", "endTime": "17:00"}]},
        "wednesday": {"isAvailable": true, "slots": [{"startTime": "09:00", "endTime": "17:00"}]},
        "thursday": {"isAvailable": true, "slots": [{"startTime": "09:00", "endTime": "17:00"}]},
        "friday": {"isAvailable": false, "slots": []},
        "saturday": {"isAvailable": true, "slots": [{"startTime": "09:00", "endTime": "17:00"}]}
    }'::jsonb)
    ON CONFLICT (guide_id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER auto_create_availability_schedule
    AFTER INSERT ON guides
    FOR EACH ROW
    EXECUTE FUNCTION create_availability_schedule_on_guide_insert();

-- ============================================================================
-- TABLE: audit_logs
-- ============================================================================
-- Admin action audit trail
-- Source: src/models/AuditLog.ts
-- ============================================================================

CREATE TABLE audit_logs (
    -- Primary Key
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Actor (admin ID or 'SYSTEM' for automated actions)
    admin_id VARCHAR(50) NOT NULL,
    admin_email VARCHAR(255),
    
    -- Action Details
    action audit_action NOT NULL,
    target_type audit_target_type NOT NULL,
    target_id UUID NOT NULL,
    
    -- State Changes
    previous_value JSONB,
    new_value JSONB,
    
    -- Reason
    reason TEXT,
    
    -- Metadata (JSONB: {ipAddress?, userAgent?})
    metadata JSONB,
    
    -- Timestamp
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE audit_logs IS 'Admin action audit trail for compliance and debugging';
COMMENT ON COLUMN audit_logs.admin_id IS 'Admin ID or "SYSTEM" for automated actions';
COMMENT ON COLUMN audit_logs.previous_value IS 'State before the action';
COMMENT ON COLUMN audit_logs.new_value IS 'State after the action';
COMMENT ON COLUMN audit_logs.metadata IS 'JSONB: {ipAddress?, userAgent?}';

-- ============================================================================
-- TRIGGER: Auto-update reviews updated_at
-- ============================================================================

CREATE TRIGGER update_reviews_updated_at
    BEFORE UPDATE ON reviews
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- END OF MIGRATION 006
-- ============================================================================


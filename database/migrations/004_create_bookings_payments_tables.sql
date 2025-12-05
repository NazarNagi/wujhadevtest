-- ============================================================================
-- WUJHA TOURISM PLATFORM - DATABASE SCHEMA
-- Migration 004: Create Bookings, Payments, Invoices, Tickets Tables
-- ============================================================================
-- This migration creates the booking and payment related tables.
-- Sources: src/models/Booking.ts, CustomGuideBooking.ts, Payment.ts, Invoice.ts, Ticket.ts
-- ============================================================================

-- ============================================================================
-- TABLE: bookings
-- ============================================================================
-- Trip reservations made by tourists or guests
-- Source: src/models/Booking.ts
-- ============================================================================

CREATE TABLE bookings (
    -- Primary Key
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Reference Number (for guest lookup)
    booking_reference VARCHAR(20) NOT NULL,
    
    -- Foreign Keys
    trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE RESTRICT,
    guide_id UUID REFERENCES guides(id) ON DELETE SET NULL,
    tourist_id UUID REFERENCES tourists(id) ON DELETE SET NULL,
    
    -- Guest Info (for non-registered users)
    -- Structure: {firstName, lastName, email, phone}
    guest_info JSONB,
    
    -- Booking Type
    booking_type booking_type NOT NULL DEFAULT 'TRIP',
    
    -- Booking Details
    number_of_people INTEGER NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    currency currency_type NOT NULL DEFAULT 'SAR',
    status booking_status NOT NULL DEFAULT 'PENDING',
    
    -- Dates
    booking_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    trip_date DATE NOT NULL,
    
    -- Additional Info
    special_requests TEXT,
    cancellation_reason TEXT,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT bookings_reference_unique UNIQUE (booking_reference),
    CONSTRAINT bookings_number_of_people_range CHECK (number_of_people >= 1 AND number_of_people <= 20),
    CONSTRAINT bookings_total_price_positive CHECK (total_price > 0),
    CONSTRAINT bookings_trip_date_future CHECK (trip_date >= CURRENT_DATE - INTERVAL '1 day'),
    CONSTRAINT bookings_has_booker CHECK (tourist_id IS NOT NULL OR guest_info IS NOT NULL)
);

COMMENT ON TABLE bookings IS 'Trip reservations made by tourists or guests';
COMMENT ON COLUMN bookings.booking_reference IS 'Format: BK-YYYYMMDD-XXXXX for guest lookup';
COMMENT ON COLUMN bookings.guest_info IS 'JSONB: {firstName, lastName, email, phone} for guest bookings';
COMMENT ON COLUMN bookings.trip_date IS 'Date of the trip (not booking creation date)';

-- ============================================================================
-- TABLE: custom_guide_bookings
-- ============================================================================
-- Hourly guide bookings (registered tourists only)
-- Source: src/models/CustomGuideBooking.ts
-- ============================================================================

CREATE TABLE custom_guide_bookings (
    -- Primary Key
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Reference Number
    booking_reference VARCHAR(20) NOT NULL,
    
    -- Foreign Keys (both required for custom bookings)
    guide_id UUID NOT NULL REFERENCES guides(id) ON DELETE RESTRICT,
    tourist_id UUID NOT NULL REFERENCES tourists(id) ON DELETE RESTRICT,
    
    -- Schedule
    start_date_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date_time TIMESTAMP WITH TIME ZONE NOT NULL,
    hours_booked INTEGER NOT NULL,
    
    -- Pricing (captured at booking time)
    hourly_rate DECIMAL(10, 2) NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    currency currency_type NOT NULL DEFAULT 'SAR',
    
    -- Details
    location VARCHAR(255) NOT NULL,
    requirements TEXT NOT NULL,
    
    -- Status
    status booking_status NOT NULL DEFAULT 'PENDING',
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT custom_bookings_reference_unique UNIQUE (booking_reference),
    CONSTRAINT custom_bookings_hours_range CHECK (hours_booked >= 2 AND hours_booked <= 12),
    CONSTRAINT custom_bookings_end_after_start CHECK (end_date_time > start_date_time),
    CONSTRAINT custom_bookings_price_positive CHECK (total_price > 0),
    CONSTRAINT custom_bookings_hourly_rate_range CHECK (hourly_rate >= 50 AND hourly_rate <= 2000)
);

COMMENT ON TABLE custom_guide_bookings IS 'Hourly guide bookings for registered tourists only';
COMMENT ON COLUMN custom_guide_bookings.hours_booked IS 'Number of hours booked (2-12)';
COMMENT ON COLUMN custom_guide_bookings.hourly_rate IS 'Guide hourly rate at time of booking';

-- ============================================================================
-- TABLE: payments
-- ============================================================================
-- Payment transactions for bookings
-- Source: src/models/Payment.ts
-- ============================================================================

CREATE TABLE payments (
    -- Primary Key
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Foreign Key
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE RESTRICT,
    
    -- Payment Details
    amount DECIMAL(10, 2) NOT NULL,
    currency currency_type NOT NULL DEFAULT 'SAR',
    method payment_method_type NOT NULL,
    status payment_status NOT NULL DEFAULT 'PENDING',
    
    -- Transaction Info
    transaction_id VARCHAR(100),
    
    -- Payment Timestamps
    paid_at TIMESTAMP WITH TIME ZONE,
    refunded_at TIMESTAMP WITH TIME ZONE,
    
    -- Invoice Reference
    invoice_number VARCHAR(20),
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT payments_booking_unique UNIQUE (booking_id),
    CONSTRAINT payments_amount_positive CHECK (amount > 0),
    CONSTRAINT payments_transaction_id_unique UNIQUE (transaction_id)
);

COMMENT ON TABLE payments IS 'Payment transactions for bookings';
COMMENT ON COLUMN payments.transaction_id IS 'Gateway transaction ID for reference';
COMMENT ON COLUMN payments.method IS 'Payment method: CARD, APPLE_PAY, MADA, STC_PAY';

-- ============================================================================
-- TABLE: invoices
-- ============================================================================
-- Payment receipts/invoices
-- Source: src/models/Invoice.ts
-- ============================================================================

CREATE TABLE invoices (
    -- Primary Key
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Foreign Keys
    payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE RESTRICT,
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE RESTRICT,
    
    -- Invoice Number
    invoice_number VARCHAR(20) NOT NULL,
    
    -- Tourist/Guest Info
    -- Structure: {name, email, phone?}
    tourist_info JSONB NOT NULL,
    
    -- Line Items
    -- Structure: [{description, quantity, unitPrice, total}]
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    
    -- Amounts
    subtotal DECIMAL(10, 2) NOT NULL,
    taxes DECIMAL(10, 2) NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    currency currency_type NOT NULL DEFAULT 'SAR',
    
    -- Issue Date
    issued_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- PDF Storage
    pdf_url VARCHAR(500),
    
    -- Constraints
    CONSTRAINT invoices_number_unique UNIQUE (invoice_number),
    CONSTRAINT invoices_amounts_positive CHECK (subtotal >= 0 AND taxes >= 0 AND total > 0),
    CONSTRAINT invoices_total_valid CHECK (total = subtotal + taxes)
);

COMMENT ON TABLE invoices IS 'Payment receipts with line items';
COMMENT ON COLUMN invoices.tourist_info IS 'JSONB: {name, email, phone?}';
COMMENT ON COLUMN invoices.items IS 'JSONB array: [{description, quantity, unitPrice, total}]';
COMMENT ON COLUMN invoices.taxes IS 'Tax amount (15% VAT)';

-- ============================================================================
-- TABLE: tickets
-- ============================================================================
-- Entry tickets with QR codes for trip admission
-- Source: src/models/Ticket.ts
-- ============================================================================

CREATE TABLE tickets (
    -- Primary Key
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Foreign Key
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE RESTRICT,
    
    -- Ticket Number
    ticket_number VARCHAR(20) NOT NULL,
    
    -- QR Code
    qr_code TEXT NOT NULL,
    
    -- Tourist Info
    tourist_name VARCHAR(200) NOT NULL,
    
    -- Trip Details (captured at issue time)
    -- Structure: {tripId, title, destination, duration}
    trip_details JSONB NOT NULL,
    
    -- Trip Date
    trip_date DATE NOT NULL,
    
    -- Meeting Point (captured at issue time)
    -- Structure: {name, address, time}
    meeting_point JSONB NOT NULL,
    
    -- Status
    status ticket_status NOT NULL DEFAULT 'VALID',
    
    -- Issue Date
    issued_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT tickets_booking_unique UNIQUE (booking_id),
    CONSTRAINT tickets_number_unique UNIQUE (ticket_number),
    CONSTRAINT tickets_qr_code_not_empty CHECK (LENGTH(qr_code) > 0)
);

COMMENT ON TABLE tickets IS 'Entry tickets with QR codes for trip admission';
COMMENT ON COLUMN tickets.qr_code IS 'QR code data or URL for validation';
COMMENT ON COLUMN tickets.trip_details IS 'JSONB: {tripId, title, destination, duration}';
COMMENT ON COLUMN tickets.meeting_point IS 'JSONB: {name, address, time}';

-- ============================================================================
-- TABLE: payment_methods
-- ============================================================================
-- Saved payment methods for registered tourists
-- Source: src/models/PaymentMethod.ts
-- ============================================================================

CREATE TABLE payment_methods (
    -- Primary Key
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Foreign Key
    tourist_id UUID NOT NULL REFERENCES tourists(id) ON DELETE CASCADE,
    
    -- Card Details
    type payment_method_type NOT NULL,
    last_four_digits VARCHAR(4) NOT NULL,
    expiry_date VARCHAR(5) NOT NULL,
    cardholder_name VARCHAR(100) NOT NULL,
    
    -- Default Flag
    is_default BOOLEAN NOT NULL DEFAULT false,
    
    -- Timestamp
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT payment_methods_last_four_format CHECK (last_four_digits ~ '^[0-9]{4}$'),
    CONSTRAINT payment_methods_expiry_format CHECK (expiry_date ~ '^(0[1-9]|1[0-2])\/[0-9]{2}$')
);

COMMENT ON TABLE payment_methods IS 'Saved payment methods for registered tourists';
COMMENT ON COLUMN payment_methods.last_four_digits IS 'Last 4 digits of card number';
COMMENT ON COLUMN payment_methods.expiry_date IS 'Format: MM/YY';

-- ============================================================================
-- FUNCTION: Ensure only one default payment method per tourist
-- ============================================================================

CREATE OR REPLACE FUNCTION ensure_single_default_payment_method()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.is_default = true THEN
        UPDATE payment_methods 
        SET is_default = false 
        WHERE tourist_id = NEW.tourist_id 
        AND id != NEW.id 
        AND is_default = true;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER single_default_payment_method
    BEFORE INSERT OR UPDATE ON payment_methods
    FOR EACH ROW
    WHEN (NEW.is_default = true)
    EXECUTE FUNCTION ensure_single_default_payment_method();

-- ============================================================================
-- TRIGGERS: Auto-update updated_at
-- ============================================================================

CREATE TRIGGER update_bookings_updated_at
    BEFORE UPDATE ON bookings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_custom_guide_bookings_updated_at
    BEFORE UPDATE ON custom_guide_bookings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payments_updated_at
    BEFORE UPDATE ON payments
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- END OF MIGRATION 004
-- ============================================================================


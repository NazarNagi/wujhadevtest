-- ============================================================================
-- WUJHA TOURISM PLATFORM - DATABASE SCHEMA
-- Migration 005: Create Financial Tables (Earnings, Withdrawals, Transactions)
-- ============================================================================
-- This migration creates financial tracking tables for guide earnings.
-- Sources: src/models/GuideEarnings.ts, Transaction.ts, WithdrawalRequest.ts, GuideBankAccount.ts
-- ============================================================================

-- ============================================================================
-- TABLE: guide_earnings
-- ============================================================================
-- Financial summary for each guide
-- Source: src/models/GuideEarnings.ts
-- ============================================================================

CREATE TABLE guide_earnings (
    -- Primary Key (guide_id is PK - one record per guide)
    guide_id UUID PRIMARY KEY REFERENCES guides(id) ON DELETE CASCADE,
    
    -- Earnings Summary
    total_earnings DECIMAL(12, 2) NOT NULL DEFAULT 0,
    pending_earnings DECIMAL(12, 2) NOT NULL DEFAULT 0,
    available_balance DECIMAL(12, 2) NOT NULL DEFAULT 0,
    total_withdrawn DECIMAL(12, 2) NOT NULL DEFAULT 0,
    
    -- Platform Configuration
    platform_fee_percentage DECIMAL(4, 2) NOT NULL DEFAULT 15.00,
    
    -- Currency
    currency currency_type NOT NULL DEFAULT 'SAR',
    
    -- Constraints
    CONSTRAINT guide_earnings_total_non_negative CHECK (total_earnings >= 0),
    CONSTRAINT guide_earnings_pending_non_negative CHECK (pending_earnings >= 0),
    CONSTRAINT guide_earnings_available_non_negative CHECK (available_balance >= 0),
    CONSTRAINT guide_earnings_withdrawn_non_negative CHECK (total_withdrawn >= 0),
    CONSTRAINT guide_earnings_fee_valid CHECK (platform_fee_percentage >= 0 AND platform_fee_percentage <= 100)
);

COMMENT ON TABLE guide_earnings IS 'Financial summary for each guide - one row per guide';
COMMENT ON COLUMN guide_earnings.total_earnings IS 'Lifetime total earnings';
COMMENT ON COLUMN guide_earnings.pending_earnings IS 'Earnings in hold period (7 days after trip)';
COMMENT ON COLUMN guide_earnings.available_balance IS 'Balance available for withdrawal';
COMMENT ON COLUMN guide_earnings.total_withdrawn IS 'Total amount withdrawn to date';
COMMENT ON COLUMN guide_earnings.platform_fee_percentage IS 'Platform fee (default 15%)';

-- ============================================================================
-- FUNCTION: Auto-create guide_earnings on guide creation
-- ============================================================================

CREATE OR REPLACE FUNCTION create_guide_earnings_on_guide_insert()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO guide_earnings (guide_id)
    VALUES (NEW.id)
    ON CONFLICT (guide_id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER auto_create_guide_earnings
    AFTER INSERT ON guides
    FOR EACH ROW
    EXECUTE FUNCTION create_guide_earnings_on_guide_insert();

-- ============================================================================
-- TABLE: guide_bank_accounts
-- ============================================================================
-- Bank accounts for guide withdrawals
-- Source: src/models/GuideBankAccount.ts
-- ============================================================================

CREATE TABLE guide_bank_accounts (
    -- Primary Key
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Foreign Key
    guide_id UUID NOT NULL REFERENCES guides(id) ON DELETE CASCADE,
    
    -- Bank Details
    iban VARCHAR(34) NOT NULL,
    bank_name VARCHAR(100) NOT NULL,
    account_holder_name VARCHAR(200) NOT NULL,
    
    -- Flags
    is_default BOOLEAN NOT NULL DEFAULT false,
    is_verified BOOLEAN NOT NULL DEFAULT false,
    
    -- Timestamp
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT guide_bank_accounts_iban_format CHECK (iban ~ '^[A-Z]{2}[0-9]{2}[A-Z0-9]{4,30}$')
);

COMMENT ON TABLE guide_bank_accounts IS 'Bank accounts for guide withdrawals';
COMMENT ON COLUMN guide_bank_accounts.iban IS 'International Bank Account Number';
COMMENT ON COLUMN guide_bank_accounts.is_verified IS 'Whether bank account has been verified';

-- ============================================================================
-- FUNCTION: Ensure only one default bank account per guide
-- ============================================================================

CREATE OR REPLACE FUNCTION ensure_single_default_bank_account()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.is_default = true THEN
        UPDATE guide_bank_accounts 
        SET is_default = false 
        WHERE guide_id = NEW.guide_id 
        AND id != NEW.id 
        AND is_default = true;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER single_default_bank_account
    BEFORE INSERT OR UPDATE ON guide_bank_accounts
    FOR EACH ROW
    WHEN (NEW.is_default = true)
    EXECUTE FUNCTION ensure_single_default_bank_account();

-- ============================================================================
-- FUNCTION: Limit bank accounts per guide (max 5)
-- ============================================================================

CREATE OR REPLACE FUNCTION check_max_bank_accounts()
RETURNS TRIGGER AS $$
DECLARE
    account_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO account_count
    FROM guide_bank_accounts
    WHERE guide_id = NEW.guide_id;
    
    IF account_count >= 5 THEN
        RAISE EXCEPTION 'Maximum of 5 bank accounts per guide allowed';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER limit_bank_accounts
    BEFORE INSERT ON guide_bank_accounts
    FOR EACH ROW
    EXECUTE FUNCTION check_max_bank_accounts();

-- ============================================================================
-- TABLE: transactions
-- ============================================================================
-- Individual financial transactions for guides
-- Source: src/models/Transaction.ts
-- ============================================================================

CREATE TABLE transactions (
    -- Primary Key
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Foreign Keys
    guide_id UUID NOT NULL REFERENCES guides(id) ON DELETE RESTRICT,
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE RESTRICT,
    
    -- Transaction Details
    type transaction_type NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    currency currency_type NOT NULL DEFAULT 'SAR',
    description TEXT NOT NULL,
    status transaction_status NOT NULL DEFAULT 'pending',
    
    -- Timestamp
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT transactions_amount_positive CHECK (amount > 0)
);

COMMENT ON TABLE transactions IS 'Individual financial transactions for guides';
COMMENT ON COLUMN transactions.type IS 'earning, platform_fee, withdrawal, refund_deduction';
COMMENT ON COLUMN transactions.description IS 'Human-readable transaction description';

-- ============================================================================
-- TABLE: withdrawal_requests
-- ============================================================================
-- Guide withdrawal requests
-- Source: src/models/WithdrawalRequest.ts
-- ============================================================================

CREATE TABLE withdrawal_requests (
    -- Primary Key
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Foreign Key
    guide_id UUID NOT NULL REFERENCES guides(id) ON DELETE RESTRICT,
    
    -- Amount
    amount DECIMAL(10, 2) NOT NULL,
    currency currency_type NOT NULL DEFAULT 'SAR',
    
    -- Bank Details (captured at request time)
    iban VARCHAR(34) NOT NULL,
    bank_name VARCHAR(100) NOT NULL,
    account_holder_name VARCHAR(200) NOT NULL,
    
    -- Status
    status withdrawal_status NOT NULL DEFAULT 'pending',
    
    -- Request Timestamp
    requested_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Processing Info
    processed_at TIMESTAMP WITH TIME ZONE,
    failure_reason TEXT,
    transaction_reference VARCHAR(100),
    
    -- Approval Info
    approved_at TIMESTAMP WITH TIME ZONE,
    approved_by UUID REFERENCES admins(id) ON DELETE SET NULL,
    
    -- Rejection Info
    rejected_at TIMESTAMP WITH TIME ZONE,
    rejected_by UUID REFERENCES admins(id) ON DELETE SET NULL,
    rejection_reason TEXT,
    
    -- Processing Timeline
    processing_started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    processed_by UUID REFERENCES admins(id) ON DELETE SET NULL,
    
    -- Notes
    notes TEXT,
    
    -- Auto-approval Date
    auto_approval_eligible_at TIMESTAMP WITH TIME ZONE,
    
    -- Constraints
    CONSTRAINT withdrawal_requests_amount_range CHECK (amount >= 100 AND amount <= 50000),
    CONSTRAINT withdrawal_requests_iban_format CHECK (iban ~ '^[A-Z]{2}[0-9]{2}[A-Z0-9]{4,30}$')
);

COMMENT ON TABLE withdrawal_requests IS 'Guide withdrawal requests with admin approval workflow';
COMMENT ON COLUMN withdrawal_requests.amount IS 'Amount in SAR (min 100, max 50000)';
COMMENT ON COLUMN withdrawal_requests.auto_approval_eligible_at IS 'Date when auto-approval triggers (3 days after request)';
COMMENT ON COLUMN withdrawal_requests.transaction_reference IS 'Bank transfer reference number';

-- ============================================================================
-- FUNCTION: Validate guide has sufficient balance for withdrawal
-- ============================================================================

CREATE OR REPLACE FUNCTION check_withdrawal_balance()
RETURNS TRIGGER AS $$
DECLARE
    available DECIMAL(12, 2);
    pending_withdrawals DECIMAL(12, 2);
BEGIN
    -- Get available balance
    SELECT available_balance INTO available
    FROM guide_earnings
    WHERE guide_id = NEW.guide_id;
    
    IF available IS NULL THEN
        RAISE EXCEPTION 'Guide earnings record not found';
    END IF;
    
    -- Get pending withdrawals total
    SELECT COALESCE(SUM(amount), 0) INTO pending_withdrawals
    FROM withdrawal_requests
    WHERE guide_id = NEW.guide_id
    AND status IN ('pending', 'approved', 'processing');
    
    -- Check if sufficient balance (excluding this withdrawal if updating)
    IF TG_OP = 'INSERT' THEN
        IF NEW.amount > (available - pending_withdrawals) THEN
            RAISE EXCEPTION 'Insufficient balance for withdrawal. Available: %, Pending: %, Requested: %', 
                available, pending_withdrawals, NEW.amount;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER validate_withdrawal_balance
    BEFORE INSERT ON withdrawal_requests
    FOR EACH ROW
    EXECUTE FUNCTION check_withdrawal_balance();

-- ============================================================================
-- FUNCTION: Set auto-approval date on withdrawal creation
-- ============================================================================

CREATE OR REPLACE FUNCTION set_withdrawal_auto_approval_date()
RETURNS TRIGGER AS $$
BEGIN
    -- Set auto-approval eligible date to 3 days from now
    NEW.auto_approval_eligible_at = CURRENT_TIMESTAMP + INTERVAL '3 days';
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_auto_approval_date
    BEFORE INSERT ON withdrawal_requests
    FOR EACH ROW
    EXECUTE FUNCTION set_withdrawal_auto_approval_date();

-- ============================================================================
-- END OF MIGRATION 005
-- ============================================================================


# Wujha Tourism Platform - Database Schema

## Overview

This folder contains the complete PostgreSQL database schema for the Wujha Tourism Platform, generated from backend code analysis (Phase 1 & Phase 2 of Backend-Driven System Builder methodology).

## Database Design

### Entity Relationship Summary

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              WUJHA PLATFORM                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│  USERS           │  TRIPS           │  BOOKINGS        │  FINANCIAL         │
│  ─────           │  ─────           │  ────────        │  ─────────         │
│  • admins        │  • trips         │  • bookings      │  • guide_earnings  │
│  • tourists      │                  │  • custom_guide  │  • transactions    │
│  • guides        │                  │    _bookings     │  • withdrawal      │
│  • admin_sessions│                  │  • payments      │    _requests       │
│                  │                  │  • invoices      │  • guide_bank      │
│                  │                  │  • tickets       │    _accounts       │
│                  │                  │  • payment       │                    │
│                  │                  │    _methods      │                    │
├─────────────────────────────────────────────────────────────────────────────┤
│  REVIEWS         │  NOTIFICATIONS   │  SCHEDULING      │  AUDIT             │
│  ───────         │  ─────────────   │  ──────────      │  ─────             │
│  • reviews       │  • notifications │  • availability  │  • audit_logs      │
│                  │                  │    _schedules    │                    │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Tables Summary

| Table | Description | Records Per |
|-------|-------------|-------------|
| `admins` | System administrators | Few (1-10) |
| `tourists` | Registered travelers | Many (thousands) |
| `guides` | Verified service providers | Hundreds |
| `trips` | Travel packages | Hundreds per guide |
| `bookings` | Trip reservations | Many (thousands) |
| `payments` | Payment transactions | 1 per booking |
| `invoices` | Payment receipts | 1 per payment |
| `tickets` | Entry passes with QR | 1 per booking |
| `reviews` | Tourist feedback | Many per trip |
| `notifications` | User alerts | Many per user |
| `guide_earnings` | Financial summary | 1 per guide |
| `transactions` | Earning records | Many per guide |
| `withdrawal_requests` | Payout requests | Few per guide |
| `guide_bank_accounts` | Bank details | 1-5 per guide |
| `availability_schedules` | Guide availability | 1 per guide |
| `audit_logs` | Admin action log | Many (thousands) |

## Migration Files

Run migrations in order:

| Order | File | Description |
|-------|------|-------------|
| 1 | `001_create_enums.sql` | All ENUM types |
| 2 | `002_create_users_tables.sql` | User tables (admins, tourists, guides) |
| 3 | `003_create_trips_table.sql` | Trips table |
| 4 | `004_create_bookings_payments_tables.sql` | Booking & payment tables |
| 5 | `005_create_financial_tables.sql` | Earnings & withdrawal tables |
| 6 | `006_create_reviews_notifications_audit_tables.sql` | Reviews, notifications, audit |
| 7 | `007_create_indexes.sql` | Performance indexes |
| 8 | `008_seed_data.sql` | Random sample data (dev only - NOT RECOMMENDED) |
| 9 | `009_test_data.sql` | **Coherent test data for 4 actors (RECOMMENDED)** |
| - | `000_rollback_all.sql` | Drop everything (reset) |

## ⭐ Phase 8: Coherent Test Data

For proper end-to-end testing, use `009_test_data.sql` instead of `008_seed_data.sql`.

### Test Accounts

| Role | Email | Password |
|------|-------|----------|
| **Admin** | nazarzomrawi@outlook.com | Test@123456 |
| **Tourist** | tourist.test@wujha.com | Test@123456 |
| **Guide** | guide.test@wujha.com | Test@123456 |

### Test Data Relationships

```
ADMIN (Nazar Zomrawi)
  └── Can approve withdrawals, manage users

GUIDE (Ahmed Al-Rashid) - Verified
  ├── 3 Published Trips:
  │   ├── AlUla Heritage Tour (SAR 750)
  │   ├── Riyadh City Explorer (SAR 450)
  │   └── Jeddah Old Town Walk (SAR 350)
  ├── Bank Account (Al Rajhi)
  ├── 1 Pending Withdrawal (SAR 1,000)
  └── 1 Available Earning (SAR 1,275)

TOURIST (Sarah Johnson) - Verified
  ├── 3 Bookings:
  │   ├── WJ-TEST-001: AlUla (COMPLETED) → Has 5-star review
  │   ├── WJ-TEST-002: Riyadh (CONFIRMED)
  │   └── WJ-TEST-003: Jeddah (PENDING)
  └── 2 Notifications

GUEST (Michael Chen) - No account
  └── WJ-TEST-004: AlUla (CONFIRMED)
      └── Lookup: Reference + Email
```

### Guest Booking Lookup Test
- **Reference**: `WJ-TEST-004`
- **Email**: `guest.test@example.com`

## How to Run Migrations

### Using psql

```bash
# Connect to PostgreSQL
psql -U postgres -d wujha_db

# Run migrations in order
\i database/migrations/001_create_enums.sql
\i database/migrations/002_create_users_tables.sql
\i database/migrations/003_create_trips_table.sql
\i database/migrations/004_create_bookings_payments_tables.sql
\i database/migrations/005_create_financial_tables.sql
\i database/migrations/006_create_reviews_notifications_audit_tables.sql
\i database/migrations/007_create_indexes.sql

# RECOMMENDED: Add coherent test data (Phase 8)
\i database/migrations/009_test_data.sql

# OR: Add random seed data (NOT recommended for testing)
# \i database/migrations/008_seed_data.sql
```

### Using Shell Script

```bash
# Create database
createdb wujha_db

# Run all migrations
for f in database/migrations/0[0-9]*.sql; do
  echo "Running $f..."
  psql -U postgres -d wujha_db -f "$f"
done
```

### Reset Database

```bash
# Drop everything and start fresh
psql -U postgres -d wujha_db -f database/migrations/000_rollback_all.sql

# Then re-run migrations
```

## ENUM Types

### User & Authentication
- `user_role`: TOURIST, GUIDE, ADMIN
- `account_status`: active, suspended, deleted
- `admin_role`: super_admin
- `verification_status`: pending, pending_verification, submitted, documents_requested, verified, rejected

### Booking & Payment
- `trip_status`: DRAFT, PUBLISHED, CANCELLED
- `booking_status`: PENDING, CONFIRMED, CANCELLED, COMPLETED
- `booking_type`: TRIP, CUSTOM_GUIDE
- `payment_status`: PENDING, COMPLETED, FAILED, REFUNDED
- `payment_method_type`: CARD, APPLE_PAY, MADA, STC_PAY
- `ticket_status`: VALID, USED, CANCELLED
- `currency_type`: SAR, USD

### Financial
- `transaction_type`: earning, platform_fee, withdrawal, refund_deduction
- `transaction_status`: pending, completed, failed
- `withdrawal_status`: pending, approved, rejected, processing, completed, failed, cancelled

### Content
- `review_status`: visible, hidden, deleted
- `notification_type`: 30+ types (see migration 001)

### Audit
- `audit_action`: 25+ admin actions
- `audit_target_type`: guide, tourist, booking, trip, review, payment, withdrawal, settings, admin

## Business Constraints (Built into Schema)

### Booking Rules
- Max 20 people per booking
- Trip date must be in the future
- Either tourist_id or guest_info required

### Guide Rules
- Hourly rate: 50-2000 SAR
- Bio: 50-2000 characters
- Max 10 languages
- Max 10 specialties
- Max 5 bank accounts
- Must be verified to create trips

### Financial Rules
- Min withdrawal: 100 SAR
- Max withdrawal: 50,000 SAR
- Auto-approval after 3 days

### Review Rules
- Rating: 1-5 stars
- Max 5 images per review
- Comment: 10-2000 characters

## Triggers & Functions

### Auto-Update
- `update_updated_at_column()` - Updates `updated_at` on row changes

### Auto-Create
- `create_guide_earnings_on_guide_insert()` - Creates earnings record for new guides
- `create_availability_schedule_on_guide_insert()` - Creates default schedule for new guides
- `set_withdrawal_auto_approval_date()` - Sets auto-approval date on withdrawal

### Validation
- `check_guide_can_create_trip()` - Ensures guide is verified
- `check_withdrawal_balance()` - Validates sufficient balance
- `check_max_bank_accounts()` - Limits bank accounts to 5

### Uniqueness
- `ensure_single_default_payment_method()` - One default payment method per tourist
- `ensure_single_default_bank_account()` - One default bank account per guide

### Ratings
- `update_ratings_after_review()` - Updates trip/guide ratings after review

## Indexes

All indexes are defined in `007_create_indexes.sql`:

- **Primary lookups**: email, booking_reference, ticket_number
- **Foreign keys**: All FK columns indexed
- **Status filtering**: account_status, verification_status, booking_status
- **Search**: destination, rating, price, categories (GIN)
- **Timeline**: created_at, updated_at (DESC)
- **Composite**: Common multi-column queries

## Development Notes

### Password Hashing
Passwords in seed data use placeholder bcrypt hashes. In production, use proper bcrypt hashing with cost factor 10+.

### UUID Generation
Uses `uuid-ossp` extension for `uuid_generate_v4()`.

### JSONB Fields
Complex nested structures stored as JSONB:
- `meeting_point`: Trip location details
- `itinerary`: Trip schedule items
- `guest_info`: Guest booking details
- `trip_details`: Ticket snapshot
- `weekly_schedule`: Guide availability
- `social_links`: Guide social media

### Soft Deletes
Implemented via:
- `deleted_at` timestamp
- `deleted_by` admin reference
- `deletion_reason` text
- `account_status = 'deleted'`

## Schema Version

- **Generated**: Phase 2 of Backend-Driven System Builder
- **Source**: Backend models from `src/models/`
- **Backend Commit**: Based on current codebase state


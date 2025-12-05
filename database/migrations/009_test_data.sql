-- ============================================================================
-- 009_test_data.sql - Coherent Test Data for Full System Testing
-- ============================================================================
-- This creates a complete, semantically connected dataset where:
-- 1. Guide's trips are visible and bookable by tourists
-- 2. Same trips available for guest bookings
-- 3. Admin can see all interactions from both perspectives
-- 4. All test accounts can login and see meaningful, connected data
-- ============================================================================

BEGIN;

-- ============================================================================
-- 1. ADMIN USER
-- ============================================================================
INSERT INTO admins (id, first_name, last_name, email, password_hash, role, created_at, updated_at)
VALUES (
    '00000000-0000-0000-0000-000000000001',
    'Nazar',
    'Zomrawi',
    'nazarzomrawi@outlook.com',
    '$2b$10$hBPUF3RA7p9MJ3VhHVQgx.6fn4NvQgBdYblSotuskQNL9UsMabkWC',
    'super_admin',
    NOW(),
    NOW()
);

-- ============================================================================
-- 2. GUIDE USER - The Service Provider
-- ============================================================================
INSERT INTO guides (
    id, name, email, password_hash, phone, bio, languages, 
    specialties, experience_years, profile_photo, cover_photo,
    verification_status, average_rating, total_reviews, total_trips,
    created_at, updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000002',
    'Ahmed Al-Rashid',
    'guide.test@wujha.com',
    '$2b$10$hBPUF3RA7p9MJ3VhHVQgx.6fn4NvQgBdYblSotuskQNL9UsMabkWC',
    '+966501234567',
    'Experienced tour guide specializing in Saudi heritage and cultural tours. Passionate about showcasing the rich history of AlUla, Riyadh, and Jeddah. Certified by Saudi Tourism Authority with 8 years of experience.',
    ARRAY['Arabic', 'English', 'French'],
    ARRAY['Historical Tours', 'Cultural Heritage', 'Adventure', 'Photography Tours'],
    8,
    '/uploads/guide_profile.jpg',
    '/uploads/guide_cover.jpg',
    'verified',
    4.8,
    15,
    3,
    NOW() - INTERVAL '2 years',
    NOW()
);

-- Guide's Bank Account
INSERT INTO guide_bank_accounts (
    id, guide_id, bank_name, account_holder_name, iban,
    swift_code, is_default, created_at, updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000010',
    '00000000-0000-0000-0000-000000000002',
    'Al Rajhi Bank',
    'Ahmed Al-Rashid',
    'SA0380000000608010167519',
    'RJHISARI',
    true,
    NOW(),
    NOW()
);

-- Guide's Earnings Summary
INSERT INTO guide_earnings (
    id, guide_id, total_earned, available_balance, pending_balance,
    withdrawn_balance, platform_fee_total, created_at, updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000020',
    '00000000-0000-0000-0000-000000000002',
    2500.00,  -- Total earned from completed trips
    1275.00,  -- Available to withdraw
    750.00,   -- From confirmed but not completed trips
    475.00,   -- Already withdrawn
    225.00,   -- Platform fees (10% of earnings)
    NOW(),
    NOW()
);

-- ============================================================================
-- 3. GUIDE'S TRIPS - Available for All to See and Book
-- ============================================================================

-- Trip 1: AlUla Heritage Tour
INSERT INTO trips (
    id, guide_id, title, description, destination, duration_hours,
    price_per_person, max_group_size, difficulty_level, included_services,
    excluded_services, itinerary, requirements, cancellation_policy,
    status, is_featured, average_rating, total_bookings, total_reviews,
    images, created_at, updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000100',
    '00000000-0000-0000-0000-000000000002',
    'AlUla Heritage Tour - UNESCO World Heritage Experience',
    'Explore the ancient Nabatean city of Hegra (Mada''in Salih), Saudi Arabia''s first UNESCO World Heritage Site. Discover 2000-year-old tombs, rock formations, and the historical Hijaz Railway. Includes professional photography, traditional lunch, and cultural storytelling.',
    'AlUla',
    8,
    750.00,
    12,
    'moderate',
    ARRAY['Professional guide', 'Transportation', 'Entrance fees', 'Traditional lunch', 'Photography service', 'Bottled water'],
    ARRAY['Personal expenses', 'Tips', 'Accommodation'],
    JSONB_BUILD_ARRAY(
        '{"time": "08:00", "activity": "Hotel pickup and drive to Hegra (30 min)", "duration": "30 min"}',
        '{"time": "08:30", "activity": "Visit Hegra tombs and rock formations", "duration": "2 hours"}',
        '{"time": "10:30", "activity": "Explore old town AlUla and Hijaz Railway", "duration": "1.5 hours"}',
        '{"time": "12:00", "activity": "Traditional Saudi lunch at local restaurant", "duration": "1 hour"}',
        '{"time": "13:00", "activity": "Visit Elephant Rock and desert viewpoints", "duration": "2 hours"}',
        '{"time": "15:00", "activity": "Return to hotel", "duration": "30 min"}'
    ),
    ARRAY['Comfortable walking shoes', 'Sun protection', 'Camera', 'Modest clothing'],
    'Free cancellation up to 48 hours before the tour. 50% refund for cancellations 24-48 hours before. No refund for cancellations within 24 hours.',
    'PUBLISHED',
    true,  -- Featured trip
    4.9,
    8,
    5,
    ARRAY['/uploads/alula1.jpg', '/uploads/alula2.jpg', '/uploads/alula3.jpg'],
    NOW() - INTERVAL '6 months',
    NOW()
);

-- Trip 2: Riyadh City Explorer
INSERT INTO trips (
    id, guide_id, title, description, destination, duration_hours,
    price_per_person, max_group_size, difficulty_level, included_services,
    excluded_services, itinerary, requirements, cancellation_policy,
    status, is_featured, average_rating, total_bookings, total_reviews,
    images, created_at, updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000101',
    '00000000-0000-0000-0000-000000000002',
    'Riyadh City Explorer - Modern Meets Traditional',
    'Full-day tour of Saudi Arabia''s capital city. Visit the iconic Kingdom Center Tower, explore Diriyah UNESCO site, experience traditional Souq Al-Zal, and discover the modern architectural marvels of King Abdullah Financial District.',
    'Riyadh',
    10,
    450.00,
    15,
    'easy',
    ARRAY['Professional guide', 'Air-conditioned vehicle', 'All entrance fees', 'Arabic coffee experience', 'Lunch', 'Bottled water'],
    ARRAY['Dinner', 'Shopping expenses', 'Tips'],
    JSONB_BUILD_ARRAY(
        '{"time": "09:00", "activity": "Hotel pickup", "duration": "30 min"}',
        '{"time": "09:30", "activity": "Kingdom Center Tower - Sky Bridge experience", "duration": "1.5 hours"}',
        '{"time": "11:00", "activity": "Diriyah UNESCO Heritage Site tour", "duration": "2 hours"}',
        '{"time": "13:00", "activity": "Traditional Saudi lunch", "duration": "1 hour"}',
        '{"time": "14:00", "activity": "Souq Al-Zal traditional market", "duration": "1.5 hours"}',
        '{"time": "15:30", "activity": "KAFD modern district tour", "duration": "1.5 hours"}',
        '{"time": "17:00", "activity": "Arabic coffee experience", "duration": "30 min"}',
        '{"time": "17:30", "activity": "Return to hotel", "duration": "30 min"}'
    ),
    ARRAY['Comfortable shoes', 'Camera', 'Modest clothing', 'Valid ID'],
    'Free cancellation up to 24 hours before the tour. No refund for cancellations within 24 hours.',
    'PUBLISHED',
    false,
    4.7,
    12,
    8,
    ARRAY['/uploads/riyadh1.jpg', '/uploads/riyadh2.jpg'],
    NOW() - INTERVAL '4 months',
    NOW()
);

-- Trip 3: Jeddah Old Town Walk
INSERT INTO trips (
    id, guide_id, title, description, destination, duration_hours,
    price_per_person, max_group_size, difficulty_level, included_services,
    excluded_services, itinerary, requirements, cancellation_policy,
    status, is_featured, average_rating, total_bookings, total_reviews,
    images, created_at, updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000102',
    '00000000-0000-0000-0000-000000000002',
    'Jeddah Old Town Walk - Historic Al-Balad Discovery',
    'Walking tour through the historic Al-Balad district, a UNESCO World Heritage Site. Explore traditional coral houses, visit Nasseef House museum, experience the vibrant souqs, and taste authentic Hijazi cuisine.',
    'Jeddah',
    5,
    350.00,
    10,
    'easy',
    ARRAY['Professional guide', 'Walking tour', 'Museum entrance', 'Traditional refreshments', 'Bottled water'],
    ARRAY['Lunch', 'Shopping', 'Transportation to/from hotel'],
    JSONB_BUILD_ARRAY(
        '{"time": "16:00", "activity": "Meet at Al-Balad main entrance", "duration": "15 min"}',
        '{"time": "16:15", "activity": "Explore traditional coral houses and architecture", "duration": "1 hour"}',
        '{"time": "17:15", "activity": "Visit Nasseef House museum", "duration": "45 min"}',
        '{"time": "18:00", "activity": "Traditional souq experience and shopping", "duration": "1.5 hours"}',
        '{"time": "19:30", "activity": "Saudi coffee and dates tasting", "duration": "30 min"}',
        '{"time": "20:00", "activity": "Sunset photos at historic gates", "duration": "30 min"}',
        '{"time": "20:30", "activity": "Tour ends at Al-Balad", "duration": "0"}'
    ),
    ARRAY['Comfortable walking shoes', 'Camera', 'Modest clothing', 'Sun hat'],
    'Free cancellation up to 12 hours before the tour. No refund for no-shows.',
    'PUBLISHED',
    false,
    4.6,
    6,
    4,
    ARRAY['/uploads/jeddah1.jpg', '/uploads/jeddah2.jpg', '/uploads/jeddah3.jpg'],
    NOW() - INTERVAL '3 months',
    NOW()
);

-- ============================================================================
-- 4. TOURIST USER - The Customer
-- ============================================================================
INSERT INTO tourists (
    id, name, email, password_hash, phone, date_of_birth, nationality,
    preferred_language, profile_photo, is_email_verified,
    total_bookings, total_reviews, wishlist_count,
    created_at, updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000003',
    'Sarah Johnson',
    'tourist.test@wujha.com',
    '$2b$10$hBPUF3RA7p9MJ3VhHVQgx.6fn4NvQgBdYblSotuskQNL9UsMabkWC',
    '+14155552671',
    '1990-05-15',
    'United States',
    'English',
    '/uploads/tourist_profile.jpg',
    true,
    3,
    1,
    2,
    NOW() - INTERVAL '1 year',
    NOW()
);

-- ============================================================================
-- 5. TOURIST'S BOOKINGS - Connected to Guide's Trips
-- ============================================================================

-- Booking 1: COMPLETED - AlUla Tour (Can leave review)
INSERT INTO bookings (
    id, tourist_id, trip_id, guide_id, booking_reference,
    booking_type, number_of_people, trip_date, total_amount,
    status, special_requests, created_at, updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000200',
    '00000000-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000100',  -- AlUla trip
    '00000000-0000-0000-0000-000000000002',
    'WJ-TEST-001',
    'TRIP',
    2,
    NOW() - INTERVAL '15 days',  -- Completed 15 days ago
    1500.00,  -- 750 x 2 people
    'COMPLETED',
    'Celebrating anniversary, would appreciate any special touches!',
    NOW() - INTERVAL '30 days',
    NOW() - INTERVAL '15 days'
);

-- Payment for Booking 1
INSERT INTO payments (
    id, booking_id, tourist_id, amount, currency, payment_method,
    status, transaction_reference, created_at, updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000300',
    '00000000-0000-0000-0000-000000000200',
    '00000000-0000-0000-0000-000000000003',
    1500.00,
    'SAR',
    'CARD',
    'COMPLETED',
    'PAY-' || SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 16),
    NOW() - INTERVAL '30 days',
    NOW() - INTERVAL '30 days'
);

-- Invoice for Payment 1
INSERT INTO invoices (
    id, payment_id, booking_id, invoice_number, amount,
    currency, status, items, created_at
) VALUES (
    '00000000-0000-0000-0000-000000000400',
    '00000000-0000-0000-0000-000000000300',
    '00000000-0000-0000-0000-000000000200',
    'INV-2024-001',
    1500.00,
    'SAR',
    'PAID',
    JSONB_BUILD_ARRAY(
        '{"description": "AlUla Heritage Tour - 2 persons", "quantity": 2, "unit_price": 750.00, "total": 1500.00}'
    ),
    NOW() - INTERVAL '30 days'
);

-- Ticket for Booking 1
INSERT INTO tickets (
    id, booking_id, ticket_number, qr_code, status,
    valid_from, valid_until, created_at
) VALUES (
    '00000000-0000-0000-0000-000000000500',
    '00000000-0000-0000-0000-000000000200',
    'TKT-001',
    'QR-' || SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 20),
    'USED',
    NOW() - INTERVAL '15 days',
    NOW() - INTERVAL '15 days' + INTERVAL '1 day',
    NOW() - INTERVAL '30 days'
);

-- Transaction for Guide (Booking 1 earnings)
INSERT INTO transactions (
    id, guide_id, booking_id, transaction_type, amount, currency,
    status, platform_fee_percentage, platform_fee_amount,
    net_amount, description, created_at
) VALUES (
    '00000000-0000-0000-0000-000000000600',
    '00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000200',
    'earning',
    1500.00,
    'SAR',
    'completed',
    10.00,
    150.00,
    1350.00,
    'AlUla Heritage Tour - 2 guests',
    NOW() - INTERVAL '15 days'
);

-- Booking 2: CONFIRMED - Riyadh Tour (Upcoming)
INSERT INTO bookings (
    id, tourist_id, trip_id, guide_id, booking_reference,
    booking_type, number_of_people, trip_date, total_amount,
    status, special_requests, created_at, updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000201',
    '00000000-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000101',  -- Riyadh trip
    '00000000-0000-0000-0000-000000000002',
    'WJ-TEST-002',
    'TRIP',
    1,
    NOW() + INTERVAL '5 days',  -- Upcoming in 5 days
    450.00,
    'CONFIRMED',
    NULL,
    NOW() - INTERVAL '3 days',
    NOW() - INTERVAL '1 day'
);

-- Payment for Booking 2
INSERT INTO payments (
    id, booking_id, tourist_id, amount, currency, payment_method,
    status, transaction_reference, created_at, updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000301',
    '00000000-0000-0000-0000-000000000201',
    '00000000-0000-0000-0000-000000000003',
    450.00,
    'SAR',
    'MADA',
    'COMPLETED',
    'PAY-' || SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 16),
    NOW() - INTERVAL '3 days',
    NOW() - INTERVAL '3 days'
);

-- Ticket for Booking 2
INSERT INTO tickets (
    id, booking_id, ticket_number, qr_code, status,
    valid_from, valid_until, created_at
) VALUES (
    '00000000-0000-0000-0000-000000000501',
    '00000000-0000-0000-0000-000000000201',
    'TKT-002',
    'QR-' || SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 20),
    'VALID',
    NOW() + INTERVAL '5 days',
    NOW() + INTERVAL '6 days',
    NOW() - INTERVAL '3 days'
);

-- Transaction for Guide (Booking 2 pending)
INSERT INTO transactions (
    id, guide_id, booking_id, transaction_type, amount, currency,
    status, platform_fee_percentage, platform_fee_amount,
    net_amount, description, created_at
) VALUES (
    '00000000-0000-0000-0000-000000000601',
    '00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000201',
    'earning',
    450.00,
    'SAR',
    'pending',
    10.00,
    45.00,
    405.00,
    'Riyadh City Explorer - 1 guest',
    NOW() - INTERVAL '1 day'
);

-- Booking 3: PENDING - Jeddah Tour (Waiting for guide confirmation)
INSERT INTO bookings (
    id, tourist_id, trip_id, guide_id, booking_reference,
    booking_type, number_of_people, trip_date, total_amount,
    status, special_requests, created_at, updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000202',
    '00000000-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000102',  -- Jeddah trip
    '00000000-0000-0000-0000-000000000002',
    'WJ-TEST-003',
    'TRIP',
    3,
    NOW() + INTERVAL '12 days',  -- Upcoming in 12 days
    1050.00,  -- 350 x 3 people
    'PENDING',
    'Group of 3 friends, interested in photography opportunities',
    NOW() - INTERVAL '1 day',
    NOW() - INTERVAL '1 day'
);

-- Payment for Booking 3
INSERT INTO payments (
    id, booking_id, tourist_id, amount, currency, payment_method,
    status, transaction_reference, created_at, updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000302',
    '00000000-0000-0000-0000-000000000202',
    '00000000-0000-0000-0000-000000000003',
    1050.00,
    'SAR',
    'CARD',
    'COMPLETED',
    'PAY-' || SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 16),
    NOW() - INTERVAL '1 day',
    NOW() - INTERVAL '1 day'
);

-- ============================================================================
-- 6. GUEST BOOKING - Same Trips, No Account Required
-- ============================================================================
INSERT INTO bookings (
    id, tourist_id, trip_id, guide_id, booking_reference,
    booking_type, number_of_people, trip_date, total_amount,
    status, guest_name, guest_email, guest_phone,
    special_requests, created_at, updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000203',
    NULL,  -- No tourist account
    '00000000-0000-0000-0000-000000000100',  -- Same AlUla trip
    '00000000-0000-0000-0000-000000000002',
    'WJ-TEST-004',
    'TRIP',
    4,
    NOW() + INTERVAL '8 days',
    3000.00,  -- 750 x 4 people
    'CONFIRMED',
    'Michael Chen',
    'guest.test@example.com',
    '+14155553333',
    'Family trip with2 adults and 2 children (ages 10 and 12)',
    NOW() - INTERVAL '2 days',
    NOW() - INTERVAL '1 day'
);

-- Payment for Guest Booking
INSERT INTO payments (
    id, booking_id, tourist_id, amount, currency, payment_method,
    status, transaction_reference, created_at, updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000303',
    '00000000-0000-0000-0000-000000000203',
    NULL,
    3000.00,
    'SAR',
    'CARD',
    'COMPLETED',
    'PAY-' || SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 16),
    NOW() - INTERVAL '2 days',
    NOW() - INTERVAL '2 days'
);

-- Ticket for Guest Booking
INSERT INTO tickets (
    id, booking_id, ticket_number, qr_code, status,
    valid_from, valid_until, created_at
) VALUES (
    '00000000-0000-0000-0000-000000000502',
    '00000000-0000-0000-0000-000000000203',
    'TKT-004',
    'QR-' || SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 20),
    'VALID',
    NOW() + INTERVAL '8 days',
    NOW() + INTERVAL '9 days',
    NOW() - INTERVAL '2 days'
);

-- Transaction for Guest Booking
INSERT INTO transactions (
    id, guide_id, booking_id, transaction_type, amount, currency,
    status, platform_fee_percentage, platform_fee_amount,
    net_amount, description, created_at
) VALUES (
    '00000000-0000-0000-0000-000000000602',
    '00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000203',
    'earning',
    3000.00,
    'SAR',
    'pending',
    10.00,
    300.00,
    2700.00,
    'AlUla Heritage Tour - 4 guests (Guest booking)',
    NOW() - INTERVAL '1 day'
);

-- ============================================================================
-- 7. REVIEWS - Tourist Reviewing Completed Trip
-- ============================================================================
INSERT INTO reviews (
    id, tourist_id, trip_id, guide_id, booking_id,
    rating, title, comment, images, guide_response,
    is_reported, is_hidden, created_at, updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000700',
    '00000000-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000100',  -- AlUla trip
    '00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000200',
    5,
    'Absolutely Amazing Experience!',
    'Ahmed was an incredible guide with deep knowledge of AlUla''s history. The UNESCO sites were breathtaking, and the traditional lunch was delicious. Perfect anniversary celebration! Highly recommend to anyone visiting Saudi Arabia.',
    ARRAY['/uploads/review1.jpg', '/uploads/review2.jpg'],
    'Thank you so much Sarah! It was a pleasure hosting you and your partner. Wishing you many more happy years together. Hope to see you on another tour soon!',
    false,
    false,
    NOW() - INTERVAL '10 days',
    NOW() - INTERVAL '8 days'
);

-- ============================================================================
-- 8. NOTIFICATIONS - Keeping Users Informed
-- ============================================================================

-- Notification for Tourist - Booking confirmed
INSERT INTO notifications (
    id, user_id, user_type, title, message, notification_type,
    reference_id, reference_type, is_read, created_at
) VALUES (
    '00000000-0000-0000-0000-000000000800',
    '00000000-0000-0000-0000-000000000003',
    'TOURIST',
    'Booking Confirmed',
    'Your booking for "Riyadh City Explorer" has been confirmed by the guide. Trip date: ' || TO_CHAR(NOW() + INTERVAL '5 days', 'YYYY-MM-DD'),
    'booking_update',
    '00000000-0000-0000-0000-000000000201',
    'booking',
    false,
    NOW() - INTERVAL '1 day'
);

-- Notification for Guide - New booking
INSERT INTO notifications (
    id, user_id, user_type, title, message, notification_type,
    reference_id, reference_type, is_read, created_at
) VALUES (
    '00000000-0000-0000-0000-000000000801',
    '00000000-0000-0000-0000-000000000002',
    'GUIDE',
    'New Booking Request',
    'You have a new booking request for "Jeddah Old Town Walk" from Sarah Johnson. 3 people for ' || TO_CHAR(NOW() + INTERVAL '12 days', 'YYYY-MM-DD'),
    'booking_request',
    '00000000-0000-0000-0000-000000000202',
    'booking',
    false,
    NOW() - INTERVAL '1 day'
);

-- ============================================================================
-- 9. WITHDRAWAL REQUEST - Guide Requesting Payout
-- ============================================================================
INSERT INTO withdrawal_requests (
    id, guide_id, amount, currency, bank_account_id,
    status, requested_date, processed_date, transaction_reference,
    notes, created_at, updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000900',
    '00000000-0000-0000-0000-000000000002',
    1000.00,
    'SAR',
    '00000000-0000-0000-0000-000000000010',
    'pending',
    NOW() - INTERVAL '2 days',
    NULL,
    NULL,
    'First withdrawal request after completing several tours',
    NOW() - INTERVAL '2 days',
    NOW() - INTERVAL '2 days'
);

-- ============================================================================
-- 10. WISHLIST - Tourist's Saved Trips
-- ============================================================================
-- Tourist saved Riyadh and Jeddah trips before booking
INSERT INTO payment_methods (
    id, tourist_id, payment_method_type, card_last_four,
    card_brand, expiry_month, expiry_year, is_default,
    created_at, updated_at
) VALUES (
    '00000000-0000-0000-0000-000000001000',
    '00000000-0000-0000-0000-000000000003',
    'CARD',
    '4242',
    'Visa',
    12,
    2026,
    true,
    NOW() - INTERVAL '1 year',
    NOW()
);

-- ============================================================================
-- SUMMARY OF TEST DATA
-- ============================================================================
-- 
-- ADMIN (nazarzomrawi@outlook.com / Test@123456)
--   - Can see all users, trips, bookings, transactions
--   - Has 1 pending withdrawal to approve
-- 
-- GUIDE (guide.test@wujha.com / Test@123456)
--   - Name: Ahmed Al-Rashid
--   - 3 Published Trips (AlUla, Riyadh, Jeddah)
--   - Total Earnings: SAR 2,500
--   - Available Balance: SAR 1,275
--   - 1 Pending Withdrawal: SAR 1,000
--   - 7 Total Bookings (4 tourist + 1 guest = 5 actual bookings, 1 completed, 1 confirmed, 1 pending)
--   - 1 Review (5 stars from Sarah)
--   - Has bank account setup
-- 
-- TOURIST (tourist.test@wujha.com / Test@123456)
--   - Name: Sarah Johnson
--   - 3 Bookings:
--     * WJ-TEST-001: AlUla (COMPLETED) - Can see ticket, review submitted
--     * WJ-TEST-002: Riyadh (CONFIRMED) - Upcoming in 5 days
--     * WJ-TEST-003: Jeddah (PENDING) - Awaiting guide confirmation
--   - Has payment method saved
--   - Has notifications
-- 
-- GUEST (No account)
--   - Booking Reference: WJ-TEST-004
--   - Email: guest.test@example.com  
--   - Booked: AlUla tour for 4 people (CONFIRMED)
--   - Can lookup booking and view ticket
-- 
-- ALL CONNECTED:
--   ✓ Guide's trips visible to everyone
--   ✓ Tourist booked guide's trips
--   ✓ Guest booked same guide's trip
--   ✓ Admin can see everything
--   ✓ Reviews connect tourist to completed trip
--   ✓ Transactions track guide earnings
--   ✓ Notifications keep everyone updated
-- 
-- ============================================================================

COMMIT;

-- Verify data
SELECT 'Test data loaded successfully!' as status,
       (SELECT COUNT(*) FROM admins) as admins,
       (SELECT COUNT(*) FROM guides) as guides,
       (SELECT COUNT(*) FROM tourists) as tourists,
       (SELECT COUNT(*) FROM trips) as trips,
       (SELECT COUNT(*) FROM bookings) as bookings,
       (SELECT COUNT(*) FROM reviews) as reviews;

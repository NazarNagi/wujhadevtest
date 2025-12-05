-- Add test data to database
BEGIN;

INSERT INTO admins (id, first_name, last_name, email, password_hash, role) 
VALUES ('00000000-0000-0000-0000-000000000001', 'Nazar', 'Zomrawi', 'nazarzomrawi@outlook.com', '$2b$10$hBPUF3RA7p9MJ3VhHVQgx.6fn4NvQgBdYblSotuskQNL9UsMabkWC', 'super_admin')
ON CONFLICT (id) DO NOTHING;

INSERT INTO guides (id, first_name, last_name, email, phone, password, bio, hourly_rate, is_verified, verification_status, account_status) 
VALUES ('00000000-0000-0000-0000-000000000002', 'Ahmed', 'Al-Rashid', 'guide.test@wujha.com', '+966501234567', '$2b$10$hBPUF3RA7p9MJ3VhHVQgx.6fn4NvQgBdYblSotuskQNL9UsMabkWC', 'Experienced tour guide specializing in Saudi heritage and cultural tours.', 150.00, true, 'verified', 'active')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tourists (id, first_name, last_name, email, phone, password, is_email_verified, account_status) 
VALUES ('00000000-0000-0000-0000-000000000003', 'Sarah', 'Johnson', 'tourist.test@wujha.com', '+14155552671', '$2b$10$hBPUF3RA7p9MJ3VhHVQgx.6fn4NvQgBdYblSotuskQNL9UsMabkWC', true, 'active')
ON CONFLICT (id) DO NOTHING;

INSERT INTO trips (guide_id, title, description, destination, duration_hours, max_participants, price, meeting_point, included_services, status) 
VALUES ('00000000-0000-0000-0000-000000000002', 'AlUla Heritage Tour', 'Explore the ancient Nabatean city of Hegra, Saudi Arabia first UNESCO World Heritage Site.', 'AlUla', 8, 12, 750.00, '{"name": "AlUla Hotel", "address": "AlUla City Center"}'::jsonb, ARRAY['Professional guide', 'Transportation', 'Traditional lunch'], 'PUBLISHED')
ON CONFLICT DO NOTHING;

COMMIT;

SELECT 'Test data loaded!' as status,
       (SELECT COUNT(*) FROM admins) as admins,
       (SELECT COUNT(*) FROM guides) as guides,
       (SELECT COUNT(*) FROM tourists) as tourists,
       (SELECT COUNT(*) FROM trips) as trips;

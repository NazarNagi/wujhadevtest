/**
 * Comprehensive PostgreSQL Seed Script
 * Seeds data matching the mock repositories for full test compatibility
 */
const { Pool } = require('pg');
const bcrypt = require('bcrypt');

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'wujha_db',
  user: 'postgres',
  password: 'Nazaradmin123',
});

const TEST_PASSWORD = 'Test1234!';
const ADMIN_PASSWORD = 'Admin1234!';

async function seedDatabase() {
  console.log('🌱 Comprehensive Database Seeding...\n');

  const testHash = bcrypt.hashSync(TEST_PASSWORD, 10);
  const adminHash = bcrypt.hashSync(ADMIN_PASSWORD, 10);

  try {
    // Clear all data
    console.log('🧹 Clearing existing data...');
    await pool.query("DELETE FROM reviews");
    await pool.query("DELETE FROM bookings");
    await pool.query("DELETE FROM trips");
    await pool.query("DELETE FROM tourists");
    await pool.query("DELETE FROM guides");
    await pool.query("DELETE FROM admins");

    // ============ TOURISTS ============
    console.log('👥 Creating tourists...');
    const touristResult = await pool.query(`
      INSERT INTO tourists (first_name, last_name, email, phone, password, is_email_verified, account_status, nationality, preferred_language)
      VALUES 
        ('Test', 'Tourist', 'tourist@test.com', '+966500000001', $1, true, 'active', 'Saudi Arabia', 'en'),
        ('John', 'Smith', 'john.smith@example.com', '+14155551234', $1, true, 'active', 'USA', 'en'),
        ('Marie', 'Dupont', 'marie.dupont@example.com', '+33612345678', $1, true, 'active', 'France', 'fr'),
        ('Ahmed', 'Ali', 'ahmed.ali@example.com', '+966551234567', $1, true, 'active', 'Saudi Arabia', 'ar'),
        ('Sarah', 'Johnson', 'sarah.johnson@example.com', '+442071234567', $1, true, 'active', 'UK', 'en'),
        ('Wei', 'Chen', 'wei.chen@example.com', '+8613912345678', $1, true, 'active', 'China', 'zh')
      RETURNING id, email
    `, [testHash]);
    const tourists = touristResult.rows;

    // ============ GUIDES ============
    console.log('🎯 Creating guides...');
    const guideResult = await pool.query(`
      INSERT INTO guides (first_name, last_name, email, phone, password, bio, hourly_rate, is_verified, verification_status, account_status, rating, review_count)
      VALUES 
        ('Test', 'Guide', 'guide@test.com', '+966509876543', $1, 
         'I am a professional tour guide with over 10 years of experience exploring and showcasing the beautiful landscapes and cultural heritage of Saudi Arabia. Specializing in AlUla and Riyadh tours.',
         200.00, true, 'verified', 'active', 4.8, 89),
        ('Fatima', 'Al-Harbi', 'fatima.alharbi@example.com', '+966509876544', $1, 
         'Experienced food and cultural guide in Jeddah. I love sharing the culinary treasures and hidden gems of our beautiful coastal city with visitors from around the world.',
         180.00, true, 'verified', 'active', 4.9, 156),
        ('Omar', 'Al-Rashid', 'omar.alrashid@example.com', '+966509876545', $1, 
         'Adventure specialist with extensive experience in desert expeditions and hiking tours. Safety-certified and passionate about showcasing Saudi Arabias natural wonders.',
         220.00, true, 'verified', 'active', 4.7, 45),
        ('Nora', 'Al-Zahrani', 'nora.alzahrani@example.com', '+966509876546', $1, 
         'Family-friendly tour guide specializing in educational and fun experiences for all ages. Former teacher with a passion for making history come alive for young explorers.',
         150.00, true, 'verified', 'active', 4.9, 78),
        ('Khalid', 'Al-Otaibi', 'khalid.alotaibi@example.com', '+966509876547', $1, 
         'Luxury experience curator focusing on premium yacht tours and VIP experiences along the Red Sea coast. Fluent in five languages with hospitality industry background.',
         350.00, true, 'verified', 'active', 4.8, 32),
        ('Pending', 'Guide', 'pending.guide@test.com', '+966509876548', $1, 
         'I am a new guide awaiting verification. I have completed all required training and am excited to start offering amazing tours across the beautiful kingdom of Saudi Arabia.',
         150.00, false, 'pending', 'active', 0, 0)
      RETURNING id, email
    `, [testHash]);
    const guides = guideResult.rows;

    // ============ ADMINS ============
    // Note: nazarzomrawi uses password 'AlbahaDownTown0556242696*' - this is what service tests expect
    const ALBAHA_PASSWORD_HASH = '$2b$10$RqK3nwTOP/DEsqC5v4jqk.SWheiVqsPuvv4nJ6cb01ma732NvJB.O';

    console.log('👔 Creating admins...');
    await pool.query(`
      INSERT INTO admins (first_name, last_name, email, password_hash, role)
      VALUES 
        ('Super', 'Admin', 'admin@wujha.com', $1, 'super_admin'),
        ('Test', 'Admin', 'admin@test.com', $2, 'super_admin'),
        ('Platform', 'Admin', 'nazarzomrawi@outlook.com', $3, 'super_admin')
    `, [adminHash, testHash, ALBAHA_PASSWORD_HASH]);

    // Get guide IDs for trips
    const guideTestId = guides.find(g => g.email === 'guide@test.com').id;
    const guideFatimaId = guides.find(g => g.email === 'fatima.alharbi@example.com').id;
    const guideOmarId = guides.find(g => g.email === 'omar.alrashid@example.com').id;
    const guideNoraId = guides.find(g => g.email === 'nora.alzahrani@example.com').id;
    const guideKhalidId = guides.find(g => g.email === 'khalid.alotaibi@example.com').id;

    // ============ TRIPS ============
    console.log('🗺️ Creating trips...');
    const tripResult = await pool.query(`
      INSERT INTO trips (guide_id, title, description, destination, duration_hours, max_participants, price, meeting_point, included_services, status, rating, review_count)
      VALUES 
        ($1, 'AlUla Heritage Discovery', 
         'Explore the ancient wonders of AlUla, including Hegra (Saudi Arabias first UNESCO World Heritage Site), the Old Town, and stunning rock formations. This full-day tour takes you through 7,000 years of history with expert commentary and local insights.',
         'AlUla', 8, 15, 850.00, '{"name": "AlUla Visitor Center", "address": "AlUla Heritage Road, AlUla"}', 
         ARRAY['Professional guide', 'Transportation', 'Entrance fees', 'Lunch', 'Water and snacks'], 'PUBLISHED', 4.9, 89),
        
        ($2, 'Jeddah Food Safari', 
         'Discover the culinary treasures of Jeddah! From traditional Saudi dishes to international flavors, this food tour takes you through the best local restaurants, markets, and hidden gems of the historic Al-Balad district.',
         'Jeddah', 5, 10, 350.00, '{"name": "Al Balad Historical Area", "address": "Al Balad, Jeddah"}',
         ARRAY['Professional food guide', 'All food tastings', 'Beverages', 'Transportation between stops'], 'PUBLISHED', 4.8, 156),
        
        ($3, 'Empty Quarter Desert Adventure', 
         'Experience the majesty of the Rub al Khali (Empty Quarter), the worlds largest sand desert. This 2-day adventure includes dune bashing, camping under the stars, traditional Bedouin dinner, and unforgettable sunrises over golden sands.',
         'Empty Quarter', 48, 8, 2500.00, '{"name": "Shaybah Meeting Point", "address": "Shaybah Road, Eastern Province"}',
         ARRAY['Professional desert guide', '4x4 vehicle', 'Camping equipment', 'All meals', 'Safety equipment'], 'PUBLISHED', 4.7, 45),
        
        ($1, 'Diriyah: Birthplace of Saudi Arabia', 
         'Visit At-Turaif, the UNESCO World Heritage Site and birthplace of the first Saudi state. Explore the mud-brick ruins, museums, and the ongoing restoration of this historic district that shaped the nations history.',
         'Riyadh', 4, 20, 250.00, '{"name": "Diriyah Gate", "address": "Diriyah, Riyadh"}',
         ARRAY['Expert historian guide', 'Museum entrance fees', 'Audio guide device', 'Refreshments'], 'PUBLISHED', 4.6, 112),
        
        ($4, 'Family Fun in Riyadh', 
         'A perfect family day out in Riyadh! Visit the National Museum, enjoy the park, and experience kid-friendly activities that everyone will love. Interactive sessions and engaging storytelling for young explorers.',
         'Riyadh', 6, 12, 400.00, '{"name": "National Museum", "address": "King Abdul Aziz Historical Center, Riyadh"}',
         ARRAY['Family-friendly guide', 'All entrance fees', 'Lunch', 'Activity materials for kids', 'Transportation'], 'PUBLISHED', 4.9, 78),
        
        ($5, 'Luxury Red Sea Yacht Experience', 
         'Sail along the pristine Red Sea coast on a luxury yacht. Snorkel among vibrant coral reefs, enjoy gourmet dining prepared by our onboard chef, and relax in ultimate comfort with stunning coastal views.',
         'Red Sea', 10, 6, 5000.00, '{"name": "Jeddah Yacht Club", "address": "North Corniche, Jeddah"}',
         ARRAY['Private yacht', 'Professional captain and crew', 'Gourmet lunch', 'Snorkeling equipment', 'Towels and amenities'], 'PUBLISHED', 4.8, 32),
        
        ($3, 'Abha Mountain Hiking', 
         'Experience the green mountains of Abha! This hiking tour takes you through scenic trails, traditional villages, and offers breathtaking views of the Asir region. Perfect for nature lovers and photography enthusiasts.',
         'Abha', 7, 12, 450.00, '{"name": "Green Mountain Visitor Center", "address": "Abha, Asir Region"}',
         ARRAY['Professional hiking guide', 'Hiking equipment', 'Packed lunch', 'Water and snacks', 'First aid kit'], 'PUBLISHED', 4.6, 56),
        
        ($2, 'Taif Rose Festival Tour', 
         'Visit Taif during the famous Rose Festival! Tour the rose farms, learn about rose water production, and explore the scenic beauty of this mountain city known for its fragrant roses and mild climate.',
         'Taif', 8, 15, 550.00, '{"name": "Taif Visitor Center", "address": "Central Taif, Taif"}',
         ARRAY['Knowledgeable guide', 'Rose farm entrance', 'Rose water sample', 'Lunch', 'Transportation within Taif'], 'PUBLISHED', 4.7, 89),
        
        ($4, 'Dammam Corniche & Markets', 
         'Explore the vibrant city of Dammam! Walk along the beautiful corniche, visit traditional markets, and discover the Eastern Provinces unique culture with stunning sunset views over the Arabian Gulf.',
         'Dammam', 5, 15, 280.00, '{"name": "Dammam Corniche South", "address": "Corniche Road, Dammam"}',
         ARRAY['Local guide', 'Refreshments', 'Market guide assistance', 'Cultural insights'], 'PUBLISHED', 4.5, 67),
        
        ($5, 'NEOM Preview Experience', 
         'Get an exclusive preview of NEOM, the futuristic city being built in northwest Saudi Arabia. Visit accessible areas, experience VR simulations of future developments, and learn about this revolutionary megaproject.',
         'NEOM', 10, 8, 3500.00, '{"name": "NEOM Welcome Center", "address": "NEOM Bay, Tabuk Province"}',
         ARRAY['Exclusive access guide', 'Premium transportation', 'Gourmet lunch', 'VR experience', 'Commemorative materials'], 'PUBLISHED', 4.7, 25)
      RETURNING id, title
    `, [guideTestId, guideFatimaId, guideOmarId, guideNoraId, guideKhalidId]);
    const trips = tripResult.rows;

    // ============ BOOKINGS ============
    console.log('📅 Creating bookings...');
    const testTouristId = tourists.find(t => t.email === 'tourist@test.com').id;
    const johnId = tourists.find(t => t.email === 'john.smith@example.com').id;
    const tripAlUlaId = trips.find(t => t.title.includes('AlUla')).id;
    const tripJeddahId = trips.find(t => t.title.includes('Jeddah')).id;

    await pool.query(`
      INSERT INTO bookings (booking_reference, tourist_id, trip_id, guide_id, status, number_of_people, total_price, booking_date, trip_date, booking_type)
      VALUES 
        ('WJ-2024-ABC123', $1, $3, $5, 'CONFIRMED', 2, 1700.00, NOW(), NOW() + INTERVAL '10 days', 'TRIP'),
        ('WJ-2024-DEF456', $2, $4, $6, 'CONFIRMED', 1, 350.00, NOW(), NOW() + INTERVAL '7 days', 'TRIP'),
        ('WJ-2024-GHI789', $1, $4, $6, 'PENDING', 2, 700.00, NOW(), NOW() + INTERVAL '14 days', 'TRIP')
    `, [testTouristId, johnId, tripAlUlaId, tripJeddahId, guideTestId, guideFatimaId]);

    // ============ REVIEWS ============
    console.log('⭐ Creating reviews...');
    await pool.query(`
      INSERT INTO reviews (tourist_id, trip_id, guide_id, rating, title, comment, status)
      VALUES 
        ($1, $3, $4, 5, 'Unforgettable AlUla Experience', 'Amazing experience! The guide was incredibly knowledgeable about AlUla history. Highly recommended for anyone interested in Saudi heritage.', 'visible'),
        ($2, $5, $6, 5, 'Best Food Tour Ever', 'Best food tour I have ever taken! Fatima knows all the hidden gems in Jeddah. The authentic Saudi dishes were incredible.', 'visible')
    `, [testTouristId, johnId, tripAlUlaId, guideTestId, tripJeddahId, guideFatimaId]);

    // ============ SUMMARY ============
    console.log('\n📊 Seeding Complete:');
    const counts = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM tourists) as tourists,
        (SELECT COUNT(*) FROM guides) as guides,
        (SELECT COUNT(*) FROM admins) as admins,
        (SELECT COUNT(*) FROM trips) as trips,
        (SELECT COUNT(*) FROM bookings) as bookings,
        (SELECT COUNT(*) FROM reviews) as reviews
    `);
    console.log('  Tourists:', counts.rows[0].tourists);
    console.log('  Guides:', counts.rows[0].guides);
    console.log('  Admins:', counts.rows[0].admins);
    console.log('  Trips:', counts.rows[0].trips);
    console.log('  Bookings:', counts.rows[0].bookings);
    console.log('  Reviews:', counts.rows[0].reviews);

    console.log('\n✅ Database seeded successfully!');
    console.log('\n🔑 Test Credentials:');
    console.log('  Tourist: tourist@test.com / Test1234!');
    console.log('  Guide: guide@test.com / Test1234!');
    console.log('  Admin: admin@wujha.com / Admin1234!');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  } finally {
    await pool.end();
  }
}

seedDatabase();

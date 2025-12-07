/**
 * Create database and run migrations
 */
const { Pool } = require('pg');

async function setupDatabase() {
    // First connect to default 'postgres' database to create our database
    const adminPool = new Pool({
        host: 'localhost',
        port: 5432,
        database: 'postgres', // Connect to default database first
        user: 'postgres',
        password: 'Nazaradmin123',
    });

    console.log('🔧 Setting up WujhaTrip database...\n');

    try {
        // Check if database exists
        const checkResult = await adminPool.query(
            "SELECT 1 FROM pg_database WHERE datname = 'wujha_db'"
        );

        if (checkResult.rows.length === 0) {
            console.log('📦 Creating database "wujha_db"...');
            await adminPool.query('CREATE DATABASE wujha_db');
            console.log('✅ Database created successfully!\n');
        } else {
            console.log('✅ Database "wujha_db" already exists\n');
        }

        await adminPool.end();

        // Now connect to the new database to verify
        const appPool = new Pool({
            host: 'localhost',
            port: 5432,
            database: 'wujha_db',
            user: 'postgres',
            password: 'Nazaradmin123',
        });

        const result = await appPool.query('SELECT NOW() as current_time');
        console.log('✅ Connected to wujha_db successfully!');
        console.log('📅 Server time:', result.rows[0].current_time);

        await appPool.end();

        console.log('\n🎉 Database setup complete!');
        console.log('\nNext steps:');
        console.log('1. Run migrations: node scripts/run-migrations.js');
        console.log('2. Or run: npm run db:migrate (if script exists)');

    } catch (error) {
        console.error('❌ Setup failed:', error.message);
        await adminPool.end().catch(() => { });
        process.exit(1);
    }
}

setupDatabase();

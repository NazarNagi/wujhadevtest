/**
 * Run database migrations
 */
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
    host: 'localhost',
    port: 5432,
    database: 'wujha_db',
    user: 'postgres',
    password: 'Nazaradmin123',
});

const migrationsDir = path.join(__dirname, '..', 'database', 'migrations');

async function runMigrations() {
    console.log('🔄 Running database migrations...\n');

    const migrationFiles = fs.readdirSync(migrationsDir)
        .filter(f => f.endsWith('.sql') && !f.includes('rollback'))
        .sort();

    console.log(`Found ${migrationFiles.length} migration files:\n`);
    migrationFiles.forEach(f => console.log(`  - ${f}`));
    console.log('');

    let successCount = 0;
    let errorCount = 0;

    for (const file of migrationFiles) {
        const filePath = path.join(migrationsDir, file);
        const sql = fs.readFileSync(filePath, 'utf8');

        console.log(`📄 Running: ${file}...`);

        try {
            await pool.query(sql);
            console.log(`   ✅ Success`);
            successCount++;
        } catch (error) {
            if (error.message.includes('already exists')) {
                console.log(`   ⏭️  Skipped (already exists)`);
                successCount++;
            } else {
                console.log(`   ❌ Error: ${error.message.substring(0, 100)}`);
                errorCount++;
            }
        }
    }

    console.log(`\n📊 Migration Summary:`);
    console.log(`   ✅ Successful: ${successCount}`);
    console.log(`   ❌ Errors: ${errorCount}`);

    // Verify tables were created
    console.log('\n📋 Checking created tables...');
    const tablesResult = await pool.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
    ORDER BY table_name
  `);

    console.log(`\n✅ Tables in database (${tablesResult.rows.length}):`);
    tablesResult.rows.forEach(row => console.log(`   - ${row.table_name}`));

    await pool.end();
    console.log('\n🎉 Migrations complete!');
}

runMigrations().catch(console.error);

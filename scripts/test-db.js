/**
 * Quick PostgreSQL connection test script
 */
const { Pool } = require('pg');

const pool = new Pool({
    host: 'localhost',
    port: 5432,
    database: 'wujha_db',
    user: 'postgres',
    password: 'Nazaradmin123',
});

console.log('Testing PostgreSQL connection...');
console.log('Config: localhost:5432/wujha_db as postgres');

pool.query('SELECT NOW() as current_time, version() as pg_version')
    .then((result) => {
        console.log('✅ CONNECTION SUCCESSFUL!');
        console.log('Server time:', result.rows[0].current_time);
        console.log('PostgreSQL version:', result.rows[0].pg_version?.substring(0, 50) + '...');
        pool.end();
    })
    .catch((error) => {
        console.log('❌ CONNECTION FAILED');
        console.log('Error code:', error.code);
        console.log('Error message:', error.message);

        if (error.code === 'ECONNREFUSED') {
            console.log('\n📋 SOLUTION: PostgreSQL is not running. Start it:');
            console.log('1. Open Services (services.msc)');
            console.log('2. Find "postgresql-x64-XX" service');
            console.log('3. Right-click > Start');
        } else if (error.code === '3D000') {
            console.log('\n📋 SOLUTION: Database "wujha_db" does not exist.');
            console.log('1. Open pgAdmin or psql');
            console.log('2. Run: CREATE DATABASE wujha_db;');
        } else if (error.code === '28P01') {
            console.log('\n📋 SOLUTION: Invalid password for user postgres.');
        }

        pool.end();
    });

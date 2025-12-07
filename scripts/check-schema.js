const { Pool } = require('pg');
const pool = new Pool({
    host: 'localhost',
    port: 5432,
    database: 'wujha_db',
    user: 'postgres',
    password: 'Nazaradmin123',
});

pool.query(`
  SELECT column_name, data_type 
  FROM information_schema.columns 
  WHERE table_name = 'bookings' 
  ORDER BY ordinal_position
`).then(r => {
    console.log('Bookings columns:');
    r.rows.forEach(row => console.log(`  ${row.column_name}: ${row.data_type}`));
    pool.end();
}).catch(e => {
    console.log('Error:', e.message);
    pool.end();
});

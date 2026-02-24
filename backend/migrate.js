const db = require('./src/config/db');
const fs = require('fs');
const path = require('path');

async function migrateDatabase() {
  console.log('🚀 Starting database migration...');

  try {
    // Read and execute the consolidated schema (includes table creation + seed data)
    console.log('📋 Running database schema...');
    const schemaPath = path.join(__dirname, 'src', 'config', 'database.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    await db.query(schema);
    console.log('✅ Schema applied and seed data inserted successfully');

    // Verify tables
    const tablesResult = await db.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);

    console.log('\n📊 Created tables:');
    tablesResult.rows.forEach(row => {
      console.log(`   - ${row.table_name}`);
    });

    // Count records
    const counts = {};
    for (const table of ['users', 'products', 'orders', 'order_items', 'payments', 'expenses', 'promotions', 'inventory_logs']) {
      try {
        const result = await db.query(`SELECT COUNT(*) as count FROM ${table}`);
        counts[table] = parseInt(result.rows[0].count);
      } catch (e) {
        counts[table] = 0;
      }
    }

    console.log('\n🌱 Seed data summary:');
    Object.entries(counts).forEach(([table, count]) => {
      console.log(`   - ${table}: ${count} records`);
    });

    console.log('\n✅ Database migration completed successfully!');

  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    if (error.detail) console.error('   Detail:', error.detail);
    process.exit(1);
  } finally {
    await db.pool.end();
    process.exit(0);
  }
}

migrateDatabase();
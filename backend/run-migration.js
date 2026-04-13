/**
 * Database Migration Runner
 * Applies the address fields migration to the database
 */

require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Create database connection pool
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'kerubl_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

async function runMigration() {
  const client = await pool.connect();
  
  try {
    console.log('🔗 Connecting to database...');
    await client.query('SELECT NOW()');
    console.log('✅ Connected successfully!\n');

    // Read migration file
    const migrationPath = path.join(__dirname, 'migrations', 'add_address_fields.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

    console.log('📜 Running migration: add_address_fields.sql\n');

    // Split by semicolons and execute each statement
    const statements = migrationSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    for (const statement of statements) {
      try {
        const result = await client.query(statement);
        if (result.command !== 'CREATE INDEX') {
          console.log(`✅ Executed: ${statement.split('\n')[0].substring(0, 80)}...`);
        } else {
          console.log(`✅ Created index`);
        }
      } catch (error) {
        // Ignore "already exists" errors
        if (error.code === '42701') { // duplicate_column
          console.log(`⏭️  Skipped (already exists): ${statement.split('\n')[0].substring(0, 60)}...`);
        } else {
          throw error;
        }
      }
    }

    console.log('\n✅ Migration completed successfully!\n');

    // Verify the changes
    console.log('🔍 Verifying table structure...\n');
    const verifyResult = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'addresses'
      ORDER BY ordinal_position
    `);

    console.log('Addresses table columns:');
    console.log('─'.repeat(80));
    verifyResult.rows.forEach(row => {
      const nullable = row.is_nullable === 'YES' ? 'NULL' : 'NOT NULL';
      const defaultVal = row.column_default ? `DEFAULT ${row.column_default}` : '';
      console.log(`  ${row.column_name.padEnd(20)} ${row.data_type.padEnd(15)} ${nullable.padEnd(10)} ${defaultVal}`);
    });
    console.log('─'.repeat(80));

    // Check if new columns exist
    const hasArea = verifyResult.rows.some(r => r.column_name === 'area');
    const hasStreetAddress = verifyResult.rows.some(r => r.column_name === 'street_address');
    const hasLandmark = verifyResult.rows.some(r => r.column_name === 'landmark');

    console.log('\n✅ Verification Results:');
    console.log(`  ${hasArea ? '✓' : '✗'} area column`);
    console.log(`  ${hasStreetAddress ? '✓' : '✗'} street_address column`);
    console.log(`  ${hasLandmark ? '✓' : '✗'} landmark column`);

    if (hasArea && hasStreetAddress && hasLandmark) {
      console.log('\n🎉 All required columns are present!\n');
    } else {
      console.log('\n⚠️  Some columns are missing. Please check the migration.\n');
    }

  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
    console.log('👋 Database connection closed.\n');
  }
}

// Run the migration
console.log('\n' + '='.repeat(60));
console.log('🚀 Database Migration Runner');
console.log('='.repeat(60) + '\n');

runMigration();

/**
 * Quick Integration Verification Script
 * Checks if all major components are properly integrated
 */

require('dotenv').config();
const { Pool } = require('pg');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function verifyIntegration() {
  log('\n🔍 Starting Integration Verification...\n', 'cyan');

  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'kerubl_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
  });

  let checks = {
    passed: 0,
    failed: 0
  };

  try {
    // 1. Database Connection
    log('1️⃣  Checking Database Connection...', 'blue');
    try {
      const client = await pool.connect();
      await client.query('SELECT NOW()');
      client.release();
      log('   ✅ Database connection successful\n', 'green');
      checks.passed++;
    } catch (error) {
      log(`   ❌ Database connection failed: ${error.message}\n`, 'red');
      checks.failed++;
      throw error;
    }

    // 2. Check Addresses Table Structure
    log('2️⃣  Verifying Addresses Table Structure...', 'blue');
    const addressesCheck = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'addresses' 
      AND column_name IN ('area', 'street_address', 'landmark')
      ORDER BY column_name
    `);

    const hasAllColumns = addressesCheck.rows.length === 3;
    if (hasAllColumns) {
      log('   ✅ All new address columns present (area, street_address, landmark)\n', 'green');
      checks.passed++;
    } else {
      log(`   ❌ Missing columns. Found ${addressesCheck.rows.length}/3 required columns\n`, 'red');
      checks.failed++;
    }

    // 3. Check Index
    log('3️⃣  Verifying Area Index...', 'blue');
    const indexCheck = await pool.query(`
      SELECT indexname 
      FROM pg_indexes 
      WHERE tablename = 'addresses' 
      AND indexname = 'idx_addresses_area'
    `);

    if (indexCheck.rows.length > 0) {
      log('   ✅ Area index exists for optimized queries\n', 'green');
      checks.passed++;
    } else {
      log('   ⚠️  Area index not found (optional but recommended)\n', 'yellow');
    }

    // 4. Check Orders Table
    log('4️⃣  Verifying Orders Table...', 'blue');
    const ordersCheck = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'orders' 
      AND column_name = 'address'
    `);

    if (ordersCheck.rows.length > 0) {
      log('   ✅ Address column exists in orders table\n', 'green');
      checks.passed++;
    } else {
      log('   ❌ Address column missing in orders table\n', 'red');
      checks.failed++;
    }

    // 5. Sample Data Check
    log('5️⃣  Checking Sample Address Data...', 'blue');
    const sampleDataCheck = await pool.query(`
      SELECT label, area, street_address, landmark 
      FROM addresses 
      LIMIT 1
    `);

    if (sampleDataCheck.rows.length > 0) {
      const sample = sampleDataCheck.rows[0];
      log('   Sample address found:', 'green');
      log(`      Label: ${sample.label}`, 'cyan');
      log(`      Area: ${sample.area}`, 'cyan');
      log(`      Street: ${sample.street_address}`, 'cyan');
      if (sample.landmark) {
        log(`      Landmark: ${sample.landmark}`, 'cyan');
      }
      log('');
      checks.passed++;
    } else {
      log('   ⚠️  No sample addresses in database (this is OK for new installations)\n', 'yellow');
    }

    // 6. Check API Routes File
    log('6️⃣  Verifying API Routes Configuration...', 'blue');
    const fs = require('fs');
    const path = require('path');
    
    const addressesRoutePath = path.join(__dirname, 'src', 'routes', 'addresses.js');
    if (fs.existsSync(addressesRoutePath)) {
      const routeContent = fs.readFileSync(addressesRoutePath, 'utf8');
      
      const hasAreaField = routeContent.includes('area');
      const hasStreetAddress = routeContent.includes('street_address') || routeContent.includes('streetAddress');
      const hasLandmark = routeContent.includes('landmark');
      
      if (hasAreaField && hasStreetAddress && hasLandmark) {
        log('   ✅ API routes properly configured with new fields\n', 'green');
        checks.passed++;
      } else {
        log('   ❌ API routes missing some field references\n', 'red');
        checks.failed++;
      }
    } else {
      log('   ❌ Addresses route file not found\n', 'red');
      checks.failed++;
    }

    // Summary
    log('═'.repeat(70), 'cyan');
    log('📊 VERIFICATION SUMMARY', 'cyan');
    log('═'.repeat(70), 'cyan');
    
    const total = checks.passed + checks.failed;
    const successRate = total > 0 ? ((checks.passed / total) * 100).toFixed(1) : 0;
    
    log(`Total Checks: ${total}`, 'cyan');
    log(`Passed: ${checks.passed}`, checks.failed === 0 ? 'green' : 'yellow');
    log(`Failed: ${checks.failed}`, checks.failed === 0 ? 'green' : 'red');
    log(`Success Rate: ${successRate}%\n`, checks.failed === 0 ? 'green' : 'yellow');

    if (checks.failed === 0) {
      log('🎉 SUCCESS! All integrations are working properly!\n', 'green');
      log('Next steps:', 'cyan');
      log('1. Run: node run-migration.js (if not already done)', 'white');
      log('2. Run: node test-full-integration.js', 'white');
      log('3. Start the app: npm run dev', 'white');
      log('4. Test checkout flow with address selection\n', 'white');
    } else {
      log('⚠️  Some checks failed. Please review the errors above.\n', 'yellow');
      log('Run the migration:', 'cyan');
      log('  node run-migration.js\n', 'white');
    }

  } catch (error) {
    log(`\n❌ Verification failed: ${error.message}\n`, 'red');
    log('Troubleshooting tips:', 'yellow');
    log('1. Make sure PostgreSQL is running', 'white');
    log('2. Check your .env file has correct database credentials', 'white');
    log('3. Ensure you\'re in the backend directory', 'white');
    log('4. Run the migration first: node run-migration.js\n', 'white');
  } finally {
    await pool.end();
  }
}

verifyIntegration();

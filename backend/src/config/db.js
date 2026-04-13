const { Pool } = require('pg');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Database configuration - Support both URL and individual settings
const config = process.env.DATABASE_URL 
  ? { 
      connectionString: process.env.DATABASE_URL,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 30000, // Increased timeout for cloud databases
      ssl: {
        rejectUnauthorized: false // Required for many cloud providers
      }
    }
  : {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT) || 5432,
      database: process.env.DB_NAME || 'handbag_ecommerce',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000, // 10 seconds timeout
    };

// Log connection method being used
if (process.env.DATABASE_URL) {
  console.log('🔌 Using database connection URL');
} else {
  console.log('🔌 Using individual database connection settings');
  console.log(`   Host: ${config.host}:${config.port}`);
  console.log(`   Database: ${config.database}`);
  console.log(`   User: ${config.user}`);
}

// Create connection pool
const pool = new Pool(config);

// Test database connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ Database connection error:', err.message);
    console.error('   Please check:');
    console.error('   1. PostgreSQL is running');
    console.error('   2. Database credentials are correct');
    console.error('   3. Network connectivity');
  } else {
    console.log('✅ Database connected successfully at:', res.rows[0].now);
  }
});

// Handle pool errors
pool.on('error', (err, client) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// Export pool for use in other modules
module.exports = {
  query: (text, params) => pool.query(text, params),
  getClient: () => pool.connect(),
  pool: pool,
};
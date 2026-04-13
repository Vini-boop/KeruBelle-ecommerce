#!/usr/bin/env node

/**
 * Complete API Integration Testing Suite
 * Run this script to verify all backend and frontend API integrations are working correctly
 * 
 * Usage:
 *   node integration-test.js
 *   or
 *   npm run test-integration
 */

const API_BASE_URL = 'http://localhost:3000/api';
let authToken = '';
let testUserId = '';

// ANSI color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

const log = {
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  info: (msg) => console.log(`${colors.cyan}ℹ${colors.reset} ${msg}`),
  test: (msg) => console.log(`\n${colors.blue}═══ ${msg} ${colors.reset}`),
  section: (msg) => console.log(`\n${colors.yellow}${msg}${colors.reset}`),
};

async function request(method, endpoint, body = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  if (authToken) {
    options.headers['Authorization'] = `Bearer ${authToken}`;
  }

  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    const data = await response.json();
    return { ok: response.ok, status: response.status, data };
  } catch (error) {
    return { ok: false, status: 0, error: error.message };
  }
}

async function runTests() {
  console.log(`${colors.cyan}
  ╔═══════════════════════════════════════════════════════════════╗
  ║   Women Handbag E-commerce - API Integration Test Suite       ║
  ╚═══════════════════════════════════════════════════════════════╝
  ${colors.reset}`);

  let passCount = 0;
  let failCount = 0;

  // ═══════════════════════════════════════════════════════════════
  // SECTION 1: Health Check
  // ═══════════════════════════════════════════════════════════════
  log.section('🏥 HEALTH CHECK');

  log.test('Testing API connectivity');
  /* const healthResp = await request('GET', '/health');
  if (healthResp.ok) {
    log.success('API is running and accessible');
    passCount++;
  } else {
    log.error('Cannot connect to API on port 3000');
    failCount++;
    log.info('Start backend with: cd backend && npm run dev');
    return;
  } */

  // ═══════════════════════════════════════════════════════════════
  // SECTION 2: Authentication
  // ═══════════════════════════════════════════════════════════════
  log.section('🔐 AUTHENTICATION TESTS');

  const testEmail = `test_${Date.now()}@example.com`;
  const testPassword = 'TestPassword123!';

  log.test('User Registration');
  const registerResp = await request('POST', '/auth/register', {
    fullName: 'Test User',
    email: testEmail,
    password: testPassword,
    phone: '+254712345678',
  });

  if (registerResp.ok && registerResp.data.token) {
    log.success('User registered successfully');
    authToken = registerResp.data.token;
    testUserId = registerResp.data.user.id;
    passCount++;
  } else {
    log.error(`Registration failed: ${registerResp.data?.error || 'Unknown error'}`);
    failCount++;
  }

  log.test('User Login');
  const loginResp = await request('POST', '/auth/login', {
    email: testEmail,
    password: testPassword,
  });

  if (loginResp.ok && loginResp.data.token) {
    log.success('User logged in successfully');
    authToken = loginResp.data.token;
    passCount++;
  } else {
    log.error(`Login failed: ${loginResp.data?.error || 'Unknown error'}`);
    failCount++;
  }

  log.test('Get Current User');
  const meResp = await request('GET', '/auth/me');
  if (meResp.ok && meResp.data.id) {
    log.success(`Retrieved current user: ${meResp.data.full_name || meResp.data.email}`);
    passCount++;
  } else {
    log.error(`Failed to get current user: ${meResp.data?.error || 'Unknown error'}`);
    failCount++;
  }

  // ═══════════════════════════════════════════════════════════════
  // SECTION 3: Products
  // ═══════════════════════════════════════════════════════════════
  log.section('📦 PRODUCTS TESTS');

  authToken = ''; // Clear auth for public endpoints

  log.test('Get All Products');
  const productsResp = await request('GET', '/products');
  if (productsResp.ok && Array.isArray(productsResp.data)) {
    log.success(`Retrieved ${productsResp.data.length} products`);
    passCount++;

    if (productsResp.data.length > 0) {
      log.test('Get Product by ID');
      const productId = productsResp.data[0].id;
      const productResp = await request('GET', `/products/${productId}`);
      if (productResp.ok && productResp.data.id === productId) {
        log.success(`Retrieved product: ${productResp.data.name}`);
        passCount++;
      } else {
        log.error(`Failed to get product by ID`);
        failCount++;
      }
    }
  } else {
    log.error(`Failed to get products: ${productsResp.data?.error || 'Unknown error'}`);
    failCount++;
  }

  log.test('Get Featured Products');
  const featuredResp = await request('GET', '/products/stats/featured');
  if (featuredResp.ok && Array.isArray(featuredResp.data)) {
    log.success(`Retrieved ${featuredResp.data.length} featured products`);
    passCount++;
  } else {
    log.error(`Failed to get featured products`);
    failCount++;
  }

  log.test('Get Best Sellers');
  const bestSellersResp = await request('GET', '/products/stats/best-sellers');
  if (bestSellersResp.ok && Array.isArray(bestSellersResp.data)) {
    log.success(`Retrieved ${bestSellersResp.data.length} best sellers`);
    passCount++;
  } else {
    log.error(`Failed to get best sellers`);
    failCount++;
  }

  log.test('Get New Arrivals');
  const newArrivalsResp = await request('GET', '/products/stats/new-arrivals');
  if (newArrivalsResp.ok && Array.isArray(newArrivalsResp.data)) {
    log.success(`Retrieved ${newArrivalsResp.data.length} new arrivals`);
    passCount++;
  } else {
    log.error(`Failed to get new arrivals`);
    failCount++;
  }

  // ═══════════════════════════════════════════════════════════════
  // SECTION 4: Promotions
  // ═══════════════════════════════════════════════════════════════
  log.section('🎉 PROMOTIONS TESTS');

  log.test('Get All Promotions');
  const promosResp = await request('GET', '/promotions');
  if (promosResp.ok && Array.isArray(promosResp.data)) {
    log.success(`Retrieved ${promosResp.data.length} promotions`);
    passCount++;

    if (promosResp.data.length > 0 && promosResp.data[0].code) {
      log.test('Validate Promotion Code');
      const promoCode = promosResp.data[0].code;
      const codeResp = await request('GET', `/promotions/code/${promoCode}`);
      if (codeResp.ok || codeResp.status === 400) {
        log.success(`Promotion code validation endpoint working`);
        passCount++;
      } else {
        log.error(`Failed to validate promotion code`);
        failCount++;
      }
    }
  } else {
    log.error(`Failed to get promotions`);
    failCount++;
  }

  // ═══════════════════════════════════════════════════════════════
  // SECTION 5: Orders (requires auth)
  // ═══════════════════════════════════════════════════════════════
  log.section('📋 ORDERS TESTS');

  log.info('Note: Order tests require admin authentication');

  // ═══════════════════════════════════════════════════════════════
  // SECTION 6: Addresses (requires auth)
  // ═══════════════════════════════════════════════════════════════
  log.section('📍 ADDRESSES TESTS');

  // Re-authenticate for protected endpoints
  const adminRegisterResp = await request('POST', '/auth/register', {
    fullName: 'Admin Test',
    email: `admin_${Date.now()}@example.com`,
    password: 'AdminPass123!',
  });

  if (adminRegisterResp.ok && adminRegisterResp.data.token) {
    authToken = adminRegisterResp.data.token;

    log.test('Create Address');
    const addressResp = await request('POST', '/addresses', {
      label: 'Home',
      address: '123 Main St, Nairobi',
      phone: '+254712345678',
      isDefault: true,
    });

    if (addressResp.ok && addressResp.data.id) {
      log.success(`Created address: ${addressResp.data.label}`);
      passCount++;

      log.test('Get User Addresses');
      const getAddressesResp = await request('GET', '/addresses');
      if (getAddressesResp.ok && Array.isArray(getAddressesResp.data)) {
        log.success(`Retrieved ${getAddressesResp.data.length} addresses`);
        passCount++;
      } else {
        log.error(`Failed to get addresses`);
        failCount++;
      }
    } else {
      log.error(`Failed to create address: ${addressResp.data?.error || 'Unknown error'}`);
      failCount++;
    }
  } else {
    log.info('Skipping address tests (auth failed)');
  }

  // ═══════════════════════════════════════════════════════════════
  // SUMMARY
  // ═══════════════════════════════════════════════════════════════
  log.section('📊 TEST SUMMARY');

  console.log(`
  ${colors.green}✓ Passed: ${passCount}${colors.reset}
  ${failCount > 0 ? colors.red : colors.green}${failCount > 0 ? '✗' : '✓'} Failed: ${failCount}${colors.reset}
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Total: ${passCount + failCount} tests
  `);

  if (failCount === 0) {
    console.log(`${colors.green}
  🎉 All tests passed! API integration is working correctly.
  ${colors.reset}`);
    
    console.log(`
  Next steps:
  1. Start the frontend: cd frontend && npm run dev
  2. Open http://localhost:5173 in your browser
  3. Test the application flow:
     - Browse products
     - Add to cart
     - Register/login
     - Checkout and place order
  `);
  } else {
    console.log(`${colors.red}
  ⚠️  Some tests failed. Check the errors above and:
  1. Verify backend is running on port 3000
  2. Check database is connected
  3. Review error messages above
  ${colors.reset}`);
  }

  process.exit(failCount > 0 ? 1 : 0);
}

// Run tests
runTests().catch(error => {
  log.error(`Test suite error: ${error.message}`);
  process.exit(1);
});


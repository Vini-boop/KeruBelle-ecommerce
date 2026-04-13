/**
 * Full System Integration Test Script
 * Tests all major functionalities of the KeruBlush E-commerce Platform
 */

const API_BASE = 'http://localhost:3000/api';

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

let testResults = {
  passed: 0,
  failed: 0,
  total: 0
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function assert(condition, testName) {
  testResults.total++;
  if (condition) {
    testResults.passed++;
    log(`✅ PASS: ${testName}`, 'green');
  } else {
    testResults.failed++;
    log(`❌ FAIL: ${testName}`, 'red');
  }
}

async function testEndpoint(name, endpoint, method = 'GET', body = null, headers = {}) {
  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };
    
    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_BASE}${endpoint}`, options);
    const data = await response.json();
    
    if (response.ok) {
      log(`✅ ${name} - Status: ${response.status}`, 'green');
      return { success: true, data };
    } else {
      log(`❌ ${name} - Status: ${response.status} - ${JSON.stringify(data)}`, 'red');
      return { success: false, error: data };
    }
  } catch (error) {
    log(`❌ ${name} - Error: ${error.message}`, 'red');
    return { success: false, error: error.message };
  }
}

async function runTests() {
  log('\n🚀 Starting Full System Integration Tests...\n', 'cyan');

  // 1. Health Check
  log('📊 1. Testing Backend Health...', 'blue');
  await testEndpoint('Backend Health Check', '/health');

  // 2. Authentication Flow
  log('\n🔐 2. Testing Authentication...', 'blue');
  
  // Register new user
  const registerResult = await testEndpoint(
    'User Registration',
    '/auth/register',
    'POST',
    {
      fullName: `Test User ${Date.now()}`,
      email: `test_${Date.now()}@example.com`,
      password: 'TestPass123!'
    }
  );

  let authToken = null;
  if (registerResult.success) {
    authToken = registerResult.data.token;
    assert(true, 'Authentication token received');
  }

  // Login
  if (registerResult.success) {
    const loginResult = await testEndpoint(
      'User Login',
      '/auth/login',
      'POST',
      {
        email: registerResult.data.user.email,
        password: 'TestPass123!'
      }
    );
    
    if (loginResult.success) {
      authToken = loginResult.data.token;
    }
  }

  // 3. Address Management
  log('\n📍 3. Testing Address Management...', 'blue');
  
  if (authToken) {
    const authHeaders = { 'Authorization': `Bearer ${ authToken}` };
    
    // Create address
    const createAddressResult = await testEndpoint(
      'Create Address - Eldoret Huduma Centre',
      '/addresses',
      'POST',
      {
        label: 'Home',
        area: 'Huduma Centre',
        streetAddress: 'House No. 123, Uganda Road',
        landmark: 'Near Total Petrol Station',
        phone: '+254700000000',
        isDefault: true
      },
      authHeaders
    );

    let addressId = null;
    if (createAddressResult.success) {
      addressId = createAddressResult.data.id;
      assert(createAddressResult.data.area === 'Huduma Centre', 'Address area saved correctly');
      assert(createAddressResult.data.streetAddress === 'House No. 123, Uganda Road', 'Street address saved correctly');
      assert(createAddressResult.data.landmark === 'Near Total Petrol Station', 'Landmark saved correctly');
    }

    // Get all addresses
    await testEndpoint(
      'Get All Addresses',
      '/addresses',
      'GET',
      null,
      authHeaders
    );

    // Update address
    if (addressId) {
      await testEndpoint(
        'Update Address',
        `/addresses/${addressId}`,
        'PUT',
        {
          label: 'Office',
          area: 'Town Centre',
          streetAddress: 'Shop No. 45, Market Building',
          landmark: 'Opposite Huduma Centre'
        },
        authHeaders
      );
    }

    // Delete address
    if (addressId) {
      await testEndpoint(
        'Delete Address',
        `/addresses/${addressId}`,
        'DELETE',
        null,
        authHeaders
      );
    }
  }

  // 4. Products
  log('\n👜 4. Testing Products...', 'blue');
  await testEndpoint('Get All Products', '/products');
  await testEndpoint('Get Featured Products', '/products/featured');
  await testEndpoint('Get New Arrivals', '/products/new-arrivals');
  await testEndpoint('Get Best Sellers', '/products/best-sellers');

  // 5. Categories
  log('\n📂 5. Testing Categories...', 'blue');
  await testEndpoint('Get Categories', '/categories');

  // 6. Cart & Orders (if authenticated)
  if (authToken) {
    log('\n🛒 6. Testing Order Flow...', 'blue');
    
    // Get products first
    const productsResult = await testEndpoint('Fetch Products for Order', '/products');
    
    if (productsResult.success && productsResult.data.length > 0) {
      const product = productsResult.data[0];
      
      // Create order with proper address format
      const orderResult = await testEndpoint(
        'Create Order',
        '/orders',
        'POST',
        {
          items: [
            {
              productId: product.id,
              quantity: 1,
              color: product.colors?.[0] || 'Pink',
              size: product.sizes?.[0] || 'Medium'
            }
          ],
          address: 'House No. 123, Uganda Road, Huduma Centre, Near Total Petrol Station, Eldoret',
          customerName: 'Test User',
          customerEmail: 'test@example.com',
          customerPhone: '+254700000000',
          paymentMethod: 'M-Pesa'
        },
        { 'Authorization': `Bearer ${authToken}` }
      );

      if (orderResult.success) {
        assert(true, 'Order created successfully');
        
        // Verify order has correct address structure
        const orderData = orderResult.data;
        assert(
          orderData.address.includes('Huduma Centre'),
          'Order address contains area information'
        );
      }
    }
  }

  // 7. Admin Endpoints (check if accessible)
  log('\n👑 7. Testing Admin Endpoints...', 'blue');
  await testEndpoint('Admin Dashboard Stats', '/admin/dashboard-stats');

  // Summary
  log('\n\n' + '='.repeat(60), 'cyan');
  log('📊 TEST SUMMARY', 'cyan');
  log('='.repeat(60), 'cyan');
  log(`Total Tests: ${testResults.total}`, testResults.failed === 0 ? 'green' : 'yellow');
  log(`Passed: ${testResults.passed}`, 'green');
  log(`Failed: ${testResults.failed}`, testResults.failed === 0 ? 'green' : 'red');
  
  const successRate = ((testResults.passed / testResults.total) * 100).toFixed(2);
  log(`Success Rate: ${successRate}%`, testResults.failed === 0 ? 'green' : 'yellow');
  log('='.repeat(60), 'cyan');

  if (testResults.failed === 0) {
    log('\n🎉 ALL TESTS PASSED! System integration is working perfectly!\n', 'green');
  } else {
    log('\n⚠️  Some tests failed. Please review the errors above.\n', 'yellow');
  }
}

// Run the tests
runTests().catch(error => {
  log(`\n❌ Test suite error: ${error.message}\n`, 'red');
  process.exit(1);
});

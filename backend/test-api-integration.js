/**
 * API Integration Test Script
 * Tests all critical backend endpoints
 */

const API_BASE = 'http://localhost:3000/api';

async function testAPI(endpoint, method = 'GET', data = null, token = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json'
    }
  };
  
  if (token) {
    options.headers['Authorization'] = `Bearer ${token}`;
  }
  
  if (data && method !== 'GET') {
    options.body = JSON.stringify(data);
  }
  
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, options);
    const result = await response.json();
    
    return {
      success: response.ok,
      status: response.status,
      data: result
    };
  } catch (error) {
    return {
      success: false,
      status: 0,
      error: error.message
    };
  }
}

async function runTests() {
  console.log('🧪 Starting API Integration Tests...\n');
  
  // Test 1: Health Check
  console.log('1️⃣  Testing Health Check...');
  const health = await testAPI('/health');
  console.log(`   Status: ${health.status} - ${health.data.status || 'FAILED'}`);
  
  // Test 2: Products (Public)
  console.log('\n2️⃣  Testing Products Endpoint...');
  const products = await testAPI('/products');
  console.log(`   Status: ${products.status} - Found ${products.data?.length || 0} products`);
  
  // Test 3: Auth - Register (if needed)
  console.log('\n3️⃣  Testing User Registration...');
  const testUser = {
    fullName: 'Test User',
    email: `test_${Date.now()}@example.com`,
    password: 'Test123456'
  };
  const register = await testAPI('/auth/register', 'POST', testUser);
  console.log(`   Status: ${register.status} - ${register.data?.message || register.data?.error || 'FAILED'}`);
  
  let authToken = null;
  let userId = null;
  
  if (register.success && register.data.token) {
    authToken = register.data.token;
    userId = register.data.user.id;
    console.log('   ✅ Token received');
    
    // Test 4: Get Current User
    console.log('\n4️⃣  Testing Get Current User (/auth/me)...');
    const me = await testAPI('/auth/me', 'GET', null, authToken);
    console.log(`   Status: ${me.status} - User: ${me.data?.full_name || 'FAILED'}`);
    
    // Test 5: Update Profile
    console.log('\n5️⃣  Testing Update Profile...');
    const update = await testAPI('/auth/me', 'PUT', { 
      fullName: 'Updated Name',
      phone: '+254700000000'
    }, authToken);
    console.log(`   Status: ${update.status} - ${update.data?.message || 'FAILED'}`);
    
    // Test 6: Change Password
    console.log('\n6️⃣  Testing Change Password...');
    const changePwd = await testAPI('/auth/change-password', 'PUT', {
      currentPassword: 'Test123456',
      newPassword: 'NewTest123456'
    }, authToken);
    console.log(`   Status: ${changePwd.status} - ${changePwd.data?.message || changePwd.data?.error || 'FAILED'}`);
    
    // Test 7: Create Order
    console.log('\n7️⃣  Testing Create Order...');
    const orderData = {
      items: [{
        productId: products.data[0]?.id || 'test-product-id',
        quantity: 1,
        color: 'Pink',
        size: 'Medium'
      }],
      customerName: 'Test User',
      customerEmail: testUser.email,
      customerPhone: '+254700000000',
      address: '123 Test Street',
      paymentMethod: 'mpesa'
    };
    const order = await testAPI('/orders', 'POST', orderData, authToken);
    console.log(`   Status: ${order.status} - ${order.data?.message || order.data?.id || 'FAILED'}`);
    
    // Test 8: Get Orders (Admin/Staff only)
    console.log('\n8️⃣  Testing Get Orders...');
    const orders = await testAPI('/orders', 'GET', null, authToken);
    console.log(`   Status: ${orders.status} - Found ${orders.data?.length || 0} orders`);
    
    // Test 9: Verify Email (if OTP sent)
    console.log('\n9️⃣  Testing Email Verification...');
    console.log('   ℹ️  Skip - Requires actual email with OTP');
    
    // Test 10: Logout
    console.log('\n🔟  Testing Logout...');
    const logout = await testAPI('/auth/logout', 'POST', null, authToken);
    console.log(`   Status: ${logout.status} - ${logout.data?.message || 'FAILED'}`);
  }
  
  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('✅ API Integration Tests Complete!');
  console.log('='.repeat(50));
  
  if (!authToken) {
    console.log('\n⚠️  Note: Some tests were skipped due to registration failure');
  }
}

// Run tests
runTests().catch(console.error);

// Test script to verify API connectivity
const API_BASE_URL = 'http://localhost:3000/api';

async function testAPI() {
  console.log('🧪 Testing API connectivity...\n');
  
  try {
    // Test health endpoint
    console.log('1. Testing health endpoint...');
    const healthResponse = await fetch(`${API_BASE_URL}/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Health check:', healthData);
    
    // Test products endpoint
    console.log('\n2. Testing products endpoint...');
    const productsResponse = await fetch(`${API_BASE_URL}/products`);
    const productsData = await productsResponse.json();
    console.log(`✅ Products loaded: ${productsData.length} items`);
    
    // Test orders endpoint
    console.log('\n3. Testing orders endpoint...');
    const ordersResponse = await fetch(`${API_BASE_URL}/orders`);
    const ordersData = await ordersResponse.json();
    console.log(`✅ Orders loaded: ${ordersData.length} items`);
    
    // Test customers endpoint
    console.log('\n4. Testing customers endpoint...');
    const customersResponse = await fetch(`${API_BASE_URL}/customers`);
    const customersData = await customersResponse.json();
    console.log(`✅ Customers loaded: ${customersData.length} items`);
    
    console.log('\n🎉 All API tests passed! The backend is working correctly.');
    
  } catch (error) {
    console.error('❌ API test failed:', error.message);
    console.log('\n💡 Make sure the backend server is running on port 3000');
    console.log('💡 Run: cd backend && npm run dev');
  }
}

// Run the test
testAPI();
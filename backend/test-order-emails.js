/**
 * Test Order Email Notifications
 * Tests both customer confirmation and admin notification emails
 */

const { sendOrderConfirmationEmail, sendNewOrderNotificationToAdmin } = require('./src/services/emailService');

async function testOrderEmails() {
  console.log('🧪 Testing Order Email Notifications...\n');
  
  // Mock order data
  const orderId = 'ORD-' + Date.now();
  const customerName = 'Vincent Makori';
  const customerEmail = 'vincent@example.com';
  const adminEmail = 'admin@kerubl.com';
  const total = 4500;
  const status = 'Processing';
  
  const items = [
    {
      product_name: 'Luxury Leather Handbag - Pink',
      quantity: 1,
      unit_price: 3500,
      color: 'Pink',
      size: 'Medium'
    },
    {
      product_name: 'Designer Clutch - Black',
      quantity: 2,
      unit_price: 500,
      color: 'Black',
      size: 'Small'
    }
  ];
  
  // Test 1: Customer Order Confirmation Email
  console.log('📧 Test 1: Sending Order Confirmation to Customer...');
  try {
    const result = await sendOrderConfirmationEmail(
      customerEmail,
      customerName,
      orderId,
      items,
      total,
      status
    );
    
    if (result.success) {
      console.log('✅ Customer email sent successfully!');
      console.log(`   Message ID: ${result.messageId}`);
    } else {
      console.log('❌ Failed to send customer email:', result.error);
    }
  } catch (error) {
    console.log('❌ Error:', error.message);
  }
  
  // Test 2: Admin Notification Email
  console.log('\n🔔 Test 2: Sending New Order Notification to Admin...');
  try {
    const result = await sendNewOrderNotificationToAdmin(
      adminEmail,
      customerName,
      customerEmail,
      orderId,
      total,
      items
    );
    
    if (result.success) {
      console.log('✅ Admin notification sent successfully!');
      console.log(`   Message ID: ${result.messageId}`);
    } else {
      console.log('❌ Failed to send admin notification:', result.error);
    }
  } catch (error) {
    console.log('❌ Error:', error.message);
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('✅ Order Email Tests Complete!');
  console.log('='.repeat(60));
  console.log('\n📋 Email Flow Summary:');
  console.log('1. Customer receives order confirmation with pickup details');
  console.log('2. Admin receives notification with action items');
  console.log('3. Both emails include complete order details');
}

// Run tests
testOrderEmails().catch(console.error);

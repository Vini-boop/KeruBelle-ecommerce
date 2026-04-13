const express = require('express');
const db = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');
const { authenticateToken, staffOrAdmin } = require('../middleware/auth');

const router = express.Router();

// Transform database row to API response format (snake_case to camelCase)
const transformOrder = (row, items = []) => {
  if (!row) return null;
  return {
    id: row.id,
    date: row.created_at ? row.created_at.toISOString().split('T')[0] : null,
    items: items.map(item => ({
      productId: item.product_id,
      productName: item.product_name,
      quantity: item.quantity,
      unitPrice: parseFloat(item.unit_price),
      costPrice: parseFloat(item.cost_price),
      color: item.color,
      size: item.size
    })),
    subtotal: parseFloat(row.subtotal),
    discount: parseFloat(row.discount),
    delivery: parseFloat(row.delivery),
    total: parseFloat(row.total),
    status: row.status,
    paymentStatus: row.payment_status,
    paymentMethod: row.payment_method,
    transactionCode: row.transaction_code,
    address: row.address,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    statusHistory: [] // Placeholder - can be expanded later
  };
};

// GET /api/orders - Get all orders (staff/admin only)
router.get('/', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { status, paymentStatus, customerEmail } = req.query;

  let query = `
    SELECT o.*
    FROM orders o 
    WHERE 1=1
  `;
  const params = [];
  let paramIndex = 1;

  if (status) {
    query += ` AND o.status = $${paramIndex}`;
    params.push(status);
    paramIndex++;
  }

  if (paymentStatus) {
    query += ` AND o.payment_status = $${paramIndex}`;
    params.push(paymentStatus);
    paramIndex++;
  }

  if (customerEmail) {
    query += ` AND o.customer_email = $${paramIndex}`;
    params.push(customerEmail);
    paramIndex++;
  }

  query += ' ORDER BY o.created_at DESC';

  const result = await db.query(query, params);

  // Fetch items for each order
  const ordersWithItems = await Promise.all(
    result.rows.map(async (order) => {
      const itemsResult = await db.query(
        'SELECT * FROM order_items WHERE order_id = $1',
        [order.id]
      );
      return transformOrder(order, itemsResult.rows);
    })
  );

  res.json(ordersWithItems);
}));

// GET /api/orders/:id - Get order by ID (authenticated)
router.get('/:id', authenticateToken, asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Get order details
  const orderResult = await db.query(
    'SELECT * FROM orders WHERE id = $1',
    [id]
  );

  if (orderResult.rows.length === 0) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const order = orderResult.rows[0];

  // Customers can only see their own orders
  if (req.user.role === 'customer' && order.customer_id !== req.user.userId) {
    return res.status(403).json({ error: 'Access denied' });
  }

  // Get order items
  const itemsResult = await db.query(
    'SELECT * FROM order_items WHERE order_id = $1',
    [id]
  );

  res.json(transformOrder(order, itemsResult.rows));
}));

// POST /api/orders - Create new order (authenticated)
router.post('/', authenticateToken, asyncHandler(async (req, res) => {
  const {
    customerName, customerEmail, customerPhone, address,
    items, subtotal, discount, delivery, total, paymentMethod, discountCode
  } = req.body;

  // Start transaction
  const client = await db.getClient();

  try {
    await client.query('BEGIN');

    // Create order
    const orderQuery = `
      INSERT INTO orders (
        customer_id, customer_name, customer_email, customer_phone, address,
        subtotal, discount, delivery, total, payment_method
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `;

    const orderValues = [
      req.user.userId, customerName, customerEmail, customerPhone, address,
      subtotal, discount || 0, delivery || 0, total, paymentMethod
    ];

    const orderResult = await client.query(orderQuery, orderValues);
    const order = orderResult.rows[0];

    // Create order items and update inventory
    for (const item of items) {
      // Insert order item
      const itemQuery = `
        INSERT INTO order_items (
          order_id, product_id, product_name, quantity, unit_price, cost_price, color, size
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `;

      await client.query(itemQuery, [
        order.id, item.productId, item.productName, item.quantity,
        item.unitPrice, item.costPrice, item.color, item.size
      ]);

      // Update product stock and sales count
      await client.query(
        'UPDATE products SET stock_quantity = stock_quantity - $1, sales_count = sales_count + $1 WHERE id = $2',
        [item.quantity, item.productId]
      );

      // Add inventory log
      await client.query(
        'INSERT INTO inventory_logs (product_id, action, quantity, created_by) VALUES ($1, $2, $3, $4)',
        [item.productId, 'Sold', -item.quantity, req.user.userId]
      );
    }

    // If discount code provided, update promotion usage
    if (discountCode) {
      await client.query(
        'UPDATE promotions SET usage_count = usage_count + 1 WHERE code = $1',
        [discountCode.toUpperCase()]
      );
    }

    await client.query('COMMIT');

    // Return complete order with items
    const finalOrder = await db.query('SELECT * FROM orders WHERE id = $1', [order.id]);
    const orderItems = await db.query('SELECT * FROM order_items WHERE order_id = $1', [order.id]);

    const completeOrder = transformOrder(finalOrder.rows[0], orderItems.rows);

    // Send order confirmation email to customer
    try {
      const { sendOrderConfirmationEmail } = require('../services/emailService');
      await sendOrderConfirmationEmail(
        customerEmail,
        customerName,
        order.id,
        orderItems.rows,
        total,
        'Processing'
      );
    } catch (emailError) {
      console.error('Warning: Could not send order confirmation email:', emailError.message);
    }

    // Send notification to admin
    try {
      const { sendNewOrderNotificationToAdmin } = require('../services/emailService');

      // Get admin emails from database
      const adminResult = await db.query(
        'SELECT email FROM users WHERE role = $1 AND is_active = true',
        ['admin']
      );

      if (adminResult.rows.length > 0) {
        // Send to all active admins
        const adminPromises = adminResult.rows.map(admin =>
          sendNewOrderNotificationToAdmin(
            admin.email,
            customerName,
            customerEmail,
            customerPhone,
            address,
            paymentMethod,
            order.id,
            total,
            discount || 0,
            delivery || 0,
            orderItems.rows
          )
        );

        await Promise.all(adminPromises);
      }
    } catch (adminEmailError) {
      console.error('Warning: Could not send admin notification:', adminEmailError.message);
    }

    res.status(201).json(completeOrder);

  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}));

// PUT /api/orders/:id/status - Update order status (staff/admin only)
router.put('/:id/status', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const result = await db.query(
    'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
    [status, id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Order not found' });
  }

  // Fetch items for the order
  const itemsResult = await db.query(
    'SELECT * FROM order_items WHERE order_id = $1',
    [id]
  );

  res.json(transformOrder(result.rows[0], itemsResult.rows));
}));

// PUT /api/orders/:id/payment-status - Update payment status (staff/admin only)
router.put('/:id/payment-status', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { paymentStatus, transactionCode } = req.body;

  const result = await db.query(
    'UPDATE orders SET payment_status = $1, transaction_code = $2 WHERE id = $3 RETURNING *',
    [paymentStatus, transactionCode, id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Order not found' });
  }

  // Fetch items for the order
  const itemsResult = await db.query(
    'SELECT * FROM order_items WHERE order_id = $1',
    [id]
  );

  res.json(transformOrder(result.rows[0], itemsResult.rows));
}));

module.exports = router;
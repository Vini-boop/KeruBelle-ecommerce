const express = require('express');
const db = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');
const { authenticateToken, staffOrAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/payments - Get all payments (staff/admin only)
router.get('/', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { status, method } = req.query;

  let query = 'SELECT * FROM payments WHERE 1=1';
  const params = [];
  let paramIndex = 1;

  if (status) {
    query += ` AND status = $${paramIndex}`;
    params.push(status);
    paramIndex++;
  }

  if (method) {
    query += ` AND method = $${paramIndex}`;
    params.push(method);
    paramIndex++;
  }

  query += ' ORDER BY created_at DESC';

  const result = await db.query(query, params);
  res.json(result.rows);
}));

// GET /api/payments/:id - Get payment by ID (staff/admin only)
router.get('/:id', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await db.query('SELECT * FROM payments WHERE id = $1', [id]);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Payment not found' });
  }

  res.json(result.rows[0]);
}));

// POST /api/payments - Create new payment (staff/admin only)
router.post('/', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const {
    orderId, customerId, customerName, method, transactionCode, amount
  } = req.body;

  const query = `
    INSERT INTO payments (
      order_id, customer_id, customer_name, method, transaction_code, amount
    ) VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *
  `;

  const values = [
    orderId, customerId, customerName, method, transactionCode, amount
  ];

  const result = await db.query(query, values);

  // Update order payment status
  await db.query(
    'UPDATE orders SET payment_status = $1, transaction_code = $2 WHERE id = $3',
    ['Paid', transactionCode, orderId]
  );

  res.status(201).json(result.rows[0]);
}));

// PUT /api/payments/:id/status - Update payment status (staff/admin only)
router.put('/:id/status', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const result = await db.query(
    'UPDATE payments SET status = $1 WHERE id = $2 RETURNING *',
    [status, id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Payment not found' });
  }

  res.json(result.rows[0]);
}));

module.exports = router;
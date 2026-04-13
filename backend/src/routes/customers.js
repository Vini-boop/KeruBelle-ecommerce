const express = require('express');
const db = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');
const { authenticateToken, staffOrAdmin } = require('../middleware/auth');

const router = express.Router();

// === Static/specific routes MUST come before dynamic :id routes ===

// GET /api/customers/email/:email - Get customer by email (staff/admin only)
router.get('/email/:email', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { email } = req.params;
  const result = await db.query(
    'SELECT id, full_name as name, email, phone, role, is_active, created_at FROM users WHERE email = $1 AND role = $2',
    [email, 'customer']
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Customer not found' });
  }

  res.json(result.rows[0]);
}));

// GET /api/customers - Get all customers (staff/admin only)
router.get('/', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const result = await db.query(
    'SELECT id, full_name as name, email, phone, role, is_active, created_at FROM users WHERE role = $1 ORDER BY created_at DESC',
    ['customer']
  );
  res.json(result.rows);
}));

// === Dynamic routes ===

// GET /api/customers/:id - Get customer by ID (staff/admin only)
router.get('/:id', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await db.query(
    'SELECT id, full_name as name, email, phone, role, is_active, created_at FROM users WHERE id = $1 AND role = $2',
    [id, 'customer']
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Customer not found' });
  }

  res.json(result.rows[0]);
}));

// POST /api/customers - Create new customer (redirect to auth registration)
router.post('/', (req, res) => {
  return res.status(400).json({
    error: 'Use /api/auth/register endpoint to create new customers',
    message: 'Customer registration is handled through the authentication system'
  });
});

// PUT /api/customers/:id - Update customer (staff/admin only)
router.put('/:id', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, email, phone } = req.body;

  const query = `
    UPDATE users SET 
      full_name = $1, email = $2, phone = $3
    WHERE id = $4 AND role = $5
    RETURNING id, full_name as name, email, phone, role, is_active, created_at
  `;

  const result = await db.query(query, [name, email, phone, id, 'customer']);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Customer not found' });
  }

  res.json(result.rows[0]);
}));

// DELETE /api/customers/:id - Delete customer (staff/admin only)
router.delete('/:id', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await db.query(
    'DELETE FROM users WHERE id = $1 AND role = $2 RETURNING id, full_name as name, email',
    [id, 'customer']
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Customer not found' });
  }

  res.json({ message: 'Customer deleted successfully', customer: result.rows[0] });
}));

module.exports = router;
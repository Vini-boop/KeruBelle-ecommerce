const express = require('express');
const db = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');
const { authenticateToken, staffOrAdmin } = require('../middleware/auth');

const router = express.Router();

// === Static routes MUST come before /:id ===

// GET /api/promotions/code/:code - Get promotion by code (public - for customers to validate)
router.get('/code/:code', asyncHandler(async (req, res) => {
  const { code } = req.params;
  const result = await db.query(
    'SELECT * FROM promotions WHERE code = $1 AND active = true',
    [code.toUpperCase()]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Promotion not found or inactive' });
  }

  const promo = result.rows[0];
  const now = new Date().toISOString().split('T')[0];

  // Check if promo is within date range
  if (now < promo.start_date || now > promo.end_date) {
    return res.status(400).json({ error: 'Promotion is not active' });
  }

  // Check usage limit
  if (promo.usage_count >= promo.max_usage) {
    return res.status(400).json({ error: 'Promotion usage limit reached' });
  }

  res.json(promo);
}));

// === Dynamic routes ===

// GET /api/promotions - Get all promotions (public)
router.get('/', asyncHandler(async (req, res) => {
  const { active } = req.query;

  let query = 'SELECT * FROM promotions WHERE 1=1';

  if (active === 'true') {
    query += ' AND active = true';
  } else if (active === 'false') {
    query += ' AND active = false';
  }

  query += ' ORDER BY created_at DESC';

  const result = await db.query(query);
  res.json(result.rows);
}));

// GET /api/promotions/:id - Get promotion by ID
router.get('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await db.query('SELECT * FROM promotions WHERE id = $1', [id]);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Promotion not found' });
  }

  res.json(result.rows[0]);
}));

// POST /api/promotions - Create new promotion (staff/admin only)
router.post('/', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const {
    code, description, discountPercent, maxUsage, startDate, endDate, active
  } = req.body;

  const query = `
    INSERT INTO promotions (
      code, description, discount_percent, max_usage, start_date, end_date, active, created_by
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *
  `;

  const values = [
    code.toUpperCase(), description, discountPercent, maxUsage,
    startDate, endDate, active !== undefined ? active : true,
    req.user.userId
  ];

  const result = await db.query(query, values);
  res.status(201).json(result.rows[0]);
}));

// PUT /api/promotions/:id - Update promotion (staff/admin only)
router.put('/:id', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    code, description, discountPercent, maxUsage, startDate, endDate, active
  } = req.body;

  const query = `
    UPDATE promotions SET 
      code = $1, description = $2, discount_percent = $3, 
      max_usage = $4, start_date = $5, end_date = $6, active = $7
    WHERE id = $8 
    RETURNING *
  `;

  const values = [
    code.toUpperCase(), description, discountPercent, maxUsage,
    startDate, endDate, active, id
  ];

  const result = await db.query(query, values);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Promotion not found' });
  }

  res.json(result.rows[0]);
}));

// DELETE /api/promotions/:id - Delete promotion (staff/admin only)
router.delete('/:id', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await db.query('DELETE FROM promotions WHERE id = $1 RETURNING *', [id]);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Promotion not found' });
  }

  res.json({ message: 'Promotion deleted successfully' });
}));

// PUT /api/promotions/:id/toggle - Toggle promotion active status (staff/admin only)
router.put('/:id/toggle', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await db.query(
    'UPDATE promotions SET active = NOT active WHERE id = $1 RETURNING *',
    [id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Promotion not found' });
  }

  res.json(result.rows[0]);
}));

module.exports = router;
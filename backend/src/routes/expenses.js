const express = require('express');
const db = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');
const { authenticateToken, staffOrAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/expenses - Get all expenses (staff/admin only)
router.get('/', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { category } = req.query;

  let query = 'SELECT * FROM expenses WHERE 1=1';
  const params = [];
  let paramIndex = 1;

  if (category) {
    query += ` AND category = $${paramIndex}`;
    params.push(category);
    paramIndex++;
  }

  query += ' ORDER BY created_at DESC';

  const result = await db.query(query, params);
  res.json(result.rows);
}));

// GET /api/expenses/:id - Get expense by ID (staff/admin only)
router.get('/:id', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await db.query('SELECT * FROM expenses WHERE id = $1', [id]);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Expense not found' });
  }

  res.json(result.rows[0]);
}));

// POST /api/expenses - Create new expense (staff/admin only)
router.post('/', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { name, category, amount, date } = req.body;

  const query = `
    INSERT INTO expenses (name, category, amount, date, created_by) 
    VALUES ($1, $2, $3, $4, $5) 
    RETURNING *
  `;

  const values = [name, category, amount, date || new Date(), req.user.userId];

  const result = await db.query(query, values);
  res.status(201).json(result.rows[0]);
}));

// PUT /api/expenses/:id - Update expense (staff/admin only)
router.put('/:id', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, category, amount, date } = req.body;

  const query = `
    UPDATE expenses SET 
      name = $1, category = $2, amount = $3, date = $4
    WHERE id = $5 
    RETURNING *
  `;

  const result = await db.query(query, [name, category, amount, date, id]);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Expense not found' });
  }

  res.json(result.rows[0]);
}));

// DELETE /api/expenses/:id - Delete expense (staff/admin only)
router.delete('/:id', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await db.query('DELETE FROM expenses WHERE id = $1 RETURNING *', [id]);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Expense not found' });
  }

  res.json({ message: 'Expense deleted successfully' });
}));

module.exports = router;
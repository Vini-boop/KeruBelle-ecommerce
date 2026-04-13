const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const db = require('../config/db');

const router = express.Router();

// GET /api/addresses - Get all addresses for current user
router.get('/', authenticateToken, asyncHandler(async (req, res) => {
  const result = await db.query(
    'SELECT id, user_id, label, area, street_address as streetAddress, landmark, phone, is_default, created_at FROM addresses WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC',
    [req.user.userId]
  );

  res.json(result.rows);
}));

// GET /api/addresses/:id - Get specific address
router.get('/:id', authenticateToken, asyncHandler(async (req, res) => {
  const result = await db.query(
    'SELECT id, user_id, label, area, street_address as streetAddress, landmark, phone, is_default, created_at FROM addresses WHERE id = $1 AND user_id = $2',
    [req.params.id, req.user.userId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Address not found' });
  }

  res.json(result.rows[0]);
}));

// POST /api/addresses - Create new address
router.post('/', authenticateToken, asyncHandler(async (req, res) => {
  const { label, area, streetAddress, landmark, phone, isDefault } = req.body;

  if (!label || !area || area === 'Select Area' || !streetAddress) {
    return res.status(400).json({ error: 'Label, area and street address are required' });
  }

  // If setting as default, unset others first
  if (isDefault) {
    await db.query(
      'UPDATE addresses SET is_default = FALSE WHERE user_id = $1',
      [req.user.userId]
    );
  }

  const result = await db.query(
    'INSERT INTO addresses (user_id, label, area, street_address, landmark, phone, is_default) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, user_id, label, area, street_address as streetAddress, landmark, phone, is_default, created_at',
    [req.user.userId, label, area, streetAddress, landmark || null, phone || null, isDefault || false]
  );

  res.status(201).json(result.rows[0]);
}));

// PUT /api/addresses/:id - Update address
router.put('/:id', authenticateToken, asyncHandler(async (req, res) => {
  const { label, area, streetAddress, landmark, phone, isDefault } = req.body;

  // Verify user owns this address
  const checkResult = await db.query(
    'SELECT user_id FROM addresses WHERE id = $1',
    [req.params.id]
  );

  if (checkResult.rows.length === 0) {
    return res.status(404).json({ error: 'Address not found' });
  }

  if (checkResult.rows[0].user_id !== req.user.userId) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  // If setting as default, unset others
  if (isDefault) {
    await db.query(
      'UPDATE addresses SET is_default = FALSE WHERE user_id = $1 AND id != $2',
      [req.user.userId, req.params.id]
    );
  }

  const result = await db.query(
    'UPDATE addresses SET label = $1, area = $2, street_address = $3, landmark = $4, phone = $5, is_default = $6, updated_at = CURRENT_TIMESTAMP WHERE id = $7 RETURNING id, user_id, label, area, street_address as streetAddress, landmark, phone, is_default, created_at',
    [label || null, area || null, streetAddress || null, landmark || null, phone || null, isDefault || false, req.params.id]
  );

  res.json(result.rows[0]);
}));

// DELETE /api/addresses/:id - Delete address
router.delete('/:id', authenticateToken, asyncHandler(async (req, res) => {
  // Verify user owns this address
  const checkResult = await db.query(
    'SELECT user_id FROM addresses WHERE id = $1',
    [req.params.id]
  );

  if (checkResult.rows.length === 0) {
    return res.status(404).json({ error: 'Address not found' });
  }

  if (checkResult.rows[0].user_id !== req.user.userId) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  await db.query('DELETE FROM addresses WHERE id = $1', [req.params.id]);

  res.json({ message: 'Address deleted' });
}));

module.exports = router;

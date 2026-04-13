const express = require('express');
const router = express.Router();
const { asyncHandler } = require('../middleware/errorHandler');
const { authenticateToken } = require('../middleware/auth');
const {
  requestPasswordReset,
  resetPassword,
  needsPasswordReset
} = require('../services/forgotPasswordService');
const db = require('../config/db');

// POST /api/password/forgot - Request password reset
router.post('/forgot', asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      error: 'Email is required'
    });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      error: 'Invalid email format'
    });
  }

  try {
    const result = await requestPasswordReset(email);
    
    // Always return success message (even if email doesn't exist)
    res.json(result);
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(error.statusCode || 500).json({
      error: error.message || 'Failed to process password reset request'
    });
  }
}));

// POST /api/password/reset - Reset password with new password (requires auth)
router.post('/reset', authenticateToken, asyncHandler(async (req, res) => {
  const { newPassword } = req.body;

  if (!newPassword) {
    return res.status(400).json({
      error: 'New password is required'
    });
  }

  try {
    // Get user ID from authenticated request
    const userId = req.user.userId;
    
    // Get current password hash from database
    const userResult = await db.query(
      'SELECT password_hash FROM users WHERE id = $1',
      [userId]
    );
    
    if (userResult.rows.length === 0) {
      return res.status(404).json({
        error: 'User not found'
      });
    }
    
    const currentPasswordHash = userResult.rows[0].password_hash;
    
    const result = await resetPassword(userId, newPassword, currentPasswordHash);
    
    res.json(result);
  } catch (error) {
    console.error('Reset password error:', error);
    
    if (error.code === 'RESET_TOKEN_EXPIRED') {
      return res.status(400).json({
        error: error.message,
        code: 'TOKEN_EXPIRED'
      });
    }
    
    res.status(error.statusCode || 400).json({
      error: error.message
    });
  }
}));

// GET /api/password/check-reset - Check if user needs to reset password
router.get('/check-reset', authenticateToken, asyncHandler(async (req, res) => {
  const userId = req.user.userId;
  
  const needsReset = await needsPasswordReset(userId);
  
  res.json({
    needsPasswordReset: needsReset
  });
}));

module.exports = router;

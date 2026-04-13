const express = require('express');
const rateLimit = require('express-rate-limit');
const { asyncHandler } = require('../middleware/errorHandler');
const { 
  requestPasswordReset, 
  verifyResetToken,
  resetPassword,
  needsPasswordReset
} = require('../services/forgotPasswordService');
const { authenticateToken } = require('../middleware/auth');
const db = require('../config/db');

// Rate limiting for password reset requests (5 per hour)
const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: {
    error: 'Too many password reset attempts. Please try again in an hour.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const router = express.Router();

/**
 * POST /api/auth/forgot-password
 * Request password reset - sends temporary password to email
 */
router.post('/forgot-password', passwordResetLimiter, asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      error: 'Email address is required'
    });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      error: 'Invalid email format'
    });
  }

  const result = await requestPasswordReset(email.toLowerCase().trim());

  // Security: Always return generic message
  res.json(result);
}));

/**
 * POST /api/auth/verify-reset-token
 * Verify if reset token is valid (for frontend to check if user needs forced reset)
 */
router.post('/verify-reset-token', asyncHandler(async (req, res) => {
  const { email, resetToken } = req.body;

  if (!email || !resetToken) {
    return res.status(400).json({
      error: 'Email and reset token are required'
    });
  }

  const user = await verifyResetToken(email, resetToken);

  if (!user) {
    return res.status(400).json({
      error: 'Invalid or expired reset token',
      valid: false
    });
  }

  res.json({
    message: 'Reset token is valid',
    valid: true,
    requiresReset: !!user.reset_expires && new Date(user.reset_expires) > new Date()
  });
}));

/**
 * POST /api/auth/reset-password
 * Reset password with new password (after logging in with temp password)
 */
router.post('/reset-password', authenticateToken, asyncHandler(async (req, res) => {
  const { newPassword } = req.body;

  if (!newPassword) {
    return res.status(400).json({
      error: 'New password is required'
    });
  }

  // Get current password hash from database
  const result = await db.query(
    'SELECT password_hash FROM users WHERE id = $1',
    [req.user.userId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      error: 'User not found'
    });
  }

  const currentPasswordHash = result.rows[0].password_hash;

  // Reset password
  const resetResult = await resetPassword(req.user.userId, newPassword, currentPasswordHash);

  res.json(resetResult);
}));

/**
 * GET /api/auth/check-reset-status
 * Check if user needs to reset password (called after login)
 */
router.get('/check-reset-status', authenticateToken, asyncHandler(async (req, res) => {
  const needsReset = await needsPasswordReset(req.user.userId);

  res.json({
    requiresPasswordReset: needsReset
  });
}));

module.exports = router;

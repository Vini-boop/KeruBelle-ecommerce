const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  registerUser,
  loginUser,
  getUserById,
  getAllUsers,
  updateUser,
  deleteUser,
  changePassword,
  verifyEmailToken,
  resendVerificationEmail,
  getVerificationTokenByEmail  // Import the new function
} = require('../services/authService');
const { authenticateToken, adminOnly, staffOrAdmin } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const db = require('../config/db');

// Rate limiting for resend verification
const resendVerificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  message: {
    error: 'Too many verification requests, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const router = express.Router();

// POST /api/auth/register - Register new user (public registration is customer-only)
router.post('/register', asyncHandler(async (req, res) => {
  const { fullName, email, phone, password, role } = req.body;

  // Validate required fields
  if (!fullName || !email || !password) {
    return res.status(400).json({
      error: 'Full name, email, and password are required'
    });
  }

  // Public registration is restricted to customer role only
  // Admin/staff accounts must be created by an existing admin
  const safeRole = (role === 'admin' || role === 'staff') ? 'customer' : (role || 'customer');

  const result = await registerUser({ fullName, email, phone, password, role: safeRole });

  res.status(201).json({
    message: result.message,
    user: result.user,
    token: result.token,
    requiresEmailVerification: result.user.role !== 'admin' // Admins don't require email verification
  });
}));

// POST /api/auth/verify-email - Verify email with token
router.post('/verify-email', asyncHandler(async (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({
      error: 'Verification token is required'
    });
  }

  try {
    const result = await verifyEmailToken(token);
    res.json({
      message: result.message,
      success: true,
      user: result.user
    });
  } catch (err) {
    const statusCode = err.statusCode || 400;
    res.status(statusCode).json({
      error: err.message,
      code: err.code
    });
  }
}));

// POST /api/auth/verify-otp - Verify email with 6-digit OTP code
router.post('/verify-otp', asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({
      error: 'Email and OTP code are required'
    });
  }

  try {
    // Find user by email
    const result = await db.query(
      `SELECT id, full_name, email, email_verification_token as otp_code, email_verification_token_expires as otp_expires, email_verified
       FROM users 
       WHERE email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const user = result.rows[0];

    // Check if already verified
    if (user.email_verified) {
      return res.json({
        message: 'Email already verified. You can log in.',
        success: true,
        user: { id: user.id, email: user.email, fullName: user.full_name }
      });
    }

    // Check if OTP matches (stored in email_verification_token field)
    if (user.otp_code !== otp) {
      const error = new Error('Invalid OTP code. Please try again.');
      error.statusCode = 400;
      error.code = 'INVALID_OTP';
      throw error;
    }

    // Check if OTP has expired (15 minutes)
    if (new Date(user.otp_expires) < new Date()) {
      const error = new Error('OTP code has expired. Please request a new one.');
      error.statusCode = 400;
      error.code = 'OTP_EXPIRED';
      throw error;
    }

    // Mark email as verified
    await db.query(
      `UPDATE users 
       SET email_verified = true, email_verification_token = NULL, email_verification_token_expires = NULL, updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [user.id]
    );

    // Send welcome email
    const { sendWelcomeEmail } = require('../services/emailService');
    try {
      await sendWelcomeEmail(user.email, user.full_name);
    } catch (emailError) {
      console.error('Warning: Could not send welcome email:', emailError.message);
    }

    res.json({
      message: '✅ Email verified successfully! You can now log in.',
      success: true,
      user: { id: user.id, email: user.email, fullName: user.full_name }
    });
  } catch (err) {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
      error: err.message,
      code: err.code
    });
  }
}));

// POST /api/auth/resend-verification - Resend verification email
router.post('/resend-verification', resendVerificationLimiter, asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      error: 'Email is required'
    });
  }

  try {
    const result = await resendVerificationEmail(email);
    res.json(result);
  } catch (err) {
    const statusCode = err.statusCode || 400;
    res.status(statusCode).json({
      error: err.message
    });
  }
}));

// GET /api/auth/verification-token - Get verification token by email (for manual verification)
router.get('/verification-token', asyncHandler(async (req, res) => {
  const { email } = req.query;

  if (!email) {
    return res.status(400).json({
      error: 'Email is required'
    });
  }

  try {
    const token = await getVerificationTokenByEmail(email);
    res.json({
      success: true,
      token: token,
      message: 'Verification token retrieved successfully'
    });
  } catch (err) {
    const statusCode = err.statusCode || 400;
    res.status(statusCode).json({
      error: err.message
    });
  }
}));

// POST /api/auth/login - Login user
router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validate required fields
  if (!email || !password) {
    return res.status(400).json({
      error: 'Email and password are required',
      message: 'Email and password are required'
    });
  }

  try {
    const result = await loginUser(email, password);

    // Check if user logged in with temporary password (needs password reset)
    const { needsPasswordReset } = require('../services/forgotPasswordService');
    const requiresPasswordReset = await needsPasswordReset(result.user.id);

    // Set HttpOnly cookie for better security
    res.cookie('token', result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      sameSite: 'strict'
    });

    res.json({
      message: 'Login successful',
      user: result.user,
      token: result.token,
      requiresPasswordReset: requiresPasswordReset
    });
  } catch (err) {
    // Handle authentication errors
    const statusCode = err.statusCode || 500;
    const errorMessage = err.message || 'Login failed';

    res.status(statusCode).json({
      error: errorMessage,
      message: errorMessage
    });
  }
}));

// POST /api/auth/logout - Logout user
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
});

// GET /api/auth/me - Get current user profile
router.get('/me', authenticateToken, asyncHandler(async (req, res) => {
  const user = await getUserById(req.user.userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json(user);
}));

// PUT /api/auth/me - Update current user profile
router.put('/me', authenticateToken, asyncHandler(async (req, res) => {
  const { fullName, phone } = req.body;

  const result = await updateUser(req.user.userId, {
    fullName,
    phone,
    role: req.user.role, // Prevent role change
    isActive: true
  });

  res.json({
    message: 'Profile updated successfully',
    user: result
  });
}));

// PUT /api/auth/change-password - Change password
router.put('/change-password', authenticateToken, asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      error: 'Current password and new password are required'
    });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({
      error: 'Password must be at least 6 characters long'
    });
  }

  const result = await changePassword(req.user.userId, currentPassword, newPassword);

  res.json(result);
}));

// Admin routes
// GET /api/auth/users - Get all users (admin only)
router.get('/users', authenticateToken, adminOnly, asyncHandler(async (req, res) => {
  const users = await getAllUsers();
  res.json(users);
}));

// GET /api/auth/users/:id - Get user by ID (admin only)
router.get('/users/:id', authenticateToken, adminOnly, asyncHandler(async (req, res) => {
  const user = await getUserById(req.params.id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json(user);
}));

// PUT /api/auth/users/:id - Update user (admin only)
router.put('/users/:id', authenticateToken, adminOnly, asyncHandler(async (req, res) => {
  const { fullName, phone, role, isActive } = req.body;

  const result = await updateUser(req.params.id, { fullName, phone, role, isActive });

  res.json({
    message: 'User updated successfully',
    user: result
  });
}));

// POST /api/auth/admin-register - Admin only registration (allows creating admin/staff accounts)
router.post('/admin-register', authenticateToken, adminOnly, asyncHandler(async (req, res) => {
  const { fullName, email, phone, password, role = 'customer' } = req.body;

  // Validate required fields
  if (!fullName || !email || !password) {
    return res.status(400).json({
      error: 'Full name, email, and password are required'
    });
  }

  // Validate role
  if (!['admin', 'staff', 'customer'].includes(role)) {
    return res.status(400).json({
      error: 'Invalid role. Must be admin, staff, or customer.'
    });
  }

  const result = await registerUser({ fullName, email, phone, password, role });

  res.status(201).json({
    message: result.message,
    user: result.user,
    token: result.token,
    requiresEmailVerification: result.user.role !== 'admin' // Admins don't require email verification
  });
}));

// DELETE /api/auth/users/:id - Delete user (admin only)
router.delete('/users/:id', authenticateToken, adminOnly, asyncHandler(async (req, res) => {
  const result = await deleteUser(req.params.id);

  res.json({
    message: 'User deleted successfully',
    user: result
  });
}));

module.exports = router;
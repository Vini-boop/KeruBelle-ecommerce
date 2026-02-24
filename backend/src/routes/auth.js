const express = require('express');
const {
  registerUser,
  loginUser,
  getUserById,
  getAllUsers,
  updateUser,
  deleteUser,
  changePassword
} = require('../services/authService');
const { authenticateToken, adminOnly, staffOrAdmin } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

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
    message: 'User registered successfully',
    user: result.user,
    token: result.token
  });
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
      token: result.token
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

// DELETE /api/auth/users/:id - Delete user (admin only)
router.delete('/users/:id', authenticateToken, adminOnly, asyncHandler(async (req, res) => {
  const result = await deleteUser(req.params.id);

  res.json({
    message: 'User deleted successfully',
    user: result
  });
}));

module.exports = router;
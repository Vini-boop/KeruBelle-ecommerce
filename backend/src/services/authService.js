const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// JWT Secret from environment variables
const JWT_SECRET = process.env.JWT_SECRET || 'kerubelle_handbag_secret_key_2026';

// Hash password
async function hashPassword(password) {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
}

// Compare password
async function comparePassword(password, hash) {
  return await bcrypt.compare(password, hash);
}

// Generate JWT token
function generateToken(user) {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// Verify JWT token
function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

// Register new user
async function registerUser(userData) {
  const { fullName, email, phone, password, role = 'customer' } = userData;

  // Check if user already exists
  const existingUser = await db.query(
    'SELECT id FROM users WHERE email = $1',
    [email]
  );

  if (existingUser.rows.length > 0) {
    throw new Error('User with this email already exists');
  }

  // Hash password
  const passwordHash = await hashPassword(password);

  // Insert new user
  const result = await db.query(
    `INSERT INTO users (full_name, email, phone, password_hash, role) 
     VALUES ($1, $2, $3, $4, $5) 
     RETURNING id, full_name, email, role, created_at`,
    [fullName, email, phone, passwordHash, role]
  );

  const user = result.rows[0];
  const token = generateToken(user);

  return { user, token };
}

// Login user
async function loginUser(email, password) {
  // Find user by email
  const result = await db.query(
    `SELECT id, full_name, email, phone, password_hash, role, is_active 
     FROM users 
     WHERE email = $1`,
    [email]
  );

  if (result.rows.length === 0) {
    const error = new Error('Email not found');
    error.statusCode = 401;
    throw error;
  }

  const user = result.rows[0];

  // Check if user is active
  if (!user.is_active) {
    const error = new Error('Account is deactivated');
    error.statusCode = 403;
    throw error;
  }

  // Verify password
  const isValidPassword = await comparePassword(password, user.password_hash);
  if (!isValidPassword) {
    const error = new Error('Incorrect password');
    error.statusCode = 401;
    throw error;
  }

  // Generate token
  const token = generateToken(user);

  // Return user data without password hash
  const { password_hash, ...userWithoutPassword } = user;

  return { user: userWithoutPassword, token };
}

// Get user by ID
async function getUserById(userId) {
  const result = await db.query(
    `SELECT id, full_name, email, phone, role, is_active, created_at 
     FROM users 
     WHERE id = $1`,
    [userId]
  );

  return result.rows[0] || null;
}

// Get all users (admin only)
async function getAllUsers() {
  const result = await db.query(
    `SELECT id, full_name, email, phone, role, is_active, created_at 
     FROM users 
     ORDER BY created_at DESC`
  );

  return result.rows;
}

// Update user
async function updateUser(userId, updates) {
  const { fullName, phone, role, isActive } = updates;

  const result = await db.query(
    `UPDATE users 
     SET full_name = $1, phone = $2, role = $3, is_active = $4, updated_at = CURRENT_TIMESTAMP
     WHERE id = $5 
     RETURNING id, full_name, email, phone, role, is_active, updated_at`,
    [fullName, phone, role, isActive, userId]
  );

  if (result.rows.length === 0) {
    throw new Error('User not found');
  }

  return result.rows[0];
}

// Delete user
async function deleteUser(userId) {
  const result = await db.query(
    'DELETE FROM users WHERE id = $1 RETURNING id, full_name, email',
    [userId]
  );

  if (result.rows.length === 0) {
    throw new Error('User not found');
  }

  return result.rows[0];
}

// Change password
async function changePassword(userId, currentPassword, newPassword) {
  // Get current password hash
  const userResult = await db.query(
    'SELECT password_hash FROM users WHERE id = $1',
    [userId]
  );

  if (userResult.rows.length === 0) {
    throw new Error('User not found');
  }

  const currentHash = userResult.rows[0].password_hash;

  // Verify current password
  const isValidCurrentPassword = await comparePassword(currentPassword, currentHash);
  if (!isValidCurrentPassword) {
    throw new Error('Current password is incorrect');
  }

  // Hash new password
  const newHash = await hashPassword(newPassword);

  // Update password
  await db.query(
    'UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
    [newHash, userId]
  );

  return { message: 'Password updated successfully' };
}

module.exports = {
  hashPassword,
  comparePassword,
  generateToken,
  verifyToken,
  registerUser,
  loginUser,
  getUserById,
  getAllUsers,
  updateUser,
  deleteUser,
  changePassword
};
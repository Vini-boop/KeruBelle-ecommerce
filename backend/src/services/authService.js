const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const db = require('../config/db');
const { sendVerificationEmail, sendWelcomeEmail } = require('./emailService');
const { needsPasswordReset, clearResetFields } = require('./forgotPasswordService');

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

// Generate email verification token
function generateVerificationToken() {
  return crypto.randomBytes(32).toString('hex');
}

// Generate 6-digit OTP code
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Get verification token by email
async function getVerificationTokenByEmail(email) {
  const result = await db.query(
    `SELECT email_verification_token 
     FROM users 
     WHERE email = $1 AND email_verified = false`,
    [email]
  );

  if (result.rows.length === 0) {
    const error = new Error('User not found or already verified');
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0].email_verification_token;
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
    const error = new Error('User with this email already exists');
    error.statusCode = 409;
    throw error;
  }

  // Hash password
  const passwordHash = await hashPassword(password);

  let verificationToken = null;
  let tokenExpiresAt = null;
  let otp = null;
  let otpExpiresAt = null;
  let emailVerified = false;

  // Admin accounts are auto-verified, other roles require email verification
  if (role === 'admin') {
    emailVerified = true;
  } else {
    // Generate 6-digit OTP code for non-admin users (valid for 15 minutes)
    otp = generateOTP();
    otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    
    // Also generate traditional token as backup (valid for 24 hours)
    verificationToken = generateVerificationToken();
    tokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  }

  // Insert new user - store both OTP and token
  const result = await db.query(
    `INSERT INTO users (full_name, email, phone, password_hash, role, email_verified, email_verification_token, email_verification_token_expires) 
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
     RETURNING id, full_name, email, phone, role, email_verified, created_at`,
    [fullName, email, phone, passwordHash, role, emailVerified, otp, otpExpiresAt]
  );

  const user = result.rows[0];

  // Send verification email with OTP only for non-admin users
  if (role !== 'admin') {
    try {
      console.log(`📧 Sending verification email to: ${email}`);
      console.log(`🔐 Generated OTP for ${email}: ${otp}`);
      
      // Send email with 6-digit OTP code
      await sendVerificationEmail(email, verificationToken, fullName, otp);
      
      console.log(`✅ Verification email sent successfully to: ${email}`);
    } catch (emailError) {
      console.error(`❌ Failed to send verification email to ${email}:`, emailError.message);
      // Don't throw error - user is created but couldn't receive email
    }
  }

  // Generate JWT token
  const token = generateToken(user);

  // Prepare response message based on verification status
  let message;
  if (role === 'admin') {
    message = 'Admin registration successful. Your account is verified and ready to use.';
  } else {
    message = 'Registration successful. Please check your email for the 6-digit verification code.';
  }

  return { 
    user, 
    token,
    message,
    otp: role !== 'admin' ? otp : undefined // Return OTP in development for testing
  };
}

// Login user
async function loginUser(email, password) {
  // Find user by email
  const result = await db.query(
    `SELECT id, full_name, email, phone, password_hash, role, is_active, email_verified 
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

  // Admin users can log in without email verification, other roles require verification
  if (!user.email_verified && user.role !== 'admin') {
    const error = new Error('Email not verified. Please check your email to verify your account.');
    error.statusCode = 403;
    error.code = 'EMAIL_NOT_VERIFIED';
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

  // Check if user needs password reset (has active reset_token)
  const requiresPasswordReset = await needsPasswordReset(user.id);
  
  // If no password reset needed, clear any old reset fields
  if (!requiresPasswordReset) {
    await clearResetFields(user.id);
  }

  // Return user data without password hash
  const { password_hash, ...userWithoutPassword } = user;

  return { 
    user: userWithoutPassword, 
    token,
    requiresPasswordReset
  };
}

// Get user by ID
async function getUserById(userId) {
  const result = await db.query(
    `SELECT id, full_name, email, phone, role, is_active, email_verified, created_at 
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

// Verify email with token
async function verifyEmailToken(token) {
  // Find user with this verification token
  const result = await db.query(
    `SELECT id, full_name, email, email_verification_token_expires 
     FROM users 
     WHERE email_verification_token = $1`,
    [token]
  );

  if (result.rows.length === 0) {
    const error = new Error('Invalid verification token');
    error.statusCode = 400;
    throw error;
  }

  const user = result.rows[0];

  // Check if token has expired
  if (new Date(user.email_verification_token_expires) < new Date()) {
    const error = new Error('Verification token has expired. Please request a new one.');
    error.statusCode = 400;
    error.code = 'TOKEN_EXPIRED';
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
  try {
    await sendWelcomeEmail(user.email, user.full_name);
  } catch (emailError) {
    console.error('Warning: Could not send welcome email:', emailError.message);
  }

  return {
    message: 'Email verified successfully! You can now log in to your account.',
    user: { id: user.id, email: user.email, fullName: user.full_name }
  };
}

// Resend verification email
async function resendVerificationEmail(email) {
  // Find user by email
  const result = await db.query(
    `SELECT id, full_name, email_verified, email_verification_token, email_verification_token_expires 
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

  // Check if email is already verified
  if (user.email_verified) {
    return {
      message: 'Your email is already verified. You can log in to your account.'
    };
  }

  // Generate new OTP if old one expired or doesn't exist
  const currentTime = new Date();
  const tokenExpired = !user.email_verification_token || 
                       new Date(user.email_verification_token_expires) < currentTime;

  let verificationToken = user.email_verification_token;
  let otp = null;
  
  if (tokenExpired) {
    // Generate new 6-digit OTP code (valid for 15 minutes)
    otp = generateOTP();
    const otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    // Update OTP in database
    await db.query(
      `UPDATE users 
       SET email_verification_token = $1, email_verification_token_expires = $2, updated_at = CURRENT_TIMESTAMP
       WHERE email = $3`,
      [otp, otpExpiresAt, email]
    );
  } else {
    // Use existing OTP
    otp = user.email_verification_token;
  }

  // Send verification email with OTP
  try {
    await sendVerificationEmail(email, verificationToken || '', user.full_name, otp);
  } catch (emailError) {
    console.error('Error sending verification email:', emailError.message);
    throw new Error('Failed to send verification email. Please try again.');
  }

  return {
    message: 'Verification email with 6-digit code sent. Please check your inbox.',
    success: true,
    otp: process.env.NODE_ENV === 'development' ? otp : undefined // Show OTP in development for testing
  };
}

module.exports = {
  hashPassword,
  comparePassword,
  generateToken,
  verifyToken,
  generateVerificationToken,
  generateOTP,
  getVerificationTokenByEmail, // Export the new function
  registerUser,
  loginUser,
  getUserById,
  getAllUsers,
  updateUser,
  deleteUser,
  changePassword,
  verifyEmailToken,
  resendVerificationEmail
};
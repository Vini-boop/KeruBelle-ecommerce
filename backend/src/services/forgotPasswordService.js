const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const db = require('../config/db');
const { sendPasswordResetEmail } = require('./emailService');

// Generate secure temporary password (8-10 characters with letters and numbers)
function generateTempPassword() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let password = '';
  // Ensure at least one uppercase, one lowercase, and one number
  password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)];
  password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)];
  password += '0123456789'[Math.floor(Math.random() * 10)];
  
  // Fill remaining 5-7 characters randomly
  for (let i = 0; i < 5 + Math.floor(Math.random() * 3); i++) {
    password += chars[Math.floor(Math.random() * chars.length)];
  }
  
  // Shuffle the password
  return password.split('').sort(() => Math.random() - 0.5).join('');
}

// Hash password
async function hashPassword(password) {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
}

// Compare password
async function comparePassword(password, hash) {
  return await bcrypt.compare(password, hash);
}

// Validate password strength
function validatePasswordStrength(password) {
  const errors = [];
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

// Request password reset
async function requestPasswordReset(email) {
  // Find user by email
  const result = await db.query(
    'SELECT id, full_name, email, role FROM users WHERE email = $1',
    [email]
  );
  
  // Always return generic message to prevent email enumeration
  if (result.rows.length === 0) {
    console.log(`📧 Password reset requested for non-existent email: ${email}`);
    return {
      message: 'If the email exists, a temporary password has been sent.',
      success: true
    };
  }
  
  const user = result.rows[0];
  
  // Check reset attempts (max 5 per hour)
  if (user.reset_attempts >= 5) {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const lastAttemptTime = new Date(); // You would need to track this separately
    
    // For simplicity, we'll just check the count
    // In production, you'd want to track the timestamp of first attempt
    console.log(`⚠️ Too many reset attempts for: ${email}`);
    return {
      message: 'If the email exists, a temporary password has been sent.',
      success: true
    };
  }
  
  // Generate temporary password
  const tempPassword = generateTempPassword();
  
  // Hash the temporary password
  const hashedTempPassword = await hashPassword(tempPassword);
  
  // Set expiration time (15 minutes from now)
  const resetExpires = new Date(Date.now() + 15 * 60 * 1000);
  
  // Update user with hashed temp password and expiration
  await db.query(
    `UPDATE users 
     SET password_hash = $1, reset_token = $2, reset_expires = $3, reset_attempts = reset_attempts + 1, updated_at = CURRENT_TIMESTAMP
     WHERE id = $4`,
    [hashedTempPassword, hashedTempPassword, resetExpires, user.id]
  );
  
  console.log(`🔐 Temporary password generated for: ${email}`);
  console.log(`⏰ Expires at: ${resetExpires.toLocaleString()}`);
  
  // Send email with temporary password
  try {
    await sendPasswordResetEmail(user.email, user.full_name, tempPassword, resetExpires);
    console.log(`✅ Password reset email sent to: ${email}`);
  } catch (emailError) {
    console.error(`❌ Failed to send reset email to ${email}:`, emailError.message);
    // Don't reveal the error to the client
  }
  
  return {
    message: 'If the email exists, a temporary password has been sent.',
    success: true,
    // Only in development mode for testing
    tempPassword: process.env.NODE_ENV === 'development' ? tempPassword : undefined
  };
}

// Reset password with new password
async function resetPassword(userId, newPassword, currentPasswordHash) {
  // Validate new password strength
  const validation = validatePasswordStrength(newPassword);
  if (!validation.isValid) {
    const error = new Error(validation.errors.join(', '));
    error.statusCode = 400;
    throw error;
  }
  
  // Get user's current password hash and history
  const result = await db.query(
    'SELECT password_hash, password_history, reset_expires FROM users WHERE id = $1',
    [userId]
  );
  
  if (result.rows.length === 0) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  
  const user = result.rows[0];
  
  // Check if reset token is still valid
  if (user.reset_expires && new Date(user.reset_expires) < new Date()) {
    const error = new Error('Password reset token has expired. Please request a new one.');
    error.statusCode = 400;
    error.code = 'RESET_TOKEN_EXPIRED';
    throw error;
  }
  
  // Check if new password matches current password
  const isSameAsCurrent = await comparePassword(newPassword, user.password_hash);
  if (isSameAsCurrent) {
    const error = new Error('You cannot reuse your current password');
    error.statusCode = 400;
    throw error;
  }
  
  // Check if new password matches any in password history
  if (user.password_history && user.password_history.length > 0) {
    for (const oldHash of user.password_history) {
      const isSameAsOld = await comparePassword(newPassword, oldHash);
      if (isSameAsOld) {
        const error = new Error('You cannot reuse a previous password');
        error.statusCode = 400;
        throw error;
      }
    }
  }
  
  // Hash the new password
  const newHash = await hashPassword(newPassword);
  
  // Prepare password history - keep only last 3 passwords
  let newPasswordHistory = user.password_history || [];
  newPasswordHistory.push(user.password_hash); // Add current to history
  
  // Keep only last 3
  if (newPasswordHistory.length > 3) {
    newPasswordHistory = newPasswordHistory.slice(-3);
  }
  
  // Update user with new password and clear reset fields
  await db.query(
    `UPDATE users 
     SET password_hash = $1, password_history = $2, reset_token = NULL, reset_expires = NULL, reset_attempts = 0, updated_at = CURRENT_TIMESTAMP
     WHERE id = $3`,
    [newHash, newPasswordHistory, userId]
  );
  
  console.log(`✅ Password successfully reset for user ID: ${userId}`);
  
  return { message: 'Password reset successfully' };
}

// Check if user needs forced password reset
async function needsPasswordReset(userId) {
  const result = await db.query(
    'SELECT reset_expires FROM users WHERE id = $1',
    [userId]
  );
  
  if (result.rows.length === 0) {
    return false;
  }
  
  const user = result.rows[0];
  
  // If reset_expires is set and not expired, force reset
  return user.reset_expires !== null && new Date(user.reset_expires) > new Date();
}

// Clear reset fields after successful login (if no reset needed)
async function clearResetFields(userId) {
  await db.query(
    'UPDATE users SET reset_token = NULL, reset_expires = NULL, reset_attempts = 0 WHERE id = $1',
    [userId]
  );
}

// Verify reset token (email and token match)
async function verifyResetToken(email, resetToken) {
  const result = await db.query(
    'SELECT id, full_name, email, reset_expires FROM users WHERE email = $1 AND reset_token = $2',
    [email.toLowerCase().trim(), resetToken]
  );
  
  if (result.rows.length === 0) {
    return null;
  }
  
  const user = result.rows[0];
  
  // Check if token has expired
  if (user.reset_expires && new Date(user.reset_expires) < new Date()) {
    return null;
  }
  
  return user;
}

module.exports = {
  generateTempPassword,
  hashPassword,
  comparePassword,
  validatePasswordStrength,
  requestPasswordReset,
  resetPassword,
  needsPasswordReset,
  clearResetFields,
  verifyResetToken
};

const { verifyToken } = require('../services/authService');
const db = require('../config/db');

// Authentication middleware
async function authenticateToken(req, res, next) {
  // Get token from header
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
  
  if (!token) {
    return res.status(401).json({ 
      error: 'Access token required' 
    });
  }
  
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(403).json({ 
      error: 'Invalid or expired token' 
    });
  }

  // Check if user's email is verified (except for admin users who bypass verification)
  try {
    const userResult = await db.query(
      'SELECT email_verified, role FROM users WHERE id = $1', 
      [decoded.userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ 
        error: 'User not found' 
      });
    }

    const user = userResult.rows[0];

    // Only check email verification for non-admin users
    if (user.role !== 'admin' && !user.email_verified) {
      return res.status(403).json({ 
        error: 'Email not verified. Please verify your email first.'
      });
    }

    req.user = decoded;
    next();
  } catch (dbError) {
    console.error('Database error in auth middleware:', dbError);
    return res.status(500).json({ 
      error: 'Internal server error' 
    });
  }
}

// Role-based authorization middleware
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentication required' 
      });
    }
    
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'Insufficient permissions' 
      });
    }
    
    next();
  };
}

// Admin only middleware
function adminOnly(req, res, next) {
  return authorizeRoles('admin')(req, res, next);
}

// Staff or Admin middleware
function staffOrAdmin(req, res, next) {
  return authorizeRoles('admin', 'staff')(req, res, next);
}

// Customer only middleware
function customerOnly(req, res, next) {
  return authorizeRoles('customer')(req, res, next);
}

module.exports = {
  authenticateToken,
  authorizeRoles,
  adminOnly,
  staffOrAdmin,
  customerOnly
};
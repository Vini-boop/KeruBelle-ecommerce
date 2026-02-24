const { verifyToken } = require('../services/authService');

// Authentication middleware
function authenticateToken(req, res, next) {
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
  
  req.user = decoded;
  next();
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
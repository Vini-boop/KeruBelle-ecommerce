const db = require('../config/db');

/**
 * Cleanup function to delete unverified accounts older than 24 hours
 */
async function cleanupUnverifiedAccounts() {
  try {
    console.log('Starting unverified accounts cleanup...');
    
    const result = await db.query(`
      DELETE FROM users 
      WHERE email_verified = false 
      AND email_verification_token IS NOT NULL 
      AND created_at < NOW() - INTERVAL '24 hours'
    `);
    
    console.log(`Cleaned up ${result.rowCount} unverified accounts`);
    
    return result.rowCount;
  } catch (error) {
    console.error('Error cleaning up unverified accounts:', error);
    throw error;
  }
}

module.exports = { cleanupUnverifiedAccounts };
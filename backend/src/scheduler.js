const cron = require('node-cron');
const { cleanupUnverifiedAccounts } = require('./utils/cleanupUnverifiedAccounts');

// Schedule cleanup of unverified accounts every 6 hours
cron.schedule('0 */6 * * *', async () => {
  console.log('Running scheduled cleanup of unverified accounts...');
  try {
    await cleanupUnverifiedAccounts();
  } catch (error) {
    console.error('Scheduled cleanup failed:', error);
  }
});

console.log('Scheduler started - will clean up unverified accounts every 6 hours');

module.exports = { cron };
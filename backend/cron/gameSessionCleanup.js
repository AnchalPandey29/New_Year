const cron = require('node-cron');
const { cleanupOldSessions } = require('../services/gameSession');

cron.schedule('0 3 * * *', async () => {
  await cleanupOldSessions();
});

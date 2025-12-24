const cron = require('node-cron');
const { checkDreamTargets, sendDreamReminders } =
  require('../services/dreamTracker');

cron.schedule('0 9 * * *', async () => {
  await checkDreamTargets();
  await sendDreamReminders();
});

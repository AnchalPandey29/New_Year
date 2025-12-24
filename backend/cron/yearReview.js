const cron = require('node-cron');
const { generateYearReview } = require('../services/yearReview');


cron.schedule('0 2 1 1 *', async () => {
  const lastYear = new Date().getFullYear() - 1;
  await generateYearReview(lastYear);
});

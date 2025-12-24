const cron = require('node-cron');
const { runDailyAutomation } = require('../services/dailyAutomation');

cron.schedule('0 0 * * *', runDailyAutomation);

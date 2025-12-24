const cron = require('node-cron');
const { runFullSync } = require('../services/dataSync');

cron.schedule('0 4 * * 0', runFullSync);

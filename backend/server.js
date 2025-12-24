const mongoose = require('mongoose');
const app = require('./app');
const connectDB = require('./config/db');

connectDB().then(() => {    


    // 🔥 START CRONS
    require('./cron/dailyAutomation');
    require('./cron/dataSync');
    require('./cron/dreamTracker');
require('./cron/gameSessionCleanup');
require('./cron/yearReview');


    app.listen(3000, () => console.log('Server running'));
  });

require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 3000;

connectDB().then(() => {    


    // 🔥 START CRONS
    require('./cron/dailyAutomation');
    require('./cron/dataSync');
    require('./cron/dreamTracker');
require('./cron/gameSessionCleanup');
require('./cron/yearReview');


    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  });

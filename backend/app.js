const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/analytics', require('./routes/analyticsRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));
app.use('/api/automation', require('./routes/dailyAutomationRoutes'));
app.use('/api/data-sync', require('./routes/dataSyncRoutes'));
app.use('/api/dreams', require('./routes/dreamTrackerRoutes'));
app.use('/api/game-sessions', require('./routes/gameSessionRoutes'));
app.use('/api/year-review', require('./routes/yearReviewRoutes'));



module.exports = app;

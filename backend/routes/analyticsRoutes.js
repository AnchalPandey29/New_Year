const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');

router.post('/connection_score', analyticsController.connectionScore);
router.post('/activity_summary', analyticsController.activitySummary);
router.post('/relationship_health', analyticsController.relationshipHealth);
router.post('/trends', analyticsController.trends);
router.post('/recommendations', analyticsController.recommendations);

module.exports = router;

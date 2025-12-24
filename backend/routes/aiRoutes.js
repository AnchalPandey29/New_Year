const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');

router.post('/generate_surprise', aiController.generateSurprise);
router.post('/suggest_memory_prompt', aiController.suggestMemoryPrompt);
router.post('/create_treasure_trail', aiController.createTreasureTrail);
router.post('/generate_reflection', aiController.generateReflection);
router.post('/relationship_insights', aiController.relationshipInsights);

module.exports = router;

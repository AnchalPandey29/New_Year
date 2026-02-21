const router = require('express').Router();
const controller = require('../controllers/yearReviewController');

router.post('/generate', controller.generate);

module.exports = router;

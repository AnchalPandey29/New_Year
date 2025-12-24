const router = require('express').Router();
const controller = require('../controllers/yearReview.controller');

router.post('/generate', controller.generate);

module.exports = router;

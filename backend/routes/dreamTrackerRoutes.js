const router = require('express').Router();
const controller = require('../controllers/dreamTracker.controller');

router.post('/', controller.handle);

module.exports = router;

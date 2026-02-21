const router = require('express').Router();
const controller = require('../controllers/dreamTrackerController');

router.post('/', controller.handle);

module.exports = router;

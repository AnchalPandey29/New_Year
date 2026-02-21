const router = require('express').Router();
const controller = require('../controllers/gameSessionController');

router.post('/', controller.handle);

module.exports = router;

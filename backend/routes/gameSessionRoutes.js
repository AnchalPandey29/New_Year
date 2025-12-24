const router = require('express').Router();
const controller = require('../controllers/gameSession.controller');

router.post('/', controller.handle);

module.exports = router;

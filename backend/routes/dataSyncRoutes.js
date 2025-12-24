const router = require('express').Router();
const controller = require('../controllers/dataSync.controller');

router.post('/run', controller.run);

module.exports = router;

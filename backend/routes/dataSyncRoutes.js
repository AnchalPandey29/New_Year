const router = require('express').Router();
const controller = require('../controllers/dataSyncController');

router.post('/run', controller.run);

module.exports = router;

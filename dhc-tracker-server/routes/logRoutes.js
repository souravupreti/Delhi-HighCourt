const express = require('express');
const router = express.Router();
const { upsertDailyLog, getDailyLogs } = require('../controllers/logController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.route('/').get(getDailyLogs).post(upsertDailyLog);

module.exports = router;
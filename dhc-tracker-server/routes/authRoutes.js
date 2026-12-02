const express = require('express');
const router = express.Router();
const { loginUser, getMe, resetPassword } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/login', loginUser);
router.put('/reset-password', protect, resetPassword);
router.get('/me', protect, getMe);

module.exports = router;
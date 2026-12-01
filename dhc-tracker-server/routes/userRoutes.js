const express = require('express');
const router = express.Router();
const { getUsers, createUser, updateUser } = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect, adminOnly); // All user management routes require Admin
router.route('/').get(getUsers).post(createUser);
router.route('/:id').put(updateUser);

module.exports = router;
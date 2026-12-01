const express = require('express');
const router = express.Router();
const { getTasks, createTask, updateTaskStatus, deleteTask } = require('../controllers/taskController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect);
router.route('/').get(getTasks).post(adminOnly, createTask);
router.patch('/:id/status', updateTaskStatus);
router.delete('/:id', adminOnly, deleteTask);

module.exports = router;
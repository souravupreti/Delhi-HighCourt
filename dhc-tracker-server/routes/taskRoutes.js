const express = require('express');
const router = express.Router();
const { getTasks, createTask, updateTaskStatus, deleteTask, updateTask } = require('../controllers/taskController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect);
router.route('/').get(getTasks).post(adminOnly, createTask);
router.patch('/:id/status', updateTaskStatus);
router.delete('/:id', adminOnly, deleteTask);
router.put('/:id', protect, adminOnly, updateTask);

module.exports = router;
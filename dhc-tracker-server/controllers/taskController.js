const Task = require('../models/Task');

// @desc    Get tasks (Admin sees all; Employee sees only assigned)
// @route   GET /api/tasks?status=Pending&priority=High
exports.getTasks = async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { assignedTo: req.user._id };

    if (req.query.status && ['Pending', 'In Progress', 'Completed'].includes(req.query.status)) {
      filter.status = req.query.status;
    }

    if (req.query.priority && ['Low', 'Medium', 'High'].includes(req.query.priority)) {
      filter.priority = req.query.priority;
    }

    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name email department')
      .populate('assignedBy', 'name')
      .sort('-createdAt');

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch tasks', error: error.message });
  }
};

// @desc    Create and assign a new task (Admin only)
// @route   POST /api/tasks
exports.createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, priority, dueDate } = req.body;
    const task = await Task.create({
      title,
      description,
      assignedTo,
      assignedBy: req.user._id,
      priority,
      dueDate,
    });
    const populated = await task.populate('assignedTo', 'name email department');
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: 'Error creating task', error: error.message });
  }
};

// @desc    Update task details (Admin only)
// @route   PUT /api/tasks/:id
exports.updateTask = async (req, res) => {
  try {
    const { title, description, assignedTo, priority, dueDate, status } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    if (task.status === 'Completed') {
      return res.status(400).json({ message: 'Completed tasks cannot be modified' });
    }

    if (title !== undefined && title.trim()) task.title = title.trim();
    if (description !== undefined) task.description = description;
    if (assignedTo !== undefined) task.assignedTo = assignedTo;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate || null;
    if (status !== undefined) task.status = status;

    await task.save();

    const populated = await task.populate([
      { path: 'assignedTo', select: 'name email department' },
      { path: 'assignedBy', select: 'name' },
    ]);

    res.json(populated);
  } catch (error) {
    res.status(400).json({ message: 'Error updating task', error: error.message });
  }
};

// @desc    Update task status (Employee for own tasks, Admin for any)
// @route   PATCH /api/tasks/:id/status
exports.updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    if (task.status === 'Completed') {
      return res.status(400).json({ message: 'Completed tasks cannot be modified' });
    }

    // Ensure employee only updates their own assigned task
    if (req.user.role !== 'admin' && task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    task.status = status;
    await task.save();
    res.json(task);
  } catch (error) {
    res.status(400).json({ message: 'Error updating status', error: error.message });
  }
};

// @desc    Delete task (Admin only)
// @route   DELETE /api/tasks/:id
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting task', error: error.message });
  }
};
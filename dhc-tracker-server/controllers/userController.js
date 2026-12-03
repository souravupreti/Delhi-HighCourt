const User = require('../models/User');

// @desc    Get all users (Admin only)
// @route   GET /api/users?status=active|deactivated
exports.getUsers = async (req, res) => {
  try {
    const filter = {};
    const status = req.query.status?.toLowerCase();

    if (status === 'active') {
      filter.isActive = true;
    } else if (status === 'deactivated') {
      filter.isActive = false;
    }
    const users = await User.find(filter).select('-password').sort('-createdAt');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
};

// @desc    Create a new employee/intern (Admin only)
// @route   POST /api/users
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role, department } = req.body;
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const user = await User.create({ name, email, password, role, department });
    res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      isActive: user.isActive,
    });
  } catch (error) {
    res.status(400).json({ message: 'Error creating user', error: error.message });
  }
};

// @desc    Edit user details or toggle active status (Admin only)
// @route   PUT /api/users/:id
exports.updateUser = async (req, res) => {
  try {
    const { name, email, role, department, isActive } = req.body;
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isSelf = req.user._id.toString() === req.params.id;
    if (isSelf && isActive === false) {
      return res
        .status(400)
        .json({ message: 'You cannot deactivate your own account' });
    }
    if (isSelf && role && role !== 'admin') {
      return res
        .status(400)
        .json({ message: 'You cannot change your own admin role' });
    }

    if (email !== undefined && email.toLowerCase().trim() !== user.email) {
      const normalizedEmail = email.toLowerCase().trim();
      const existing = await User.findOne({ email: normalizedEmail });
      if (existing) {
        return res.status(400).json({ message: 'Email is already in use' });
      }
      user.email = normalizedEmail;
    }

    if (name !== undefined && name.trim()) user.name = name.trim();
    if (role !== undefined) user.role = role;
    if (department !== undefined && department.trim()) {
      user.department = department.trim();
    }
    if (isActive !== undefined) user.isActive = isActive;

    await user.save();
    res.json(user);
  } catch (error) {
    res
      .status(400)
      .json({ message: 'Error updating user', error: error.message });
  }
};
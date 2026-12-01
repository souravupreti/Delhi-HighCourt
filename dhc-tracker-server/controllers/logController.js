const DailyLog = require('../models/DailyLog');

// @desc    Submit or update today's work log (Employee / Admin)
// @route   POST /api/logs
exports.upsertDailyLog = async (req, res) => {
  try {
    const { date, hoursWorked, notes } = req.body;
    // Upsert updates existing log if user already logged for that date
    const log = await DailyLog.findOneAndUpdate(
      { user: req.user._id, date },
      { hoursWorked, notes },
      { new: true, upsert: true, runValidators: true }
    ).populate('user', 'name email department');

    res.status(201).json(log);
  } catch (error) {
    res.status(400).json({ message: 'Error saving daily log', error: error.message });
  }
};

// @desc    Get daily logs with optional ?date=YYYY-MM-DD & ?userId= filters
// @route   GET /api/logs
exports.getDailyLogs = async (req, res) => {
  try {
    const query = {};
    if (req.user.role !== 'admin') {
      query.user = req.user._id;
    } else if (req.query.userId) {
      query.user = req.query.userId;
    }

    if (req.query.date) {
      query.date = req.query.date;
    }

    const logs = await DailyLog.find(query)
      .populate('user', 'name email department role')
      .sort('-date -createdAt');

    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch logs', error: error.message });
  }
};
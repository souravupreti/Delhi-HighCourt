const mongoose = require('mongoose');

const dailyLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: String, // Format: "YYYY-MM-DD"
      required: [true, 'Date is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
    },
    hoursWorked: {
      type: Number,
      required: [true, 'Hours worked is required'],
      min: [0.5, 'Minimum 0.5 hours'],
      max: [24, 'Maximum 24 hours'],
    },
    notes: {
      type: String,
      required: [true, 'Work summary notes are required'],
      trim: true,
    },
  },
  { timestamps: true }
);

// Prevent duplicate log entries for the same user on the same date
dailyLogSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('DailyLog', dailyLogSchema);
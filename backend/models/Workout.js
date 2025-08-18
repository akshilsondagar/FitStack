const mongoose = require('mongoose');

const workoutSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['Cardio', 'Yoga', 'Strength', 'HIIT', 'Pilates', 'Running', 'Cycling', 'Swimming', 'Walking', 'Other']
  },
  duration: {
    type: Number,
    required: true,
    min: 1,
    max: 480 // 8 hours max
  },
  calories: {
    type: Number,
    required: true,
    min: 0
  },
  date: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    maxlength: 500,
    trim: true
  },
  intensity: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  }
}, {
  timestamps: true
});

// Index for efficient queries
workoutSchema.index({ userId: 1, date: -1 });
workoutSchema.index({ userId: 1, type: 1 });

module.exports = mongoose.model('Workout', workoutSchema); 
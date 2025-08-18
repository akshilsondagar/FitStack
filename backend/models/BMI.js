const mongoose = require('mongoose');

const bmiSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  height: {
    type: Number,
    required: true,
    min: 100,
    max: 250 // cm
  },
  weight: {
    type: Number,
    required: true,
    min: 30,
    max: 300 // kg
  },
  bmi: {
    type: Number,
    required: true,
    min: 10,
    max: 60
  },
  category: {
    type: String,
    enum: ['Underweight', 'Normal weight', 'Overweight', 'Obese'],
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for efficient queries
bmiSchema.index({ userId: 1, date: -1 });

// Calculate BMI and category before saving
bmiSchema.pre('save', function(next) {
  if (this.height && this.weight) {
    // Convert height from cm to meters
    const heightInMeters = this.height / 100;
    this.bmi = parseFloat((this.weight / (heightInMeters * heightInMeters)).toFixed(1));
    
    // Determine BMI category
    const bmiValue = this.bmi;
    if (bmiValue < 18.5) {
      this.category = 'Underweight';
    } else if (bmiValue >= 18.5 && bmiValue < 25) {
      this.category = 'Normal weight';
    } else if (bmiValue >= 25 && bmiValue < 30) {
      this.category = 'Overweight';
    } else {
      this.category = 'Obese';
    }
  }
  next();
});

module.exports = mongoose.model('BMI', bmiSchema); 
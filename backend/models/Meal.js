const mongoose = require('mongoose');

const mealSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  mealType: {
    type: String,
    required: true,
    enum: ['Breakfast', 'Lunch', 'Dinner', 'Snack']
  },
  foodItems: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    calories: {
      type: Number,
      required: true,
      min: 0
    },
    quantity: {
      type: Number,
      default: 1,
      min: 0.1
    },
    unit: {
      type: String,
      default: 'serving',
      trim: true
    }
  }],
  totalCalories: {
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
  }
}, {
  timestamps: true
});

// Index for efficient queries
mealSchema.index({ userId: 1, date: -1 });
mealSchema.index({ userId: 1, mealType: 1 });

// Calculate total calories before saving
mealSchema.pre('save', function(next) {
  if (this.foodItems && this.foodItems.length > 0) {
    this.totalCalories = this.foodItems.reduce((total, item) => {
      return total + (item.calories * item.quantity);
    }, 0);
  }
  next();
});

module.exports = mongoose.model('Meal', mealSchema); 
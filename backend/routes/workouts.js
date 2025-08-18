const express = require('express');
const { body, validationResult } = require('express-validator');
const Workout = require('../models/Workout');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// Get all workouts for current user
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, type, startDate, endDate } = req.query;
    
    const filter = { userId: req.user._id };
    
    if (type) filter.type = type;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const workouts = await Workout.find(filter)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Workout.countDocuments(filter);

    res.json({
      workouts,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get workouts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get recent workouts (last 5)
router.get('/recent', async (req, res) => {
  try {
    const workouts = await Workout.find({ userId: req.user._id })
      .sort({ date: -1 })
      .limit(5);

    res.json({ workouts });
  } catch (error) {
    console.error('Get recent workouts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get workout statistics
router.get('/stats', async (req, res) => {
  try {
    const { period = 'week' } = req.query;
    
    let startDate;
    const now = new Date();
    
    switch (period) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'year':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    const workouts = await Workout.find({
      userId: req.user._id,
      date: { $gte: startDate }
    });

    const totalWorkouts = workouts.length;
    const totalDuration = workouts.reduce((sum, workout) => sum + workout.duration, 0);
    const totalCalories = workouts.reduce((sum, workout) => sum + workout.calories, 0);
    
    // Group by type
    const typeStats = workouts.reduce((acc, workout) => {
      acc[workout.type] = (acc[workout.type] || 0) + 1;
      return acc;
    }, {});

    // Weekly data for charts
    const weeklyData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dayWorkouts = workouts.filter(w => 
        w.date.toDateString() === date.toDateString()
      );
      weeklyData.push({
        date: date.toISOString().split('T')[0],
        duration: dayWorkouts.reduce((sum, w) => sum + w.duration, 0),
        calories: dayWorkouts.reduce((sum, w) => sum + w.calories, 0)
      });
    }

    res.json({
      totalWorkouts,
      totalDuration,
      totalCalories,
      typeStats,
      weeklyData
    });
  } catch (error) {
    console.error('Get workout stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new workout
router.post('/', [
  body('type').isIn(['Cardio', 'Yoga', 'Strength', 'HIIT', 'Pilates', 'Running', 'Cycling', 'Swimming', 'Walking', 'Other']).withMessage('Invalid workout type'),
  body('duration').isInt({ min: 1, max: 480 }).withMessage('Duration must be between 1 and 480 minutes'),
  body('intensity').optional().isIn(['Low', 'Medium', 'High']).withMessage('Invalid intensity level'),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes must be less than 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { type, duration, intensity = 'Medium', notes, date } = req.body;

    // Calculate calories (100 kcal per 10 minutes default)
    const calories = Math.round((duration / 10) * 100);

    const workout = new Workout({
      userId: req.user._id,
      type,
      duration,
      calories,
      intensity,
      notes,
      date: date ? new Date(date) : new Date()
    });

    await workout.save();

    res.status(201).json({
      message: 'Workout logged successfully',
      workout
    });
  } catch (error) {
    console.error('Create workout error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single workout
router.get('/:id', async (req, res) => {
  try {
    const workout = await Workout.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }

    res.json({ workout });
  } catch (error) {
    console.error('Get workout error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update workout
router.put('/:id', [
  body('type').optional().isIn(['Cardio', 'Yoga', 'Strength', 'HIIT', 'Pilates', 'Running', 'Cycling', 'Swimming', 'Walking', 'Other']).withMessage('Invalid workout type'),
  body('duration').optional().isInt({ min: 1, max: 480 }).withMessage('Duration must be between 1 and 480 minutes'),
  body('intensity').optional().isIn(['Low', 'Medium', 'High']).withMessage('Invalid intensity level'),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes must be less than 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const workout = await Workout.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }

    const { type, duration, intensity, notes } = req.body;

    if (type) workout.type = type;
    if (duration) {
      workout.duration = duration;
      // Recalculate calories
      workout.calories = Math.round((duration / 10) * 100);
    }
    if (intensity) workout.intensity = intensity;
    if (notes !== undefined) workout.notes = notes;

    await workout.save();

    res.json({
      message: 'Workout updated successfully',
      workout
    });
  } catch (error) {
    console.error('Update workout error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete workout
router.delete('/:id', async (req, res) => {
  try {
    const workout = await Workout.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }

    res.json({ message: 'Workout deleted successfully' });
  } catch (error) {
    console.error('Delete workout error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 
const express = require('express');
const { body, validationResult } = require('express-validator');
const Meal = require('../models/Meal');
const FoodItem = require('../models/FoodItem');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// Get all meals for current user
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, mealType, startDate, endDate } = req.query;
    
    const filter = { userId: req.user._id };
    
    if (mealType) filter.mealType = mealType;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const meals = await Meal.find(filter)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Meal.countDocuments(filter);

    res.json({
      meals,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get meals error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get recent meals (last 5)
router.get('/recent', async (req, res) => {
  try {
    const meals = await Meal.find({ userId: req.user._id })
      .sort({ date: -1 })
      .limit(5);

    res.json({ meals });
  } catch (error) {
    console.error('Get recent meals error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get meal statistics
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

    const meals = await Meal.find({
      userId: req.user._id,
      date: { $gte: startDate }
    });

    const totalMeals = meals.length;
    const totalCalories = meals.reduce((sum, meal) => sum + meal.totalCalories, 0);
    
    // Group by meal type
    const mealTypeStats = meals.reduce((acc, meal) => {
      acc[meal.mealType] = (acc[meal.mealType] || 0) + 1;
      return acc;
    }, {});

    // Daily calorie intake
    const dailyCalories = {};
    meals.forEach(meal => {
      const date = meal.date.toISOString().split('T')[0];
      dailyCalories[date] = (dailyCalories[date] || 0) + meal.totalCalories;
    });

    // Weekly data for charts
    const weeklyData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      const dayMeals = meals.filter(m => 
        m.date.toDateString() === date.toDateString()
      );
      weeklyData.push({
        date: dateStr,
        calories: dayMeals.reduce((sum, m) => sum + m.totalCalories, 0),
        meals: dayMeals.length
      });
    }

    res.json({
      totalMeals,
      totalCalories,
      mealTypeStats,
      dailyCalories,
      weeklyData
    });
  } catch (error) {
    console.error('Get meal stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new meal
router.post('/', [
  body('mealType').isIn(['Breakfast', 'Lunch', 'Dinner', 'Snack']).withMessage('Invalid meal type'),
  body('foodItems').isArray({ min: 1 }).withMessage('At least one food item is required'),
  body('foodItems.*.name').notEmpty().withMessage('Food item name is required'),
  body('foodItems.*.calories').isFloat({ min: 0 }).withMessage('Calories must be a positive number'),
  body('foodItems.*.quantity').optional().isFloat({ min: 0.1 }).withMessage('Quantity must be a positive number'),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes must be less than 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Meal validation errors:', errors.array());
      return res.status(400).json({ 
        message: errors.array().map(err => err.msg).join(', '),
        errors: errors.array() 
      });
    }

    const { mealType, foodItems, notes, date } = req.body;
    console.log('Creating meal:', { userId: req.user._id, mealType, foodItems, notes, date });

    // Calculate total calories
    const totalCalories = foodItems.reduce((sum, item) => {
      return sum + (item.calories * (item.quantity || 1));
    }, 0);

    const meal = new Meal({
      userId: req.user._id,
      mealType,
      foodItems: foodItems.map(item => ({
        name: item.name,
        calories: item.calories,
        quantity: item.quantity || 1,
        unit: item.unit || 'serving'
      })),
      totalCalories,
      notes,
      date: date ? new Date(date) : new Date()
    });

    await meal.save();
    console.log('Meal saved successfully:', meal);

    res.status(201).json({
      message: 'Meal logged successfully',
      meal
    });
  } catch (error) {
    console.error('Create meal error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// Get single meal
router.get('/:id', async (req, res) => {
  try {
    const meal = await Meal.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!meal) {
      return res.status(404).json({ message: 'Meal not found' });
    }

    res.json({ meal });
  } catch (error) {
    console.error('Get meal error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update meal
router.put('/:id', [
  body('mealType').optional().isIn(['Breakfast', 'Lunch', 'Dinner', 'Snack']).withMessage('Invalid meal type'),
  body('foodItems').optional().isArray({ min: 1 }).withMessage('At least one food item is required'),
  body('foodItems.*.name').optional().notEmpty().withMessage('Food item name is required'),
  body('foodItems.*.calories').optional().isFloat({ min: 0 }).withMessage('Calories must be a positive number'),
  body('foodItems.*.quantity').optional().isFloat({ min: 0.1 }).withMessage('Quantity must be a positive number'),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes must be less than 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const meal = await Meal.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!meal) {
      return res.status(404).json({ message: 'Meal not found' });
    }

    const { mealType, foodItems, notes } = req.body;

    if (mealType) meal.mealType = mealType;
    if (foodItems) {
      meal.foodItems = foodItems.map(item => ({
        name: item.name,
        calories: item.calories,
        quantity: item.quantity || 1,
        unit: item.unit || 'serving'
      }));
      // Recalculate total calories
      meal.totalCalories = foodItems.reduce((sum, item) => {
        return sum + (item.calories * (item.quantity || 1));
      }, 0);
    }
    if (notes !== undefined) meal.notes = notes;

    await meal.save();

    res.json({
      message: 'Meal updated successfully',
      meal
    });
  } catch (error) {
    console.error('Update meal error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete meal
router.delete('/:id', async (req, res) => {
  try {
    const meal = await Meal.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!meal) {
      return res.status(404).json({ message: 'Meal not found' });
    }

    res.json({ message: 'Meal deleted successfully' });
  } catch (error) {
    console.error('Delete meal error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 
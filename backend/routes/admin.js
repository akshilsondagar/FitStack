const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Workout = require('../models/Workout');
const Meal = require('../models/Meal');
const BMI = require('../models/BMI');
const FoodItem = require('../models/FoodItem');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

// Apply auth and admin middleware to all routes
router.use(authMiddleware, adminMiddleware);

// Get all users
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20, search, role } = req.query;
    
    const filter = {};
    
    if (search) {
      filter.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { 'profile.firstName': { $regex: search, $options: 'i' } },
        { 'profile.lastName': { $regex: search, $options: 'i' } }
      ];
    }
    if (role) filter.role = role;

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await User.countDocuments(filter);

    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user statistics
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    const totalRegularUsers = await User.countDocuments({ role: 'user' });
    
    const totalWorkouts = await Workout.countDocuments();
    const totalMeals = await Meal.countDocuments();
    const totalBMIEntries = await BMI.countDocuments();
    const totalFoodItems = await FoodItem.countDocuments();

    // Recent activity (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentWorkouts = await Workout.countDocuments({ createdAt: { $gte: sevenDaysAgo } });
    const recentMeals = await Meal.countDocuments({ createdAt: { $gte: sevenDaysAgo } });
    const recentUsers = await User.countDocuments({ createdAt: { $gte: sevenDaysAgo } });

    // Top workout types
    const workoutTypes = await Workout.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Top meal types
    const mealTypes = await Meal.aggregate([
      { $group: { _id: '$mealType', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 4 }
    ]);

    res.json({
      users: {
        total: totalUsers,
        admins: totalAdmins,
        regular: totalRegularUsers
      },
      content: {
        workouts: totalWorkouts,
        meals: totalMeals,
        bmiEntries: totalBMIEntries,
        foodItems: totalFoodItems
      },
      recentActivity: {
        workouts: recentWorkouts,
        meals: recentMeals,
        newUsers: recentUsers
      },
      topWorkoutTypes: workoutTypes,
      topMealTypes: mealTypes
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single user with all their data
router.get('/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's recent data
    const recentWorkouts = await Workout.find({ userId })
      .sort({ date: -1 })
      .limit(10);

    const recentMeals = await Meal.find({ userId })
      .sort({ date: -1 })
      .limit(10);

    const recentBMI = await BMI.find({ userId })
      .sort({ date: -1 })
      .limit(10);

    // Get user's statistics
    const totalWorkouts = await Workout.countDocuments({ userId });
    const totalMeals = await Meal.countDocuments({ userId });
    const totalBMIEntries = await BMI.countDocuments({ userId });

    const totalCaloriesBurned = await Workout.aggregate([
      { $match: { userId: user._id } },
      { $group: { _id: null, total: { $sum: '$calories' } } }
    ]);

    const totalCaloriesConsumed = await Meal.aggregate([
      { $match: { userId: user._id } },
      { $group: { _id: null, total: { $sum: '$totalCalories' } } }
    ]);

    res.json({
      user,
      recentWorkouts,
      recentMeals,
      recentBMI,
      stats: {
        totalWorkouts,
        totalMeals,
        totalBMIEntries,
        totalCaloriesBurned: totalCaloriesBurned[0]?.total || 0,
        totalCaloriesConsumed: totalCaloriesConsumed[0]?.total || 0
      }
    });
  } catch (error) {
    console.error('Get user data error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's workouts
router.get('/users/:userId/workouts', async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20, type, startDate, endDate } = req.query;

    const filter = { userId };
    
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
    console.error('Get user workouts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's meals
router.get('/users/:userId/meals', async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20, mealType, startDate, endDate } = req.query;

    const filter = { userId };
    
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
    console.error('Get user meals error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's BMI history
router.get('/users/:userId/bmi', async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20, startDate, endDate } = req.query;

    const filter = { userId };
    
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const bmiEntries = await BMI.find(filter)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await BMI.countDocuments(filter);

    res.json({
      bmiEntries,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get user BMI error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user role
router.put('/users/:userId/role', [
  body('role').isIn(['user', 'admin']).withMessage('Role must be either user or admin')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { userId } = req.params;
    const { role } = req.body;

    // Prevent admin from changing their own role
    if (userId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot change your own role' });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'User role updated successfully',
      user
    });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete user
router.delete('/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    // Prevent admin from deleting themselves
    if (userId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    const user = await User.findByIdAndDelete(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete all user's data
    await Workout.deleteMany({ userId });
    await Meal.deleteMany({ userId });
    await BMI.deleteMany({ userId });

    res.json({ message: 'User and all associated data deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get system-wide statistics
router.get('/system-stats', async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    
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
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    const newUsers = await User.countDocuments({ createdAt: { $gte: startDate } });
    const newWorkouts = await Workout.countDocuments({ createdAt: { $gte: startDate } });
    const newMeals = await Meal.countDocuments({ createdAt: { $gte: startDate } });
    const newBMIEntries = await BMI.countDocuments({ createdAt: { $gte: startDate } });

    // Daily activity for charts
    const dailyStats = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const nextDate = new Date(date.getTime() + 24 * 60 * 60 * 1000);
      
      const dayWorkouts = await Workout.countDocuments({
        createdAt: { $gte: date, $lt: nextDate }
      });
      
      const dayMeals = await Meal.countDocuments({
        createdAt: { $gte: date, $lt: nextDate }
      });
      
      const dayUsers = await User.countDocuments({
        createdAt: { $gte: date, $lt: nextDate }
      });

      dailyStats.push({
        date: date.toISOString().split('T')[0],
        workouts: dayWorkouts,
        meals: dayMeals,
        newUsers: dayUsers
      });
    }

    res.json({
      period,
      newUsers,
      newWorkouts,
      newMeals,
      newBMIEntries,
      dailyStats
    });
  } catch (error) {
    console.error('Get system stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 
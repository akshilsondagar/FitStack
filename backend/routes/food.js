const express = require('express');
const { body, validationResult } = require('express-validator');
const FoodItem = require('../models/FoodItem');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

// Get all active food items (public)
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 50, category, search } = req.query;
    
    const filter = { isActive: true };
    
    if (category) filter.category = category;
    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }

    const foodItems = await FoodItem.find(filter)
      .sort({ name: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await FoodItem.countDocuments(filter);

    res.json({
      foodItems,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get food items error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get food items by category
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const { limit = 20 } = req.query;

    const foodItems = await FoodItem.find({
      category,
      isActive: true
    })
    .sort({ name: 1 })
    .limit(limit * 1);

    res.json({ foodItems });
  } catch (error) {
    console.error('Get food items by category error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Search food items
router.get('/search', async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const foodItems = await FoodItem.find({
      name: { $regex: q, $options: 'i' },
      isActive: true
    })
    .sort({ name: 1 })
    .limit(limit * 1);

    res.json({ foodItems });
  } catch (error) {
    console.error('Search food items error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get food categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await FoodItem.distinct('category', { isActive: true });
    res.json({ categories });
  } catch (error) {
    console.error('Get food categories error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin routes - require authentication and admin role
router.use(authMiddleware, adminMiddleware);

// Get all food items (admin)
router.get('/admin/all', async (req, res) => {
  try {
    const { page = 1, limit = 20, category, search, isActive } = req.query;
    
    const filter = {};
    
    if (category) filter.category = category;
    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const foodItems = await FoodItem.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await FoodItem.countDocuments(filter);

    res.json({
      foodItems,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get all food items error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new food item (admin only)
router.post('/', [
  body('name').isLength({ min: 1, max: 100 }).withMessage('Name must be between 1 and 100 characters'),
  body('calories').isFloat({ min: 0 }).withMessage('Calories must be a positive number'),
  body('protein').optional().isFloat({ min: 0 }).withMessage('Protein must be a positive number'),
  body('carbs').optional().isFloat({ min: 0 }).withMessage('Carbs must be a positive number'),
  body('fat').optional().isFloat({ min: 0 }).withMessage('Fat must be a positive number'),
  body('fiber').optional().isFloat({ min: 0 }).withMessage('Fiber must be a positive number'),
  body('servingSize').optional().isLength({ max: 50 }).withMessage('Serving size must be less than 50 characters'),
  body('category').isIn(['Fruits', 'Vegetables', 'Grains', 'Protein', 'Dairy', 'Snacks', 'Beverages', 'Other']).withMessage('Invalid category')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      name,
      calories,
      protein = 0,
      carbs = 0,
      fat = 0,
      fiber = 0,
      servingSize = '1 serving',
      category
    } = req.body;

    // Check if food item already exists
    const existingFood = await FoodItem.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
    if (existingFood) {
      return res.status(400).json({ message: 'Food item with this name already exists' });
    }

    const foodItem = new FoodItem({
      name,
      calories,
      protein,
      carbs,
      fat,
      fiber,
      servingSize,
      category,
      createdBy: req.user._id
    });

    await foodItem.save();

    res.status(201).json({
      message: 'Food item created successfully',
      foodItem
    });
  } catch (error) {
    console.error('Create food item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single food item (admin)
router.get('/admin/:id', async (req, res) => {
  try {
    const foodItem = await FoodItem.findById(req.params.id);

    if (!foodItem) {
      return res.status(404).json({ message: 'Food item not found' });
    }

    res.json({ foodItem });
  } catch (error) {
    console.error('Get food item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update food item (admin only)
router.put('/:id', [
  body('name').optional().isLength({ min: 1, max: 100 }).withMessage('Name must be between 1 and 100 characters'),
  body('calories').optional().isFloat({ min: 0 }).withMessage('Calories must be a positive number'),
  body('protein').optional().isFloat({ min: 0 }).withMessage('Protein must be a positive number'),
  body('carbs').optional().isFloat({ min: 0 }).withMessage('Carbs must be a positive number'),
  body('fat').optional().isFloat({ min: 0 }).withMessage('Fat must be a positive number'),
  body('fiber').optional().isFloat({ min: 0 }).withMessage('Fiber must be a positive number'),
  body('servingSize').optional().isLength({ max: 50 }).withMessage('Serving size must be less than 50 characters'),
  body('category').optional().isIn(['Fruits', 'Vegetables', 'Grains', 'Protein', 'Dairy', 'Snacks', 'Beverages', 'Other']).withMessage('Invalid category'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const foodItem = await FoodItem.findById(req.params.id);

    if (!foodItem) {
      return res.status(404).json({ message: 'Food item not found' });
    }

    const {
      name,
      calories,
      protein,
      carbs,
      fat,
      fiber,
      servingSize,
      category,
      isActive
    } = req.body;

    if (name) {
      // Check if name already exists (excluding current item)
      const existingFood = await FoodItem.findOne({
        name: { $regex: new RegExp(`^${name}$`, 'i') },
        _id: { $ne: req.params.id }
      });
      if (existingFood) {
        return res.status(400).json({ message: 'Food item with this name already exists' });
      }
      foodItem.name = name;
    }
    if (calories !== undefined) foodItem.calories = calories;
    if (protein !== undefined) foodItem.protein = protein;
    if (carbs !== undefined) foodItem.carbs = carbs;
    if (fat !== undefined) foodItem.fat = fat;
    if (fiber !== undefined) foodItem.fiber = fiber;
    if (servingSize !== undefined) foodItem.servingSize = servingSize;
    if (category !== undefined) foodItem.category = category;
    if (isActive !== undefined) foodItem.isActive = isActive;

    await foodItem.save();

    res.json({
      message: 'Food item updated successfully',
      foodItem
    });
  } catch (error) {
    console.error('Update food item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete food item (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const foodItem = await FoodItem.findByIdAndDelete(req.params.id);

    if (!foodItem) {
      return res.status(404).json({ message: 'Food item not found' });
    }

    res.json({ message: 'Food item deleted successfully' });
  } catch (error) {
    console.error('Delete food item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Toggle food item active status (admin only)
router.patch('/:id/toggle', async (req, res) => {
  try {
    const foodItem = await FoodItem.findById(req.params.id);

    if (!foodItem) {
      return res.status(404).json({ message: 'Food item not found' });
    }

    foodItem.isActive = !foodItem.isActive;
    await foodItem.save();

    res.json({
      message: `Food item ${foodItem.isActive ? 'activated' : 'deactivated'} successfully`,
      foodItem
    });
  } catch (error) {
    console.error('Toggle food item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 
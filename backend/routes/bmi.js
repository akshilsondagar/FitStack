const express = require('express');
const { body, validationResult } = require('express-validator');
const BMI = require('../models/BMI');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// Get all BMI entries for current user
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, startDate, endDate } = req.query;
    
    const filter = { userId: req.user._id };
    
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
    console.error('Get BMI entries error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get BMI history for charts
router.get('/history', async (req, res) => {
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

    const bmiEntries = await BMI.find({
      userId: req.user._id,
      date: { $gte: startDate }
    }).sort({ date: 1 });

    // Calculate statistics
    const totalEntries = bmiEntries.length;
    const currentBMI = totalEntries > 0 ? bmiEntries[totalEntries - 1].bmi : null;
    const averageBMI = totalEntries > 0 ? 
      bmiEntries.reduce((sum, entry) => sum + entry.bmi, 0) / totalEntries : null;
    
    // BMI trend (positive = gaining, negative = losing)
    const bmiTrend = totalEntries > 1 ? 
      bmiEntries[totalEntries - 1].bmi - bmiEntries[0].bmi : 0;

    // Category distribution
    const categoryStats = bmiEntries.reduce((acc, entry) => {
      acc[entry.category] = (acc[entry.category] || 0) + 1;
      return acc;
    }, {});

    // Prepare data for charts
    const chartData = bmiEntries.map(entry => ({
      date: entry.date.toISOString().split('T')[0],
      bmi: entry.bmi,
      weight: entry.weight,
      height: entry.height,
      category: entry.category
    }));

    res.json({
      totalEntries,
      currentBMI,
      averageBMI,
      bmiTrend,
      categoryStats,
      chartData
    });
  } catch (error) {
    console.error('Get BMI history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get latest BMI entry
router.get('/latest', async (req, res) => {
  try {
    const latestBMI = await BMI.findOne({ userId: req.user._id })
      .sort({ date: -1 });

    res.json({ latestBMI });
  } catch (error) {
    console.error('Get latest BMI error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new BMI entry
router.post('/', [
  body('height').isFloat({ min: 100, max: 250 }).withMessage('Height must be between 100 and 250 cm'),
  body('weight').isFloat({ min: 30, max: 300 }).withMessage('Weight must be between 30 and 300 kg'),
  body('date').optional().isISO8601().withMessage('Invalid date format')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('BMI validation errors:', errors.array());
      return res.status(400).json({ 
        message: errors.array().map(err => err.msg).join(', '),
        errors: errors.array() 
      });
    }

    const { height, weight, date } = req.body;
    console.log('Creating BMI entry:', { userId: req.user._id, height, weight, date });

    // Calculate BMI and category manually to ensure they're set
    const heightInMeters = height / 100;
    const bmi = parseFloat((weight / (heightInMeters * heightInMeters)).toFixed(1));
    
    let category;
    if (bmi < 18.5) {
      category = 'Underweight';
    } else if (bmi >= 18.5 && bmi < 25) {
      category = 'Normal weight';
    } else if (bmi >= 25 && bmi < 30) {
      category = 'Overweight';
    } else {
      category = 'Obese';
    }

    const bmiEntry = new BMI({
      userId: req.user._id,
      height,
      weight,
      bmi,
      category,
      date: date ? new Date(date) : new Date()
    });

    await bmiEntry.save();
    console.log('BMI entry saved successfully:', bmiEntry);

    res.status(201).json({
      message: 'BMI entry created successfully',
      bmiEntry
    });
  } catch (error) {
    console.error('Create BMI entry error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// Get single BMI entry
router.get('/:id', async (req, res) => {
  try {
    const bmiEntry = await BMI.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!bmiEntry) {
      return res.status(404).json({ message: 'BMI entry not found' });
    }

    res.json({ bmiEntry });
  } catch (error) {
    console.error('Get BMI entry error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update BMI entry
router.put('/:id', [
  body('height').optional().isFloat({ min: 100, max: 250 }).withMessage('Height must be between 100 and 250 cm'),
  body('weight').optional().isFloat({ min: 30, max: 300 }).withMessage('Weight must be between 30 and 300 kg')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const bmiEntry = await BMI.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!bmiEntry) {
      return res.status(404).json({ message: 'BMI entry not found' });
    }

    const { height, weight } = req.body;

    if (height) bmiEntry.height = height;
    if (weight) bmiEntry.weight = weight;

    // BMI and category will be recalculated automatically by the pre-save hook

    await bmiEntry.save();

    res.json({
      message: 'BMI entry updated successfully',
      bmiEntry
    });
  } catch (error) {
    console.error('Update BMI entry error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete BMI entry
router.delete('/:id', async (req, res) => {
  try {
    const bmiEntry = await BMI.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!bmiEntry) {
      return res.status(404).json({ message: 'BMI entry not found' });
    }

    res.json({ message: 'BMI entry deleted successfully' });
  } catch (error) {
    console.error('Delete BMI entry error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Calculate BMI without saving
router.post('/calculate', [
  body('height').isFloat({ min: 100, max: 250 }).withMessage('Height must be between 100 and 250 cm'),
  body('weight').isFloat({ min: 30, max: 300 }).withMessage('Weight must be between 30 and 300 kg')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { height, weight } = req.body;

    // Calculate BMI
    const heightInMeters = height / 100;
    const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(1);
    
    // Determine category
    let category;
    if (bmi < 18.5) {
      category = 'Underweight';
    } else if (bmi >= 18.5 && bmi < 25) {
      category = 'Normal weight';
    } else if (bmi >= 25 && bmi < 30) {
      category = 'Overweight';
    } else {
      category = 'Obese';
    }

    res.json({
      height,
      weight,
      bmi: parseFloat(bmi),
      category
    });
  } catch (error) {
    console.error('Calculate BMI error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 
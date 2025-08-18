const mongoose = require('mongoose');
const FoodItem = require('./models/FoodItem');
const Product = require('./models/Product');
require('dotenv').config();

// Sample food items data
const foodItems = [
  // Fruits
  { name: 'Apple', calories: 95, protein: 0.5, carbs: 25, fat: 0.3, fiber: 4, category: 'Fruits', servingSize: '1 medium apple' },
  { name: 'Banana', calories: 105, protein: 1.3, carbs: 27, fat: 0.4, fiber: 3, category: 'Fruits', servingSize: '1 medium banana' },
  { name: 'Orange', calories: 62, protein: 1.2, carbs: 15, fat: 0.2, fiber: 3, category: 'Fruits', servingSize: '1 medium orange' },
  { name: 'Strawberries', calories: 49, protein: 1, carbs: 12, fat: 0.5, fiber: 3, category: 'Fruits', servingSize: '1 cup' },
  { name: 'Blueberries', calories: 85, protein: 1.1, carbs: 21, fat: 0.5, fiber: 4, category: 'Fruits', servingSize: '1 cup' },
  
  // Vegetables
  { name: 'Broccoli', calories: 55, protein: 3.7, carbs: 11, fat: 0.6, fiber: 5, category: 'Vegetables', servingSize: '1 cup chopped' },
  { name: 'Spinach', calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, fiber: 2, category: 'Vegetables', servingSize: '1 cup raw' },
  { name: 'Carrots', calories: 52, protein: 1.2, carbs: 12, fat: 0.3, fiber: 4, category: 'Vegetables', servingSize: '1 cup chopped' },
  { name: 'Sweet Potato', calories: 103, protein: 2, carbs: 24, fat: 0.2, fiber: 4, category: 'Vegetables', servingSize: '1 medium' },
  { name: 'Kale', calories: 33, protein: 2.9, carbs: 6, fat: 0.6, fiber: 2, category: 'Vegetables', servingSize: '1 cup raw' },
  
  // Grains
  { name: 'Brown Rice', calories: 216, protein: 4.5, carbs: 45, fat: 1.8, fiber: 4, category: 'Grains', servingSize: '1 cup cooked' },
  { name: 'Quinoa', calories: 222, protein: 8, carbs: 39, fat: 4, fiber: 5, category: 'Grains', servingSize: '1 cup cooked' },
  { name: 'Oatmeal', calories: 150, protein: 6, carbs: 27, fat: 3, fiber: 4, category: 'Grains', servingSize: '1 cup cooked' },
  { name: 'Whole Wheat Bread', calories: 69, protein: 3.6, carbs: 12, fat: 1.1, fiber: 2, category: 'Grains', servingSize: '1 slice' },
  { name: 'Pasta', calories: 200, protein: 7, carbs: 42, fat: 1, fiber: 2, category: 'Grains', servingSize: '1 cup cooked' },
  
  // Protein
  { name: 'Chicken Breast', calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0, category: 'Protein', servingSize: '3 oz cooked' },
  { name: 'Salmon', calories: 206, protein: 22, carbs: 0, fat: 12, fiber: 0, category: 'Protein', servingSize: '3 oz cooked' },
  { name: 'Eggs', calories: 70, protein: 6, carbs: 0.6, fat: 5, fiber: 0, category: 'Protein', servingSize: '1 large egg' },
  { name: 'Tofu', calories: 76, protein: 8, carbs: 1.9, fat: 4.8, fiber: 0.3, category: 'Protein', servingSize: '3 oz' },
  { name: 'Greek Yogurt', calories: 59, protein: 10, carbs: 3.6, fat: 0.4, fiber: 0, category: 'Protein', servingSize: '1/2 cup' },
  
  // Dairy
  { name: 'Milk', calories: 103, protein: 8, carbs: 12, fat: 2.4, fiber: 0, category: 'Dairy', servingSize: '1 cup' },
  { name: 'Cheese', calories: 113, protein: 7, carbs: 0.4, fat: 9, fiber: 0, category: 'Dairy', servingSize: '1 oz' },
  { name: 'Cottage Cheese', calories: 98, protein: 11, carbs: 3.4, fat: 4.3, fiber: 0, category: 'Dairy', servingSize: '1/2 cup' },
  
  // Snacks
  { name: 'Almonds', calories: 164, protein: 6, carbs: 6, fat: 14, fiber: 4, category: 'Snacks', servingSize: '1/4 cup' },
  { name: 'Peanut Butter', calories: 188, protein: 8, carbs: 6, fat: 16, fiber: 2, category: 'Snacks', servingSize: '2 tbsp' },
  { name: 'Popcorn', calories: 31, protein: 1, carbs: 6, fat: 0.4, fiber: 1, category: 'Snacks', servingSize: '1 cup popped' },
  { name: 'Dark Chocolate', calories: 170, protein: 2, carbs: 13, fat: 12, fiber: 3, category: 'Snacks', servingSize: '1 oz' },
  
  // Beverages
  { name: 'Coffee', calories: 2, protein: 0.3, carbs: 0, fat: 0, fiber: 0, category: 'Beverages', servingSize: '1 cup' },
  { name: 'Green Tea', calories: 2, protein: 0, carbs: 0, fat: 0, fiber: 0, category: 'Beverages', servingSize: '1 cup' },
  { name: 'Orange Juice', calories: 111, protein: 1.7, carbs: 26, fat: 0.5, fiber: 0.5, category: 'Beverages', servingSize: '1 cup' }
];

// Sample fitness products data
const products = [
  {
    name: 'Resistance Bands Set',
    description: 'Professional grade resistance bands for strength training and rehabilitation. Includes 5 different resistance levels with door anchor and handles.',
    price: 24.99,
    imageUrl: 'https://m.media-amazon.com/images/I/71qMF3r3TIL._AC_SL1500_.jpg',
    amazonLink: 'https://www.amazon.com/Whatafit-Resistance-Exercise-Workout-Stackable/dp/B07DWSPQQY/',
    category: 'Equipment',
    rating: 4.5,
    reviewCount: 1250,
    tags: ['strength training', 'home workout', 'rehabilitation']
  },
  {
    name: 'Yoga Mat Premium',
    description: 'Non-slip yoga mat with alignment lines, perfect for yoga, pilates, and floor exercises. Extra thick 6mm cushioning for joint protection.',
    price: 39.99,
    imageUrl: 'https://m.media-amazon.com/images/I/71nMrG5MU-L._AC_SL1500_.jpg',
    amazonLink: 'https://www.amazon.com/Gaiam-Essentials-Thick-Yoga-Mat/dp/B07MSJVTM4/',
    category: 'Equipment',
    rating: 4.7,
    reviewCount: 890,
    tags: ['yoga', 'pilates', 'floor exercises']
  },
  {
    name: 'Fitness Tracker Smartwatch',
    description: 'Advanced fitness tracker with heart rate monitor, GPS, sleep tracking, and 20+ sport modes. Water resistant with 7-day battery life.',
    price: 99.99,
    imageUrl: 'https://m.media-amazon.com/images/I/61GmOPZJfgL._AC_SL1500_.jpg',
    amazonLink: 'https://www.amazon.com/Fitbit-Fitness-Smartwatch-Tracking-Included/dp/B08DFCWVZ4/',
    category: 'Accessories',
    rating: 4.3,
    reviewCount: 2100,
    tags: ['fitness tracking', 'heart rate', 'GPS', 'smartwatch']
  },
  {
    name: 'Optimum Nutrition Gold Standard Whey Protein',
    description: 'Premium whey protein powder with 24g protein per serving, 5.5g BCAAs and 4g glutamine for optimal muscle recovery. Double Rich Chocolate flavor.',
    price: 59.99,
    imageUrl: 'https://m.media-amazon.com/images/I/61WQqn0LHSL._AC_SL1500_.jpg',
    amazonLink: 'https://www.amazon.com/Optimum-Nutrition-Standard-Protein-Chocolate/dp/B000QSNYGI/',
    category: 'Supplements',
    rating: 4.6,
    reviewCount: 3400,
    tags: ['protein', 'muscle building', 'recovery']
  },
  {
    name: 'High Waist Workout Leggings',
    description: 'High-performance workout leggings with moisture-wicking technology, tummy control, and 4-way stretch fabric. Includes side pockets for your phone.',
    price: 34.99,
    imageUrl: 'https://m.media-amazon.com/images/I/61M54FQI9eL._AC_UX679_.jpg',
    amazonLink: 'https://www.amazon.com/ODODOS-Control-Workout-Running-Leggings/dp/B07K6GSJBM/',
    category: 'Clothing',
    rating: 4.4,
    reviewCount: 1560,
    tags: ['workout clothes', 'leggings', 'moisture wicking']
  },
  {
    name: 'Bowflex SelectTech 552 Adjustable Dumbbell Set',
    description: 'Space-saving adjustable dumbbells that replace 15 sets of weights. Adjusts from 5 to 52.5 lbs in 2.5 lb increments with the turn of a dial.',
    price: 429.99,
    imageUrl: 'https://m.media-amazon.com/images/I/71+pWLT4ZEL._AC_SL1500_.jpg',
    amazonLink: 'https://www.amazon.com/Bowflex-SelectTech-Adjustable-Dumbbells-Pair/dp/B001ARYU58/',
    category: 'Equipment',
    rating: 4.8,
    reviewCount: 890,
    tags: ['strength training', 'home gym', 'dumbbells']
  },
  {
    name: 'Atomic Habits: An Easy & Proven Way to Build Good Habits',
    description: 'James Clear\'s bestselling guide to building good habits and breaking bad ones using proven systems and psychology. Perfect for fitness motivation.',
    price: 14.99,
    imageUrl: 'https://m.media-amazon.com/images/I/81wgcld4wxL._AC_UY436_FMwebp_QL65_.jpg',
    amazonLink: 'https://www.amazon.com/Atomic-Habits-Proven-Build-Break/dp/0735211299/',
    category: 'Books',
    rating: 4.8,
    reviewCount: 42000,
    tags: ['motivation', 'fitness guide', 'habit building']
  },
  {
    name: 'TriggerPoint GRID Foam Roller',
    description: 'Professional-grade foam roller with patented multi-density exterior designed to channel blood and oxygen to targeted muscle groups for effective myofascial release.',
    price: 36.99,
    imageUrl: 'https://m.media-amazon.com/images/I/71dXL-yV+nL._AC_SL1500_.jpg',
    amazonLink: 'https://www.amazon.com/TriggerPoint-Roller-Patented-Release-Original/dp/B0040EGNIU/',
    category: 'Equipment',
    rating: 4.6,
    reviewCount: 780,
    tags: ['recovery', 'foam rolling', 'muscle relief']
  },
  {
    name: 'Kettlebell Cast Iron Set',
    description: 'Premium cast iron kettlebells with vinyl coating for floor protection. Set includes 10lb, 15lb, and 20lb weights for versatile strength training.',
    price: 89.99,
    imageUrl: 'https://m.media-amazon.com/images/I/71Hy5RfFJYL._AC_SL1500_.jpg',
    amazonLink: 'https://www.amazon.com/Yes4All-Vinyl-Coated-Kettlebell-Weights/dp/B08JCNM1CL/',
    category: 'Equipment',
    rating: 4.7,
    reviewCount: 1250,
    tags: ['kettlebell', 'strength training', 'home gym']
  },
  {
    name: 'Compression Running Shorts',
    description: 'High-performance compression shorts with quick-dry fabric and built-in phone pocket. Perfect for running, training, and all athletic activities.',
    price: 29.99,
    imageUrl: 'https://m.media-amazon.com/images/I/71eTwOQNmtL._AC_UX679_.jpg',
    amazonLink: 'https://www.amazon.com/BALEAF-Running-Shorts-Pockets-Workout/dp/B07PNLPRG1/',
    category: 'Clothing',
    rating: 4.5,
    reviewCount: 2300,
    tags: ['running', 'compression', 'workout clothes']
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fitstack');
    console.log('Connected to MongoDB');

    // Clear existing data
    await FoodItem.deleteMany({});
    await Product.deleteMany({});
    console.log('Cleared existing data');

    // Insert food items
    const createdFoodItems = await FoodItem.insertMany(foodItems);
    console.log(`Inserted ${createdFoodItems.length} food items`);

    // Insert products
    const createdProducts = await Product.insertMany(products);
    console.log(`Inserted ${createdProducts.length} products`);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seed function
seedDatabase();
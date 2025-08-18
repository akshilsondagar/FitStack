# FitStack - Full Stack Fitness Application

A comprehensive fitness tracking application built with React, Node.js, and MongoDB.

## 🚀 Features

### 🔐 Authentication & Authorization
- JWT-based login/register system
- bcrypt password hashing
- Role-based access (user/admin)
- Protected routes with middleware
- Hardcoded admin login (admin/admin123)

### 🏋️ Workout Logger
- Multiple workout types (Cardio, Yoga, Strength, etc.)
- Duration tracking in minutes
- Auto-calculated calories (100 kcal per 10 mins)
- Workout history and analytics

### 🍱 Meal & Diet Tracker
- Meal time categorization (Breakfast, Lunch, Dinner)
- Food item selection from database
- Auto-calculated total calories
- Admin food item management

### 📈 BMI Calculator & History
- Height and weight input
- Real-time BMI calculation
- Historical BMI tracking
- Visual BMI trend charts

### 📊 User Dashboard
- Recent workouts and meals
- BMI trend visualization
- Calories burned vs consumed charts
- Weekly workout duration analytics

### 👨‍💼 Admin Panel
- User management (view, delete)
- Food item management
- Workout category management
- Access to all user data

### 🛍️ Fitness Store (Optional)
- Fitness product listings
- Amazon integration links
- Responsive grid layout

### 📽️ Workout Video Suggestions
- YouTube video embeds by workout type
- Static video recommendations

## 🛠️ Tech Stack

- **Frontend**: React (Create React App), Bootstrap 5, Chart.js
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT, bcryptjs, cookies
- **Styling**: CSS, Bootstrap, custom hover effects

## 📁 Project Structure

```
FitStack/
├── backend/         # Express server, MongoDB, routes
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   └── server.js
├── frontend/        # React (CRA) + Bootstrap + JS
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── App.js
│   └── package.json
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup
```bash
cd backend
npm install
npm start
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

### Environment Variables
Create `.env` files in both backend and frontend directories:

**Backend (.env)**
```
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=5000
```

**Frontend (.env)**
```
REACT_APP_API_URL=http://localhost:5000
```

## 📊 MongoDB Collections

- `users` - User credentials and roles
- `workouts` - Daily workout entries
- `meals` - Daily meals and calories
- `bmis` - BMI history data
- `foodItems` - Admin-defined food list
- `products` - Fitness store items (optional)

## 🔑 Default Admin Credentials
- Username: `admin`
- Password: `admin123`

## 📝 License
MIT License 
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import axios from 'axios';

// Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Workouts from './pages/Workouts';
import Meals from './pages/Meals';
import BMICalculator from './pages/BMICalculator';
import Store from './pages/Store';
import Videos from './pages/Videos';
import Profile from './pages/Profile';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import FoodManagement from './pages/admin/FoodManagement';
import ProductManagement from './pages/admin/ProductManagement';

// Context
import { AuthProvider } from './context/AuthContext';

// Configure axios defaults
axios.defaults.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
axios.defaults.withCredentials = true;

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
                borderRadius: '10px',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#4ade80',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 4000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
          
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Protected Routes */}
            <Route path="/" element={
              <ProtectedRoute>
                <div className="d-flex">
                  <Sidebar open={sidebarOpen} />
                  <div className="main-content">
                    <Navbar onMenuClick={toggleSidebar} />
                    <Dashboard />
                  </div>
                </div>
              </ProtectedRoute>
            } />
            
            <Route path="/workouts" element={
              <ProtectedRoute>
                <div className="d-flex">
                  <Sidebar open={sidebarOpen} />
                  <div className="main-content">
                    <Navbar onMenuClick={toggleSidebar} />
                    <Workouts />
                  </div>
                </div>
              </ProtectedRoute>
            } />
            
            <Route path="/meals" element={
              <ProtectedRoute>
                <div className="d-flex">
                  <Sidebar open={sidebarOpen} />
                  <div className="main-content">
                    <Navbar onMenuClick={toggleSidebar} />
                    <Meals />
                  </div>
                </div>
              </ProtectedRoute>
            } />
            
            <Route path="/bmi" element={
              <ProtectedRoute>
                <div className="d-flex">
                  <Sidebar open={sidebarOpen} />
                  <div className="main-content">
                    <Navbar onMenuClick={toggleSidebar} />
                    <BMICalculator />
                  </div>
                </div>
              </ProtectedRoute>
            } />
            
            <Route path="/store" element={
              <ProtectedRoute>
                <div className="d-flex">
                  <Sidebar open={sidebarOpen} />
                  <div className="main-content">
                    <Navbar onMenuClick={toggleSidebar} />
                    <Store />
                  </div>
                </div>
              </ProtectedRoute>
            } />
            
            <Route path="/videos" element={
              <ProtectedRoute>
                <div className="d-flex">
                  <Sidebar open={sidebarOpen} />
                  <div className="main-content">
                    <Navbar onMenuClick={toggleSidebar} />
                    <Videos />
                  </div>
                </div>
              </ProtectedRoute>
            } />
            
            <Route path="/profile" element={
              <ProtectedRoute>
                <div className="d-flex">
                  <Sidebar open={sidebarOpen} />
                  <div className="main-content">
                    <Navbar onMenuClick={toggleSidebar} />
                    <Profile />
                  </div>
                </div>
              </ProtectedRoute>
            } />
            
            {/* Admin Routes */}
            <Route path="/admin" element={
              <AdminRoute>
                <div className="d-flex">
                  <Sidebar open={sidebarOpen} />
                  <div className="main-content">
                    <Navbar onMenuClick={toggleSidebar} />
                    <AdminDashboard />
                  </div>
                </div>
              </AdminRoute>
            } />
            
            <Route path="/admin/users" element={
              <AdminRoute>
                <div className="d-flex">
                  <Sidebar open={sidebarOpen} />
                  <div className="main-content">
                    <Navbar onMenuClick={toggleSidebar} />
                    <UserManagement />
                  </div>
                </div>
              </AdminRoute>
            } />
            
            <Route path="/admin/food" element={
              <AdminRoute>
                <div className="d-flex">
                  <Sidebar open={sidebarOpen} />
                  <div className="main-content">
                    <Navbar onMenuClick={toggleSidebar} />
                    <FoodManagement />
                  </div>
                </div>
              </AdminRoute>
            } />
            
            <Route path="/admin/products" element={
              <AdminRoute>
                <div className="d-flex">
                  <Sidebar open={sidebarOpen} />
                  <div className="main-content">
                    <Navbar onMenuClick={toggleSidebar} />
                    <ProductManagement />
                  </div>
                </div>
              </AdminRoute>
            } />
            
            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App; 
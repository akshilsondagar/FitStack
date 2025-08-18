import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Nav } from 'react-bootstrap';
import { 
  FaHome, 
  FaDumbbell, 
  FaUtensils, 
  FaCalculator, 
  FaStore, 
  FaPlay,
  FaUsers,
  FaAppleAlt,
  FaBox,
  FaChartBar
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ open }) => {
  const location = useLocation();
  const { isAdmin } = useAuth();

  const isActive = (path) => {
    return location.pathname === path;
  };

  const navItems = [
    { path: '/', label: 'Dashboard', icon: FaHome },
    { path: '/workouts', label: 'Workouts', icon: FaDumbbell },
    { path: '/meals', label: 'Meals', icon: FaUtensils },
    { path: '/bmi', label: 'BMI Calculator', icon: FaCalculator },
    { path: '/store', label: 'Fitness Store', icon: FaStore },
    { path: '/videos', label: 'Workout Videos', icon: FaPlay },
  ];

  const adminItems = [
    { path: '/admin', label: 'Admin Dashboard', icon: FaChartBar },
    { path: '/admin/users', label: 'User Management', icon: FaUsers },
    { path: '/admin/food', label: 'Food Management', icon: FaAppleAlt },
    { path: '/admin/products', label: 'Product Management', icon: FaBox },
  ];

  return (
    <div className={`sidebar ${open ? 'show' : ''}`} style={{ width: '250px' }}>
      <div className="p-3">
        <div className="d-flex align-items-center mb-4">
          <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center me-3" 
               style={{ width: '40px', height: '40px' }}>
            <FaHome className="text-white" size={20} />
          </div>
          <span className="fw-bold fs-5">FitStack</span>
        </div>

        <Nav className="flex-column">
          {/* Main Navigation */}
          <div className="mb-3">
            <small className="text-muted fw-bold text-uppercase px-3 mb-2 d-block">
              Main Menu
            </small>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`sidebar-link ${isActive(item.path) ? 'active' : ''}`}
                >
                  <Icon className="me-2" size={16} />
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Admin Navigation */}
          {isAdmin() && (
            <div className="mb-3">
              <small className="text-muted fw-bold text-uppercase px-3 mb-2 d-block">
                Admin Panel
              </small>
              {adminItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`sidebar-link ${isActive(item.path) ? 'active' : ''}`}
                  >
                    <Icon className="me-2" size={16} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          )}
        </Nav>
      </div>
    </div>
  );
};

export default Sidebar; 
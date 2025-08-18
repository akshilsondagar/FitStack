import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Badge, ProgressBar } from 'react-bootstrap';
import { 
  FaDumbbell, 
  FaUtensils, 
  FaCalculator, 
  FaFire, 
  FaChartLine,
  FaCalendarAlt,
  FaClock
} from 'react-icons/fa';
import { Line, Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement,
} from 'chart.js';
import axios from 'axios';
import toast from 'react-hot-toast';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    workouts: { total: 0, recent: [], weeklyData: [] },
    meals: { total: 0, recent: [], weeklyData: [] },
    bmi: { current: null, history: [] }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch workout stats
      const workoutResponse = await axios.get('/api/workouts/stats?period=week');
      
      // Fetch meal stats
      const mealResponse = await axios.get('/api/meals/stats?period=week');
      
      // Fetch recent workouts
      const recentWorkoutsResponse = await axios.get('/api/workouts/recent');
      
      // Fetch recent meals
      const recentMealsResponse = await axios.get('/api/meals/recent');
      
      // Fetch BMI history
      const bmiResponse = await axios.get('/api/bmi/history?period=month');
      
      setStats({
        workouts: {
          total: workoutResponse.data.totalWorkouts,
          calories: workoutResponse.data.totalCalories,
          duration: workoutResponse.data.totalDuration,
          recent: recentWorkoutsResponse.data.workouts,
          weeklyData: workoutResponse.data.weeklyData
        },
        meals: {
          total: mealResponse.data.totalMeals,
          calories: mealResponse.data.totalCalories,
          recent: recentMealsResponse.data.meals,
          weeklyData: mealResponse.data.weeklyData
        },
        bmi: {
          current: bmiResponse.data.currentBMI,
          history: bmiResponse.data.chartData
        }
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };



  // Chart configurations
  const bmiChartData = {
    labels: (stats.bmi.history || []).map(item => formatDate(item.date)),
    datasets: [
      {
        label: 'BMI',
        data: (stats.bmi.history || []).map(item => item.bmi),
        borderColor: '#667eea',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  };

  const caloriesChartData = {
    labels: ['Calories Burned', 'Calories Consumed'],
    datasets: [
      {
        data: [stats.workouts.calories || 0, stats.meals.calories || 0],
        backgroundColor: ['#667eea', '#f093fb'],
        borderWidth: 0
      }
    ]
  };

  const weeklyWorkoutData = {
    labels: (stats.workouts.weeklyData || []).map(item => formatDate(item.date)),
    datasets: [
      {
        label: 'Duration (minutes)',
        data: (stats.workouts.weeklyData || []).map(item => item.duration),
        backgroundColor: 'rgba(102, 126, 234, 0.8)',
        borderColor: '#667eea',
        borderWidth: 1
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 mb-0">Dashboard</h1>
        <small className="text-muted">
          <FaCalendarAlt className="me-1" />
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </small>
      </div>

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={3} sm={6} className="mb-3">
          <Card className="stats-card">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="bg-primary rounded-circle p-3 me-3">
                  <FaDumbbell className="text-white" size={20} />
                </div>
                <div>
                  <h6 className="text-muted mb-1">Total Workouts</h6>
                  <h3 className="mb-0 fw-bold">{stats.workouts.total}</h3>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} sm={6} className="mb-3">
          <Card className="stats-card">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="bg-success rounded-circle p-3 me-3">
                  <FaFire className="text-white" size={20} />
                </div>
                <div>
                  <h6 className="text-muted mb-1">Calories Burned</h6>
                  <h3 className="mb-0 fw-bold">{stats.workouts.calories || 0}</h3>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} sm={6} className="mb-3">
          <Card className="stats-card">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="bg-warning rounded-circle p-3 me-3">
                  <FaUtensils className="text-white" size={20} />
                </div>
                <div>
                  <h6 className="text-muted mb-1">Total Meals</h6>
                  <h3 className="mb-0 fw-bold">{stats.meals.total}</h3>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} sm={6} className="mb-3">
          <Card className="stats-card">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="bg-info rounded-circle p-3 me-3">
                  <FaCalculator className="text-white" size={20} />
                </div>
                <div>
                  <h6 className="text-muted mb-1">Current BMI</h6>
                  <h3 className="mb-0 fw-bold">
                    {stats.bmi.current ? stats.bmi.current.toFixed(1) : 'N/A'}
                  </h3>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Charts Row */}
      <Row className="mb-4">
        <Col lg={8} className="mb-3">
          <Card className="dashboard-card">
            <Card.Header className="bg-transparent border-0">
              <h5 className="mb-0">
                <FaChartLine className="me-2 text-primary" />
                BMI Trend (Last 30 Days)
              </h5>
            </Card.Header>
            <Card.Body>
              <div style={{ height: '300px' }}>
                <Line data={bmiChartData} options={chartOptions} />
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4} className="mb-3">
          <Card className="dashboard-card">
            <Card.Header className="bg-transparent border-0">
              <h5 className="mb-0">
                <FaFire className="me-2 text-primary" />
                Calories Overview
              </h5>
            </Card.Header>
            <Card.Body>
              <div style={{ height: '300px' }}>
                <Pie data={caloriesChartData} options={chartOptions} />
              </div>
              <div className="mt-3">
                <div className="d-flex justify-content-between mb-2">
                  <span>Burned: {stats.workouts.calories || 0} cal</span>
                  <span>Consumed: {stats.meals.calories || 0} cal</span>
                </div>
                <ProgressBar 
                  now={stats.meals.calories || 0} 
                  max={Math.max(stats.workouts.calories || 0, stats.meals.calories || 0, 1)}
                  className="mb-2"
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Weekly Workout Chart */}
      <Row className="mb-4">
        <Col lg={12}>
          <Card className="dashboard-card">
            <Card.Header className="bg-transparent border-0">
              <h5 className="mb-0">
                <FaClock className="me-2 text-primary" />
                Weekly Workout Duration
              </h5>
            </Card.Header>
            <Card.Body>
              <div style={{ height: '250px' }}>
                <Bar data={weeklyWorkoutData} options={chartOptions} />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Recent Activity */}
      <Row>
        <Col lg={6} className="mb-3">
          <Card className="dashboard-card">
            <Card.Header className="bg-transparent border-0">
              <h5 className="mb-0">
                <FaDumbbell className="me-2 text-primary" />
                Recent Workouts
              </h5>
            </Card.Header>
            <Card.Body>
              {(stats.workouts.recent || []).length > 0 ? (
                <div>
                  {(stats.workouts.recent || []).map((workout, index) => (
                    <div key={workout._id} className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <h6 className="mb-1">{workout.type}</h6>
                        <small className="text-muted">
                          {formatDate(workout.date)} • {workout.duration} min
                        </small>
                      </div>
                      <Badge bg="primary">{workout.calories} cal</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted text-center mb-0">No recent workouts</p>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col lg={6} className="mb-3">
          <Card className="dashboard-card">
            <Card.Header className="bg-transparent border-0">
              <h5 className="mb-0">
                <FaUtensils className="me-2 text-primary" />
                Recent Meals
              </h5>
            </Card.Header>
            <Card.Body>
              {(stats.meals.recent || []).length > 0 ? (
                <div>
                  {(stats.meals.recent || []).map((meal, index) => (
                    <div key={meal._id} className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <h6 className="mb-1">{meal.mealType}</h6>
                        <small className="text-muted">
                          {formatDate(meal.date)} • {meal.foodItems.length} items
                        </small>
                      </div>
                      <Badge bg="warning" text="dark">{meal.totalCalories} cal</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted text-center mb-0">No recent meals</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard; 
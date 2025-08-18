import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Table } from 'react-bootstrap';
import { FaUsers, FaFire, FaUtensils, FaCalculator, FaChartLine } from 'react-icons/fa';
import { Line, Bar, Pie } from 'react-chartjs-2';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      console.log('Fetching admin stats...');
      const response = await axios.get('/api/admin/stats');
      console.log('Admin stats response:', response.data);
      setStats(response.data);
    } catch (error) {
      console.error('Admin stats error:', error);
      toast.error('Failed to fetch admin statistics: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </Container>
    );
  }

  if (!stats) {
    return (
      <Container className="mt-4">
        <div className="text-center">
          <h4>No data available</h4>
        </div>
      </Container>
    );
  }

  const userActivityData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'New Users',
        data: [12, 19, 15, 25, 22, 30],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        tension: 0.1
      }
    ]
  };

  const workoutData = {
    labels: stats.topWorkoutTypes?.map(item => item._id) || [],
    datasets: [
      {
        label: 'Workouts',
        data: stats.topWorkoutTypes?.map(item => item.count) || [],
        backgroundColor: [
          'rgba(255, 99, 132, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 205, 86, 0.8)',
          'rgba(75, 192, 192, 0.8)',
          'rgba(153, 102, 255, 0.8)'
        ]
      }
    ]
  };

  const mealData = {
    labels: stats.topMealTypes?.map(item => item._id) || [],
    datasets: [
      {
        label: 'Meals',
        data: stats.topMealTypes?.map(item => item.count) || [],
        backgroundColor: [
          'rgba(255, 159, 64, 0.8)',
          'rgba(255, 205, 86, 0.8)',
          'rgba(75, 192, 192, 0.8)',
          'rgba(54, 162, 235, 0.8)'
        ]
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      }
    }
  };

  return (
    <Container className="mt-4">
      <Row className="mb-4">
        <Col>
          <h2 className="text-danger">
            <FaChartLine className="me-2" />
            Admin Dashboard
          </h2>
          <p className="text-muted">System overview and statistics</p>
        </Col>
      </Row>

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center shadow-sm">
            <Card.Body>
              <FaUsers className="text-primary mb-2" size={30} />
              <h4>{stats.users?.total || 0}</h4>
              <p className="text-muted mb-0">Total Users</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center shadow-sm">
            <Card.Body>
              <FaFire className="text-warning mb-2" size={30} />
              <h4>{stats.content?.workouts || 0}</h4>
              <p className="text-muted mb-0">Total Workouts</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center shadow-sm">
            <Card.Body>
              <FaUtensils className="text-success mb-2" size={30} />
              <h4>{stats.content?.meals || 0}</h4>
              <p className="text-muted mb-0">Total Meals</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center shadow-sm">
            <Card.Body>
              <FaCalculator className="text-info mb-2" size={30} />
              <h4>{stats.content?.bmiEntries || 0}</h4>
              <p className="text-muted mb-0">BMI Entries</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Charts */}
      <Row className="mb-4">
        <Col lg={6}>
          <Card className="shadow-sm">
            <Card.Header className="bg-primary text-white">
              <h6 className="mb-0">User Activity Trend</h6>
            </Card.Header>
            <Card.Body>
              <div style={{ height: '300px' }}>
                <Line data={userActivityData} options={chartOptions} />
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={6}>
          <Card className="shadow-sm">
            <Card.Header className="bg-success text-white">
              <h6 className="mb-0">Workout Types Distribution</h6>
            </Card.Header>
            <Card.Body>
              <div style={{ height: '300px' }}>
                <Pie data={workoutData} options={chartOptions} />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col lg={6}>
          <Card className="shadow-sm">
            <Card.Header className="bg-warning text-dark">
              <h6 className="mb-0">Meal Types Distribution</h6>
            </Card.Header>
            <Card.Body>
              <div style={{ height: '300px' }}>
                <Bar data={mealData} options={chartOptions} />
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={6}>
          <Card className="shadow-sm">
            <Card.Header className="bg-info text-white">
              <h6 className="mb-0">Recent Activity</h6>
            </Card.Header>
            <Card.Body>
              <div className="table-responsive">
                <Table size="sm">
                  <thead>
                    <tr>
                      <th>Activity</th>
                      <th>Count</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>New Users (7 days)</td>
                      <td>{stats.recentActivity?.newUsers || 0}</td>
                      <td>
                        <Badge bg="success">Active</Badge>
                      </td>
                    </tr>
                    <tr>
                      <td>Workouts (7 days)</td>
                      <td>{stats.recentActivity?.workouts || 0}</td>
                      <td>
                        <Badge bg="primary">Active</Badge>
                      </td>
                    </tr>
                    <tr>
                      <td>Meals (7 days)</td>
                      <td>{stats.recentActivity?.meals || 0}</td>
                      <td>
                        <Badge bg="success">Active</Badge>
                      </td>
                    </tr>
                    <tr>
                      <td>Food Items</td>
                      <td>{stats.content?.foodItems || 0}</td>
                      <td>
                        <Badge bg="info">Active</Badge>
                      </td>
                    </tr>
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* System Info */}
      <Row>
        <Col>
          <Card className="shadow-sm">
            <Card.Header className="bg-secondary text-white">
              <h6 className="mb-0">System Information</h6>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <h6>Database Statistics</h6>
                  <ul className="list-unstyled">
                    <li>• Users Collection: {stats.users?.total || 0} documents</li>
                    <li>• Workouts Collection: {stats.content?.workouts || 0} documents</li>
                    <li>• Meals Collection: {stats.content?.meals || 0} documents</li>
                    <li>• BMI Collection: {stats.content?.bmiEntries || 0} documents</li>
                  </ul>
                </Col>
                <Col md={6}>
                  <h6>User Distribution</h6>
                  <ul className="list-unstyled">
                    <li>• Admin Users: {stats.users?.admins || 0}</li>
                    <li>• Regular Users: {stats.users?.regular || 0}</li>
                    <li>• Food Items: {stats.content?.foodItems || 0}</li>
                    <li>• System Status: Active</li>
                  </ul>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminDashboard; 
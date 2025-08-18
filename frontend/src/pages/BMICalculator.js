import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, ProgressBar, Badge } from 'react-bootstrap';
import { FaCalculator, FaHistory, FaChartLine } from 'react-icons/fa';
import { Line } from 'react-chartjs-2';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const BMICalculator = () => {
  const { user } = useAuth();
  const [bmiHistory, setBmiHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    height: '',
    weight: ''
  });
  const [calculatedBMI, setCalculatedBMI] = useState(null);
  const [bmiCategory, setBmiCategory] = useState('');

  useEffect(() => {
    fetchBMIHistory();
  }, []);

  const fetchBMIHistory = async () => {
    try {
      const response = await axios.get('/api/bmi/history');
      setBmiHistory(response.data.chartData || []);
    } catch (error) {
      toast.error('Failed to fetch BMI history');
      setBmiHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateBMI = (height, weight) => {
    if (!height || !weight) return null;
    const heightInMeters = height / 100;
    const bmi = weight / (heightInMeters * heightInMeters);
    return Math.round(bmi * 10) / 10;
  };

  const getBMICategory = (bmi) => {
    if (bmi < 18.5) return { category: 'Underweight', color: 'info', bg: 'primary' };
    if (bmi < 25) return { category: 'Normal weight', color: 'success', bg: 'success' };
    if (bmi < 30) return { category: 'Overweight', color: 'warning', bg: 'warning' };
    return { category: 'Obese', color: 'danger', bg: 'danger' };
  };

  const handleCalculate = () => {
    const bmi = calculateBMI(parseFloat(formData.height), parseFloat(formData.weight));
    if (bmi) {
      setCalculatedBMI(bmi);
      setBmiCategory(getBMICategory(bmi));
    }
  };

  const handleSave = async () => {
    if (!calculatedBMI) {
      toast.error('Please calculate BMI first');
      return;
    }

    const height = parseFloat(formData.height);
    const weight = parseFloat(formData.weight);

    if (!height || !weight || height < 100 || height > 250 || weight < 30 || weight > 300) {
      toast.error('Please enter valid height (100-250 cm) and weight (30-300 kg)');
      return;
    }

    try {
      console.log('Saving BMI data:', { height, weight });
      const response = await axios.post('/api/bmi', {
        height,
        weight
      });
      console.log('BMI save response:', response.data);
      toast.success('BMI saved successfully');
      setCalculatedBMI(null);
      setFormData({ height: '', weight: '' });
      fetchBMIHistory();
    } catch (error) {
      console.error('BMI save error:', error);
      toast.error(error.response?.data?.message || 'Failed to save BMI');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Auto-calculate when both fields are filled
    if (name === 'height' && formData.weight) {
      const bmi = calculateBMI(parseFloat(value), parseFloat(formData.weight));
      if (bmi) {
        setCalculatedBMI(bmi);
        setBmiCategory(getBMICategory(bmi));
      }
    } else if (name === 'weight' && formData.height) {
      const bmi = calculateBMI(parseFloat(formData.height), parseFloat(value));
      if (bmi) {
        setCalculatedBMI(bmi);
        setBmiCategory(getBMICategory(bmi));
      }
    }
  };

  const chartData = {
    labels: (bmiHistory || []).slice(-10).map(entry => 
      new Date(entry.date).toLocaleDateString()
    ),
    datasets: [
      {
        label: 'BMI',
        data: (bmiHistory || []).slice(-10).map(entry => entry.bmi),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        tension: 0.1
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'BMI Trend (Last 10 Entries)'
      }
    },
    scales: {
      y: {
        beginAtZero: false,
        min: (bmiHistory && bmiHistory.length > 0) ? Math.max(0, Math.min(...bmiHistory.map(e => e.bmi)) - 2) : 0,
        max: (bmiHistory && bmiHistory.length > 0) ? Math.max(...bmiHistory.map(e => e.bmi)) + 2 : 50
      }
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

  return (
    <Container className="mt-4">
      <Row className="mb-4">
        <Col>
          <h2 className="text-info">
            <FaCalculator className="me-2" />
            BMI Calculator
          </h2>
          <p className="text-muted">Calculate and track your Body Mass Index</p>
        </Col>
      </Row>

      <Row>
        <Col lg={6}>
          <Card className="shadow-sm mb-4">
            <Card.Header className="bg-info text-white">
              <h5 className="mb-0">Calculate BMI</h5>
            </Card.Header>
            <Card.Body>
              <Form>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Height (cm)</Form.Label>
                      <Form.Control
                        type="number"
                        name="height"
                        value={formData.height}
                        onChange={handleInputChange}
                        placeholder="170"
                        min="100"
                        max="250"
                        step="0.1"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Weight (kg)</Form.Label>
                      <Form.Control
                        type="number"
                        name="weight"
                        value={formData.weight}
                        onChange={handleInputChange}
                        placeholder="70"
                        min="30"
                        max="300"
                        step="0.1"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <div className="d-grid gap-2">
                  <Button 
                    variant="info" 
                    onClick={handleCalculate}
                    disabled={!formData.height || !formData.weight}
                  >
                    <FaCalculator className="me-2" />
                    Calculate BMI
                  </Button>
                </div>
              </Form>

              {calculatedBMI && (
                <Alert variant="info" className="mt-3">
                  <div className="text-center">
                    <h4 className="mb-2">Your BMI: {calculatedBMI}</h4>
                    <Badge bg={bmiCategory.bg} className="mb-2">
                      {bmiCategory.category}
                    </Badge>
                    <div className="mt-3">
                      <Button 
                        variant="success" 
                        onClick={handleSave}
                        className="w-100"
                      >
                        Save to History
                      </Button>
                    </div>
                  </div>
                </Alert>
              )}
            </Card.Body>
          </Card>

          <Card className="shadow-sm">
            <Card.Header className="bg-success text-white">
              <h6 className="mb-0">BMI Categories</h6>
            </Card.Header>
            <Card.Body>
              <div className="mb-3">
                <div className="d-flex justify-content-between mb-1">
                  <span>Underweight</span>
                  <Badge bg="primary">&lt; 18.5</Badge>
                </div>
                <ProgressBar variant="primary" now={18.5} max={40} />
              </div>
              <div className="mb-3">
                <div className="d-flex justify-content-between mb-1">
                  <span>Normal weight</span>
                  <Badge bg="success">18.5 - 24.9</Badge>
                </div>
                <ProgressBar variant="success" now={24.9} max={40} />
              </div>
              <div className="mb-3">
                <div className="d-flex justify-content-between mb-1">
                  <span>Overweight</span>
                  <Badge bg="warning">25.0 - 29.9</Badge>
                </div>
                <ProgressBar variant="warning" now={29.9} max={40} />
              </div>
              <div className="mb-3">
                <div className="d-flex justify-content-between mb-1">
                  <span>Obese</span>
                  <Badge bg="danger">&gt; 30.0</Badge>
                </div>
                <ProgressBar variant="danger" now={40} max={40} />
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={6}>
          <Card className="shadow-sm mb-4">
            <Card.Header className="bg-primary text-white">
              <h5 className="mb-0">
                <FaChartLine className="me-2" />
                BMI History
              </h5>
            </Card.Header>
            <Card.Body>
              {(bmiHistory || []).length === 0 ? (
                <Alert variant="info">
                  No BMI history yet. Calculate and save your first BMI!
                </Alert>
              ) : (
                <div style={{ height: '300px' }}>
                  <Line data={chartData} options={chartOptions} />
                </div>
              )}
            </Card.Body>
          </Card>

          <Card className="shadow-sm">
            <Card.Header className="bg-warning text-dark">
              <h6 className="mb-0">
                <FaHistory className="me-2" />
                Recent Entries
              </h6>
            </Card.Header>
            <Card.Body>
              {(bmiHistory || []).length === 0 ? (
                <p className="text-muted text-center">No entries yet</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-sm">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Height</th>
                        <th>Weight</th>
                        <th>BMI</th>
                        <th>Category</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(bmiHistory || []).slice(0, 5).map((entry) => {
                        const category = getBMICategory(entry.bmi);
                        return (
                          <tr key={entry._id}>
                            <td>{new Date(entry.date).toLocaleDateString()}</td>
                            <td>{entry.height} cm</td>
                            <td>{entry.weight} kg</td>
                            <td>
                              <Badge bg="info">{entry.bmi}</Badge>
                            </td>
                            <td>
                              <Badge bg={category.bg}>{category.category}</Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mt-4">
        <Col>
          <Card className="shadow-sm">
            <Card.Header className="bg-secondary text-white">
              <h6 className="mb-0">BMI Information</h6>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <h6>What is BMI?</h6>
                  <p className="text-muted">
                    Body Mass Index (BMI) is a simple calculation using a person's height and weight. 
                    The formula is BMI = kg/m² where kg is a person's weight in kilograms and m² is 
                    their height in meters squared.
                  </p>
                </Col>
                <Col md={6}>
                  <h6>Important Notes:</h6>
                  <ul className="text-muted">
                    <li>BMI is not a direct measure of body fat</li>
                    <li>It doesn't account for muscle mass, bone density, age, or sex</li>
                    <li>Consult with healthcare professionals for personalized advice</li>
                    <li>This tool is for informational purposes only</li>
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

export default BMICalculator; 
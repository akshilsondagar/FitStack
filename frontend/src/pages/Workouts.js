import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Table, Badge, Modal, Alert } from 'react-bootstrap';
import { FaPlus, FaEdit, FaTrash, FaFire } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';

const Workouts = () => {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingWorkout, setEditingWorkout] = useState(null);
  const [formData, setFormData] = useState({
    type: '',
    duration: '',
    intensity: 'Medium',
    notes: ''
  });

  const workoutTypes = [
    'Cardio', 'Strength', 'Yoga', 'Pilates', 'HIIT', 
    'Running', 'Cycling', 'Swimming', 'Walking', 'Other'
  ];

  const intensityLevels = [
    { value: 'Low', label: 'Low', color: 'success' },
    { value: 'Medium', label: 'Medium', color: 'warning' },
    { value: 'High', label: 'High', color: 'danger' }
  ];

  useEffect(() => {
    fetchWorkouts();
  }, []);

  const fetchWorkouts = async () => {
    try {
      const response = await axios.get('/api/workouts');
      setWorkouts(response.data.workouts || []);
    } catch (error) {
      toast.error('Failed to fetch workouts');
      setWorkouts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingWorkout) {
        await axios.put(`/api/workouts/${editingWorkout._id}`, formData);
        toast.success('Workout updated successfully');
      } else {
        await axios.post('/api/workouts', formData);
        toast.success('Workout logged successfully');
      }
      setShowModal(false);
      resetForm();
      fetchWorkouts();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save workout');
    }
  };

  const handleEdit = (workout) => {
    setEditingWorkout(workout);
    setFormData({
      type: workout.type,
      duration: workout.duration,
      intensity: workout.intensity,
      notes: workout.notes || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this workout?')) {
      try {
        await axios.delete(`/api/workouts/${id}`);
        toast.success('Workout deleted successfully');
        fetchWorkouts();
      } catch (error) {
        toast.error('Failed to delete workout');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      type: '',
      duration: '',
      intensity: 'Medium',
      notes: ''
    });
    setEditingWorkout(null);
  };

  const getIntensityColor = (intensity) => {
    const level = intensityLevels.find(l => l.value === intensity);
    return level ? level.color : 'secondary';
  };

  const getIntensityLabel = (intensity) => {
    const level = intensityLevels.find(l => l.value === intensity);
    return level ? level.label : intensity;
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
          <h2 className="text-primary">
            <FaFire className="me-2" />
            Workout Logger
          </h2>
          <p className="text-muted">Track your fitness activities and monitor your progress</p>
        </Col>
        <Col xs="auto">
          <Button 
            variant="primary" 
            onClick={() => setShowModal(true)}
            className="d-flex align-items-center"
          >
            <FaPlus className="me-2" />
            Log Workout
          </Button>
        </Col>
      </Row>

      <Row>
        <Col lg={8}>
          <Card className="shadow-sm">
            <Card.Header className="bg-primary text-white">
              <h5 className="mb-0">Recent Workouts</h5>
            </Card.Header>
            <Card.Body>
              {workouts.length === 0 ? (
                <Alert variant="info">
                  No workouts logged yet. Start by logging your first workout!
                </Alert>
              ) : (
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Type</th>
                      <th>Duration</th>
                      <th>Calories</th>
                      <th>Intensity</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {workouts.map((workout) => (
                      <tr key={workout._id}>
                        <td>{new Date(workout.date).toLocaleDateString()}</td>
                        <td>
                          <Badge bg="info">{workout.type}</Badge>
                        </td>
                        <td>{workout.duration} min</td>
                        <td>
                          <Badge bg="warning" text="dark">
                            {workout.calories} kcal
                          </Badge>
                        </td>
                        <td>
                          <Badge bg={getIntensityColor(workout.intensity)}>
                            {getIntensityLabel(workout.intensity)}
                          </Badge>
                        </td>
                        <td>
                          <Button
                            size="sm"
                            variant="outline-primary"
                            className="me-2"
                            onClick={() => handleEdit(workout)}
                          >
                            <FaEdit />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-danger"
                            onClick={() => handleDelete(workout._id)}
                          >
                            <FaTrash />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4}>
          <Card className="shadow-sm mb-3">
            <Card.Header className="bg-success text-white">
              <h6 className="mb-0">Quick Stats</h6>
            </Card.Header>
            <Card.Body>
              <div className="d-flex justify-content-between mb-2">
                <span>Total Workouts:</span>
                <Badge bg="primary">{workouts.length}</Badge>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>This Month:</span>
                <Badge bg="success">
                  {workouts.filter(w => {
                    const workoutDate = new Date(w.date);
                    const now = new Date();
                    return workoutDate.getMonth() === now.getMonth() && 
                           workoutDate.getFullYear() === now.getFullYear();
                  }).length}
                </Badge>
              </div>
              <div className="d-flex justify-content-between">
                <span>Total Calories:</span>
                <Badge bg="warning" text="dark">
                  {workouts.reduce((sum, w) => sum + w.calories, 0)} kcal
                </Badge>
              </div>
            </Card.Body>
          </Card>

          <Card className="shadow-sm">
            <Card.Header className="bg-info text-white">
              <h6 className="mb-0">Workout Tips</h6>
            </Card.Header>
            <Card.Body>
              <ul className="list-unstyled mb-0">
                <li className="mb-2">• Aim for 150 minutes of moderate activity weekly</li>
                <li className="mb-2">• Include both cardio and strength training</li>
                <li className="mb-2">• Stay hydrated during workouts</li>
                <li>• Listen to your body and rest when needed</li>
              </ul>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Add/Edit Workout Modal */}
      <Modal show={showModal} onHide={() => { setShowModal(false); resetForm(); }}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingWorkout ? 'Edit Workout' : 'Log New Workout'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Workout Type</Form.Label>
              <Form.Select
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
                required
              >
                <option value="">Select workout type</option>
                {workoutTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Duration (minutes)</Form.Label>
              <Form.Control
                type="number"
                min="1"
                max="300"
                value={formData.duration}
                onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value) || ''})}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Intensity Level</Form.Label>
              <Form.Select
                value={formData.intensity}
                onChange={(e) => setFormData({...formData, intensity: e.target.value})}
              >
                {intensityLevels.map(level => (
                  <option key={level.value} value={level.value}>
                    {level.label}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Notes (optional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                placeholder="How did you feel? Any specific exercises?"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => { setShowModal(false); resetForm(); }}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {editingWorkout ? 'Update Workout' : 'Log Workout'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default Workouts; 
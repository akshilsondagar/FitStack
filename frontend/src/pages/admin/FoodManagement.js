import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Button, Modal, Form, Alert } from 'react-bootstrap';
import { FaUtensils, FaEdit, FaTrash, FaPlus, FaToggleOn, FaToggleOff } from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';

const FoodManagement = () => {
  const [foodItems, setFoodItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    fiber: '',
    servingSize: '',
    category: 'fruits'
  });

  const categories = [
    'fruits', 'vegetables', 'grains', 'proteins', 'dairy', 'snacks', 'beverages'
  ];

  useEffect(() => {
    fetchFoodItems();
  }, []);

  const fetchFoodItems = async () => {
    try {
      const response = await axios.get('/api/food/admin/all');
      setFoodItems(response.data.foodItems || []);
    } catch (error) {
      toast.error('Failed to fetch food items');
      setFoodItems([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await axios.put(`/api/food/${editingItem._id}`, formData);
        toast.success('Food item updated successfully');
      } else {
        await axios.post('/api/food', formData);
        toast.success('Food item added successfully');
      }
      setShowModal(false);
      resetForm();
      fetchFoodItems();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save food item');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this food item?')) {
      try {
        await axios.delete(`/api/food/${id}`);
        toast.success('Food item deleted successfully');
        fetchFoodItems();
      } catch (error) {
        toast.error('Failed to delete food item');
      }
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await axios.patch(`/api/food/${id}`, { isActive: !currentStatus });
      toast.success(`Food item ${currentStatus ? 'deactivated' : 'activated'} successfully`);
      fetchFoodItems();
    } catch (error) {
      toast.error('Failed to update food item status');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      calories: '',
      protein: '',
      carbs: '',
      fat: '',
      fiber: '',
      servingSize: '',
      category: 'fruits'
    });
    setEditingItem(null);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      calories: item.calories,
      protein: item.protein,
      carbs: item.carbs,
      fat: item.fat,
      fiber: item.fiber,
      servingSize: item.servingSize,
      category: item.category
    });
    setShowModal(true);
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
          <h2 className="text-success">
            <FaUtensils className="me-2" />
            Food Management
          </h2>
          <p className="text-muted">Manage food items in the database</p>
        </Col>
        <Col xs="auto">
          <Button 
            variant="success" 
            onClick={() => setShowModal(true)}
            className="d-flex align-items-center"
          >
            <FaPlus className="me-2" />
            Add Food Item
          </Button>
        </Col>
      </Row>

      <Card className="shadow-sm">
        <Card.Header className="bg-success text-white">
          <h5 className="mb-0">Food Items ({foodItems.length})</h5>
        </Card.Header>
        <Card.Body>
          {foodItems.length === 0 ? (
            <Alert variant="info">No food items found.</Alert>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Calories</th>
                  <th>Macros (P/C/F)</th>
                  <th>Serving Size</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {foodItems.map((item) => (
                  <tr key={item._id}>
                    <td>{item.name}</td>
                    <td>
                      <Badge bg="info">{item.category}</Badge>
                    </td>
                    <td>{item.calories} kcal</td>
                    <td>
                      {item.protein}g / {item.carbs}g / {item.fat}g
                    </td>
                    <td>{item.servingSize}</td>
                    <td>
                      <Badge bg={item.isActive ? 'success' : 'secondary'}>
                        {item.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td>
                      <Button
                        size="sm"
                        variant="outline-primary"
                        className="me-2"
                        onClick={() => openEditModal(item)}
                      >
                        <FaEdit />
                      </Button>
                      <Button
                        size="sm"
                        variant={item.isActive ? 'outline-warning' : 'outline-success'}
                        className="me-2"
                        onClick={() => handleToggleStatus(item._id, item.isActive)}
                      >
                        {item.isActive ? <FaToggleOff /> : <FaToggleOn />}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline-danger"
                        onClick={() => handleDelete(item._id)}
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

      {/* Add/Edit Food Item Modal */}
      <Modal show={showModal} onHide={() => { setShowModal(false); resetForm(); }} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingItem ? 'Edit Food Item' : 'Add New Food Item'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category</Form.Label>
                  <Form.Select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Calories (per serving)</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.calories}
                    onChange={(e) => setFormData({...formData, calories: e.target.value})}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Serving Size</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.servingSize}
                    onChange={(e) => setFormData({...formData, servingSize: e.target.value})}
                    placeholder="e.g., 1 cup, 100g"
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Protein (g)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.1"
                    value={formData.protein}
                    onChange={(e) => setFormData({...formData, protein: e.target.value})}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Carbs (g)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.1"
                    value={formData.carbs}
                    onChange={(e) => setFormData({...formData, carbs: e.target.value})}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Fat (g)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.1"
                    value={formData.fat}
                    onChange={(e) => setFormData({...formData, fat: e.target.value})}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Fiber (g)</Form.Label>
              <Form.Control
                type="number"
                step="0.1"
                value={formData.fiber}
                onChange={(e) => setFormData({...formData, fiber: e.target.value})}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => { setShowModal(false); resetForm(); }}>
              Cancel
            </Button>
            <Button variant="success" type="submit">
              {editingItem ? 'Update Food Item' : 'Add Food Item'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default FoodManagement; 
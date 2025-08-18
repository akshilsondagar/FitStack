import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Table, Badge, Modal, Alert } from 'react-bootstrap';
import { FaPlus, FaEdit, FaTrash, FaUtensils } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';

const Meals = () => {
  const { user } = useAuth();
  const [meals, setMeals] = useState([]);
  const [foodItems, setFoodItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingMeal, setEditingMeal] = useState(null);
  const [formData, setFormData] = useState({
    mealType: '',
    foodItems: [],
    notes: ''
  });
  const [invalidFoodIndexes, setInvalidFoodIndexes] = useState([]);

  const mealTypes = [
    { value: 'Breakfast', label: 'Breakfast', icon: '🌅' },
    { value: 'Lunch', label: 'Lunch', icon: '🌞' },
    { value: 'Dinner', label: 'Dinner', icon: '🌙' },
    { value: 'Snack', label: 'Snack', icon: '🍎' }
  ];

  useEffect(() => {
    fetchMeals();
    fetchFoodItems();
  }, []);

  const fetchMeals = async () => {
    try {
      const response = await axios.get('/api/meals');
      setMeals(response.data.meals || []);
    } catch (error) {
      toast.error('Failed to fetch meals');
      setMeals([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchFoodItems = async () => {
    try {
      const response = await axios.get('/api/food');
      console.log('Food items response:', response.data);
      const items = response.data.foodItems || [];
      // Ensure all food items have an _id property for consistent key usage
      const processedItems = items.map(item => ({
        ...item,
        _id: item._id || `temp-${item.name.replace(/\s+/g, '-').toLowerCase()}`
      }));
      setFoodItems(processedItems);
    } catch (error) {
      console.error('Food items error:', error);
      toast.error('Failed to fetch food items');
      setFoodItems([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.foodItems.length === 0) {
      toast.error('Please add at least one food item');
      return;
    }

    // Validate food items
    const invalidIndexes = formData.foodItems
      .map((item, idx) => (!item.name || !item.calories || item.calories <= 0 ? idx : null))
      .filter(idx => idx !== null);
    setInvalidFoodIndexes(invalidIndexes);
    if (invalidIndexes.length > 0) {
      toast.error('Please select valid food items and ensure they have calories data');
      return;
    }

    try {
      if (editingMeal) {
        await axios.put(`/api/meals/${editingMeal._id}`, formData);
        toast.success('Meal updated successfully');
      } else {
        await axios.post('/api/meals', formData);
        toast.success('Meal logged successfully');
      }
      setShowModal(false);
      resetForm();
      fetchMeals();
      setInvalidFoodIndexes([]);
    } catch (error) {
      console.error('Meal save error:', error);
      toast.error(error.response?.data?.message || 'Failed to save meal');
    }
  };

  const handleEdit = (meal) => {
    setEditingMeal(meal);
    setFormData({
      mealType: meal.mealType,
      foodItems: meal.foodItems,
      notes: meal.notes || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this meal?')) {
      try {
        await axios.delete(`/api/meals/${id}`);
        toast.success('Meal deleted successfully');
        fetchMeals();
      } catch (error) {
        toast.error('Failed to delete meal');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      mealType: '',
      foodItems: [],
      notes: ''
    });
    setEditingMeal(null);
  };

  const addFoodItem = () => {
    // Add a new empty food item to the form
    const newFoodItem = { name: '', calories: 0, quantity: 1, unit: 'serving' };
    setFormData({
      ...formData,
      foodItems: [...formData.foodItems, newFoodItem]
    });
    
    // Clear any previous validation errors for the new item
    setInvalidFoodIndexes(invalidFoodIndexes.filter(idx => idx < formData.foodItems.length));
  };

  const removeFoodItem = (index) => {
    const newFoodItems = formData.foodItems.filter((_, i) => i !== index);
    setFormData({ ...formData, foodItems: newFoodItems });
  };

  const updateFoodItem = (index, field, value) => {
    console.log('Updating food item:', { index, field, value });
    const newFoodItems = [...formData.foodItems];
    newFoodItems[index] = { ...newFoodItems[index], [field]: value };
    console.log('Updated food items:', newFoodItems);
    setFormData({ ...formData, foodItems: newFoodItems });
    
    // Clear invalid food indexes when a valid selection is made
    if (field === 'name' && value) {
      setInvalidFoodIndexes(invalidFoodIndexes.filter(idx => idx !== index));
    }
  };

  const getMealTypeIcon = (type) => {
    const mealType = mealTypes.find(m => m.value === type);
    return mealType ? mealType.icon : '🍽️';
  };

  const getMealTypeLabel = (type) => {
    const mealType = mealTypes.find(m => m.value === type);
    return mealType ? mealType.label : type;
  };

  const calculateTotalCalories = (foodItems) => {
    return foodItems.reduce((total, item) => {
      const calories = parseFloat(item.calories) || 0;
      const quantity = parseFloat(item.quantity) || 1;
      return total + (calories * quantity);
    }, 0);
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
            Meal Tracker
          </h2>
          <p className="text-muted">Log your meals and track your nutrition</p>
        </Col>
        <Col xs="auto">
          <Button 
            variant="success" 
            onClick={() => {
              setShowModal(true);
              if (formData.foodItems.length === 0) {
                addFoodItem();
              }
            }}
            className="d-flex align-items-center"
          >
            <FaPlus className="me-2" />
            Log Meal
          </Button>
        </Col>
      </Row>

      <Row>
        <Col lg={8}>
          <Card className="shadow-sm">
            <Card.Header className="bg-success text-white">
              <h5 className="mb-0">Recent Meals</h5>
            </Card.Header>
            <Card.Body>
              {meals.length === 0 ? (
                <Alert variant="info">
                  No meals logged yet. Start by logging your first meal!
                </Alert>
              ) : (
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Meal</th>
                      <th>Food Items</th>
                      <th>Calories</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {meals.map((meal) => (
                      <tr key={meal._id}>
                        <td>{new Date(meal.date).toLocaleDateString()}</td>
                        <td>
                          <Badge bg="success">
                            {getMealTypeIcon(meal.mealType)} {getMealTypeLabel(meal.mealType)}
                          </Badge>
                        </td>
                        <td>
                          <small>
                            {meal.foodItems.map((item, index) => (
                              <span key={index}>
                                {item.name} ({item.quantity} {item.unit})
                                {index < meal.foodItems.length - 1 ? ', ' : ''}
                              </span>
                            ))}
                          </small>
                        </td>
                        <td>
                          <Badge bg="warning" text="dark">
                            {meal.totalCalories} kcal
                          </Badge>
                        </td>
                        <td>
                          <Button
                            size="sm"
                            variant="outline-success"
                            className="me-2"
                            onClick={() => handleEdit(meal)}
                          >
                            <FaEdit />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-danger"
                            onClick={() => handleDelete(meal._id)}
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
              <h6 className="mb-0">Nutrition Stats</h6>
            </Card.Header>
            <Card.Body>
              <div className="d-flex justify-content-between mb-2">
                <span>Total Meals:</span>
                <Badge bg="success">{meals.length}</Badge>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Today's Calories:</span>
                <Badge bg="warning" text="dark">
                  {meals.filter(m => {
                    const mealDate = new Date(m.date);
                    const today = new Date();
                    return mealDate.toDateString() === today.toDateString();
                  }).reduce((sum, m) => sum + m.totalCalories, 0)} kcal
                </Badge>
              </div>
              <div className="d-flex justify-content-between">
                <span>This Week:</span>
                <Badge bg="info">
                  {meals.filter(m => {
                    const mealDate = new Date(m.date);
                    const weekAgo = new Date();
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return mealDate >= weekAgo;
                  }).length} meals
                </Badge>
              </div>
            </Card.Body>
          </Card>

          <Card className="shadow-sm">
            <Card.Header className="bg-info text-white">
              <h6 className="mb-0">Nutrition Tips</h6>
            </Card.Header>
            <Card.Body>
              <ul className="list-unstyled mb-0">
                <li className="mb-2">• Eat a balanced diet with protein, carbs, and fats</li>
                <li className="mb-2">• Stay hydrated - drink 8 glasses of water daily</li>
                <li className="mb-2">• Include plenty of fruits and vegetables</li>
                <li>• Don't skip meals - eat regularly</li>
              </ul>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Add/Edit Meal Modal */}
      <Modal show={showModal} onHide={() => { setShowModal(false); resetForm(); }} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingMeal ? 'Edit Meal' : 'Log New Meal'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Meal Type</Form.Label>
              <Form.Select
                value={formData.mealType}
                onChange={(e) => setFormData({...formData, mealType: e.target.value})}
                required
              >
                <option value="">Select meal type</option>
                {mealTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.icon} {type.label}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Food Items</Form.Label>
              {formData.foodItems.map((item, index) => (
                <Row key={index} className="mb-2">
                  <Col md={4}>
                    <Form.Select
                      value={item.name || ''}
                      onChange={(e) => {
                        const selectedFood = foodItems.find(food => food.name === e.target.value);
                        if (selectedFood) {
                          // Update both name and calories in one operation to ensure consistency
                          const updatedItem = {
                            ...item,
                            name: selectedFood.name,
                            calories: selectedFood.calories
                          };
                          const newFoodItems = [...formData.foodItems];
                          newFoodItems[index] = updatedItem;
                          setFormData({ ...formData, foodItems: newFoodItems });
                          
                          // Clear invalid food indexes when a valid selection is made
                          setInvalidFoodIndexes(invalidFoodIndexes.filter(idx => idx !== index));
                        } else {
                          // Just update the name if no matching food item is found
                          updateFoodItem(index, 'name', e.target.value);
                        }
                      }}
                      required
                      isInvalid={invalidFoodIndexes.includes(index)}
                    >
                      <option value="">Select food</option>
                      {foodItems.map(food => (
                        <option key={food._id || food.name} value={food.name}>
                          {food.name} ({food.calories} kcal)
                        </option>
                      ))}
                    </Form.Select>
                    {invalidFoodIndexes.includes(index) && (
                      <div style={{ color: 'red', fontSize: '0.85em' }}>Please select a food item</div>
                    )}
                  </Col>
                  <Col md={3}>
                    <Form.Control
                      type="number"
                      placeholder="Qty"
                      min="0.1"
                      step="0.1"
                      value={item.quantity}
                      onChange={(e) => updateFoodItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                      required
                    />
                  </Col>
                  <Col md={3}>
                    <Form.Select
                      value={item.unit}
                      onChange={(e) => updateFoodItem(index, 'unit', e.target.value)}
                    >
                      <option value="serving">Serving</option>
                      <option value="piece">Piece</option>
                      <option value="cup">Cup</option>
                      <option value="gram">Gram</option>
                      <option value="ounce">Ounce</option>
                    </Form.Select>
                  </Col>
                  <Col md={2}>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => removeFoodItem(index)}
                    >
                      <FaTrash />
                    </Button>
                  </Col>
                </Row>
              ))}
              <Button
                type="button"
                variant="outline-success"
                size="sm"
                onClick={addFoodItem}
              >
                <FaPlus className="me-1" />
                Add Food Item
              </Button>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Notes (optional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                placeholder="How did you feel? Any special notes?"
              />
            </Form.Group>

            {formData.foodItems.length > 0 && (
              <Alert variant="info">
                <strong>Estimated Total Calories:</strong> {calculateTotalCalories(formData.foodItems)} kcal
              </Alert>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => { setShowModal(false); resetForm(); }}>
              Cancel
            </Button>
            <Button variant="success" type="submit">
              {editingMeal ? 'Update Meal' : 'Log Meal'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default Meals;
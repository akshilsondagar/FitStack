import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Form, InputGroup, Button } from 'react-bootstrap';
import { FaSearch, FaStar, FaShoppingCart, FaExternalLinkAlt } from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';

const Store = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/api/store');
      setProducts(response.data.products || []);
    } catch (error) {
      toast.error('Failed to fetch products');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory && product.isActive;
  });

  const categories = ['all', ...new Set(products.map(p => p.category))];

  const handleBuyNow = (product) => {
    if (product.amazonLink) {
      window.open(product.amazonLink, '_blank');
    } else {
      toast.error('Product link not available');
    }
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <Loader text="Loading products..." />
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <Row className="mb-4">
        <Col>
          <h2 className="text-primary">
            <FaShoppingCart className="me-2" />
            Fitness Store
          </h2>
          <p className="text-muted">Discover quality fitness products and equipment</p>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <InputGroup>
            <InputGroup.Text>
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>
        </Col>
        <Col md={6}>
          <Form.Select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </Form.Select>
        </Col>
      </Row>

      <Row>
        {filteredProducts.length === 0 ? (
          <Col>
            <Card className="text-center">
              <Card.Body>
                <h5>No products found</h5>
                <p className="text-muted">Try adjusting your search or category filter</p>
              </Card.Body>
            </Card>
          </Col>
        ) : (
          filteredProducts.map((product) => (
            <Col key={product._id} lg={4} md={6} className="mb-4">
              <Card className="h-100 shadow-sm product-card">
                <div className="product-image-container">
                  <Card.Img
                    variant="top"
                    src={product.imageUrl || 'https://via.placeholder.com/300x200?text=Fitness+Product'}
                    alt={product.name}
                    className="product-image"
                  />
                  <Badge bg="primary" className="position-absolute top-0 end-0 m-2">
                    {product.category}
                  </Badge>
                </div>
                <Card.Body className="d-flex flex-column">
                  <Card.Title className="h6">{product.name}</Card.Title>
                  <Card.Text className="text-muted small flex-grow-1">
                    {product.description}
                  </Card.Text>
                  
                  <div className="mb-2">
                    <div className="d-flex align-items-center mb-1">
                      <div className="me-2">
                        {[...Array(5)].map((_, i) => (
                          <FaStar
                            key={i}
                            className={i < Math.floor(product.rating) ? 'text-warning' : 'text-muted'}
                            size={12}
                          />
                        ))}
                      </div>
                      <small className="text-muted">
                        {product.rating} ({product.reviewCount} reviews)
                      </small>
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h5 className="text-primary mb-0">${product.price}</h5>
                      <small className="text-muted">{product.currency}</small>
                    </div>
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => handleBuyNow(product)}
                      className="d-flex align-items-center"
                    >
                      <FaExternalLinkAlt className="me-1" />
                      Buy Now
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))
        )}
      </Row>

      <Row className="mt-4">
        <Col>
          <Card className="bg-light">
            <Card.Body className="text-center">
              <h6>About Our Store</h6>
              <p className="text-muted mb-0">
                We partner with Amazon to provide you with quality fitness products. 
                All purchases are processed securely through Amazon's platform.
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Store;
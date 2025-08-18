import React, { useState } from 'react';
import { Container, Row, Col, Card, Badge, Form, Button } from 'react-bootstrap';
import { FaPlay, FaYoutube, FaClock, FaHeart } from 'react-icons/fa';

const Videos = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const videoCategories = [
    { value: 'all', label: 'All Videos' },
    { value: 'cardio', label: 'Cardio' },
    { value: 'strength', label: 'Strength Training' },
    { value: 'yoga', label: 'Yoga' },
    { value: '6 pack', label: '6 pack' },
    { value: 'cheast', label: 'cheast' },
    { value: 'beginner', label: 'beginner' },
    { value: 'advanced', label: 'Advanced' }
  ];

  const workoutVideos = [
    {
      id: 1,
      title: "Full Body Cardio Workout",
      category: "cardio",
      duration: "20 min",
      difficulty: "Intermediate",
      videoId: "M0uO8X3_tEA",
      description: "High-intensity cardio workout targeting all major muscle groups",
      tags: ["cardio", "full body", "intermediate"]
    },
    {
      id: 2,
      title: "Beginner Yoga Flow",
      category: "yoga",
      duration: "30 min",
      difficulty: "Beginner",
      videoId: "dAqQqmaI9vY",
      description: "Gentle yoga flow perfect for beginners",
      tags: ["yoga", "beginner", "flexibility"]
    },
    {
      id: 3,
      title: "Strength Training Basics",
      category: "strength",
      duration: "21 min",
      difficulty: "Beginner",
      videoId: "RSxBqqYRTNY",
      description: "Learn proper form for basic strength exercises",
      tags: ["strength", "beginner", "form"]
    },
    {
      id: 4,
      title: "Cheast Workout",
      category: "cheast",
      duration: "13 min",
      difficulty: "Advanced",
      videoId: "qwx1VV9vV1A",
      description: "High-intensity interval training for advanced fitness levels",
      tags: ["cheast", "advanced", "cardio"]
    },
    {
      id: 5,
      title: "6 Pack Workout",
      category: "6 pack",
      duration: "8 min",
      difficulty: "Intermediate",
      videoId: "TIMghHu6QFU",
      description: "Focus on core strength and stability",
      tags: ["6 pack", "core", "intermediate"]
    },
    {
      id: 6,
      title: "Morning Cardio Boost",
      category: "beginner",
      duration: "20 min",
      difficulty: "Beginner",
      videoId: "-hSma-BRzoo",
      description: "Quick morning cardio to start your day right",
      tags: ["cardio", "morning", "beginner"]
    }
  ];

  const filteredVideos = selectedCategory === 'all' 
    ? workoutVideos 
    : workoutVideos.filter(video => video.category === selectedCategory);

  const getDifficultyColor = (difficulty) => {
    switch (difficulty.toLowerCase()) {
      case 'beginner': return 'success';
      case 'intermediate': return 'warning';
      case 'advanced': return 'danger';
      default: return 'secondary';
    }
  };

  return (
    <Container className="mt-4">
      <Row className="mb-4">
        <Col>
          <h2 className="text-danger">
            <FaYoutube className="me-2" />
            Workout Videos
          </h2>
          <p className="text-muted">Discover workout videos to enhance your fitness routine</p>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col>
          <Form.Select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-auto"
          >
            {videoCategories.map(category => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </Form.Select>
        </Col>
      </Row>

      <Row>
        {filteredVideos.map((video) => (
          <Col key={video.id} lg={6} className="mb-4">
            <Card className="h-100 shadow-sm video-card">
              <div className="position-relative">
                <Card.Img
                  variant="top"
                  src={`https://img.youtube.com/vi/${video.videoId}/maxresdefault.jpg`}
                  alt={video.title}
                  className="video-thumbnail"
                />
                <div className="video-overlay">
                  <Button
                    variant="danger"
                    size="lg"
                    className="play-button"
                    onClick={() => window.open(`https://www.youtube.com/watch?v=${video.videoId}`, '_blank')}
                  >
                    <FaPlay />
                  </Button>
                </div>
                <Badge 
                  bg={getDifficultyColor(video.difficulty)} 
                  className="position-absolute top-0 end-0 m-2"
                >
                  {video.difficulty}
                </Badge>
              </div>
              <Card.Body>
                <Card.Title className="h6">{video.title}</Card.Title>
                <Card.Text className="text-muted small">
                  {video.description}
                </Card.Text>
                
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <div className="d-flex align-items-center">
                    <FaClock className="text-muted me-1" size={12} />
                    <small className="text-muted">{video.duration}</small>
                  </div>
                  <Badge bg="primary">{video.category}</Badge>
                </div>

                <div className="d-flex flex-wrap gap-1">
                  {video.tags.map((tag, index) => (
                    <Badge key={index} bg="light" text="dark" className="small">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </Card.Body>
              <Card.Footer className="bg-transparent">
                <Button
                  variant="outline-danger"
                  size="sm"
                  className="w-100"
                  onClick={() => window.open(`https://www.youtube.com/watch?v=${video.videoId}`, '_blank')}
                >
                  <FaYoutube className="me-2" />
                  Watch on YouTube
                </Button>
              </Card.Footer>
            </Card>
          </Col>
        ))}
      </Row>

      {filteredVideos.length === 0 && (
        <Row>
          <Col>
            <Card className="text-center">
              <Card.Body>
                <h5>No videos found</h5>
                <p className="text-muted">Try selecting a different category</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      <Row className="mt-4">
        <Col>
          <Card className="bg-light">
            <Card.Body>
              <h6>Workout Video Tips</h6>
              <ul className="mb-0">
                <li>Always warm up before starting any workout</li>
                <li>Listen to your body and modify exercises as needed</li>
                <li>Stay hydrated throughout your workout</li>
                <li>Focus on proper form over speed or intensity</li>
                <li>Don't forget to cool down and stretch after</li>
              </ul>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Videos; 
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar, Nav, Container, Button, Dropdown } from 'react-bootstrap';
import { FaBars, FaUser, FaSignOutAlt, FaCog } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

const NavigationBar = ({ onMenuClick }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <Navbar bg="white" expand="lg" className="shadow-sm">
      <Container fluid>
        <Button
          variant="link"
          className="d-lg-none me-2"
          onClick={onMenuClick}
          style={{ border: 'none', padding: 0 }}
        >
          <FaBars size={20} />
        </Button>

        <Navbar.Brand as={Link} to="/" className="me-auto">
          <span className="text-primary fw-bold">FitStack</span>
        </Navbar.Brand>

        <Nav className="ms-auto">
          <Dropdown show={showDropdown} onToggle={setShowDropdown}>
            <Dropdown.Toggle
              variant="link"
              className="text-decoration-none d-flex align-items-center"
              style={{ border: 'none', padding: '8px 12px' }}
            >
              <div className="d-flex align-items-center">
                <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center me-2" 
                     style={{ width: '32px', height: '32px' }}>
                  <FaUser className="text-white" size={14} />
                </div>
                <span className="text-dark fw-medium">
                  {user?.profile?.firstName || user?.username || 'User'}
                </span>
              </div>
            </Dropdown.Toggle>

            <Dropdown.Menu className="shadow border-0" style={{ minWidth: '200px' }}>
              <Dropdown.Header className="fw-bold">
                {user?.profile?.firstName && user?.profile?.lastName 
                  ? `${user.profile.firstName} ${user.profile.lastName}`
                  : user?.username
                }
              </Dropdown.Header>
              
              <Dropdown.Divider />
              
              <Dropdown.Item as={Link} to="/profile" className="d-flex align-items-center">
                <FaCog className="me-2" />
                Profile Settings
              </Dropdown.Item>
              
              {isAdmin() && (
                <>
                  <Dropdown.Divider />
                  <Dropdown.Header className="text-muted small">Admin</Dropdown.Header>
                  <Dropdown.Item as={Link} to="/admin" className="d-flex align-items-center">
                    <FaCog className="me-2" />
                    Admin Dashboard
                  </Dropdown.Item>
                </>
              )}
              
              <Dropdown.Divider />
              
              <Dropdown.Item 
                onClick={handleLogout}
                className="d-flex align-items-center text-danger"
              >
                <FaSignOutAlt className="me-2" />
                Logout
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </Nav>
      </Container>
    </Navbar>
  );
};

export default NavigationBar; 
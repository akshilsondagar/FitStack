import React from 'react';
import { Spinner } from 'react-bootstrap';

const Loader = ({ size = 'md', variant = 'primary', text = 'Loading...' }) => {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center my-4">
      <Spinner
        animation="border"
        role="status"
        variant={variant}
        className={`spinner-${size}`}
      >
        <span className="visually-hidden">{text}</span>
      </Spinner>
      <p className="mt-2 text-muted">{text}</p>
    </div>
  );
};

export default Loader;
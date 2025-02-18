// Notification.js
import React, { useEffect, useState } from 'react';
import './Notification.css';

function Notification({ message, onClose, autoClose = true, duration = 3000 }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const showTimeout = setTimeout(() => setVisible(true), 10);
    let hideTimeout, removeTimeout;

    // Hide automatically if autoclose is true
    if (autoClose) {
      hideTimeout = setTimeout(() => setVisible(false), duration);
      removeTimeout = setTimeout(() => {
        if (onClose) onClose();
      }, duration + 400); // additional 400ms to let the hide animation finish
    }

    return () => {
      clearTimeout(showTimeout);
      if (hideTimeout) clearTimeout(hideTimeout);
      if (removeTimeout) clearTimeout(removeTimeout);
    };
  }, [autoClose, duration, onClose]);

  const handleClose = () => {
    setVisible(false);
    setTimeout(() => {
      if (onClose) onClose();
    }, 400);
  };

  return (
    <div className={`notification ${visible ? 'show' : ''}`}>
      <span>{message}</span>
      <button onClick={handleClose} className="close-btn">&times;</button>
    </div>
  );
}

export default Notification;

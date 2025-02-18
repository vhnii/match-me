// NotificationProvider.js
import React, { createContext, useState, useContext, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Notification from '../components/Notification';
import '../components/Notification.css';

const NotificationContext = createContext();

export function useNotification() {
  return useContext(NotificationContext);
}

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const location = useLocation();

  // Clear notifications on route change
  useEffect(() => {
    setNotifications([]);
  }, [location.pathname]);

  const addNotification = (message, options) => {
    const id = Date.now(); // unique id
    setNotifications((prev) => [...prev, { id, message, ...options }]);
  };

  const removeNotification = (id) => {
    setNotifications((prev) => prev.filter((notif) => notif.id !== id));
  };

  return (
    <NotificationContext.Provider value={{ addNotification }}>
      {children}
      <div id="notification-container">
        {notifications.map((notif) => (
          <Notification
            key={notif.id}
            message={notif.message}
            onClose={() => removeNotification(notif.id)}
            autoClose={notif.autoClose}
            duration={notif.duration}
          />
        ))}
      </div>
    </NotificationContext.Provider>
  );
}

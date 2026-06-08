//components/utils/notification/NotificationsContainer.js
import React from 'react';
import Notification from './Notification';

const NotificationsContainer = ({ notifications, removeNotification }) => {
  return (
    <div className="notifications-container">
      {notifications.map((notif) => (
        <Notification
          key={notif.id}
          id={notif.id}
          message={notif.message}
          removeNotification={removeNotification}
        />
      ))}
    </div>
  );
};
export default NotificationsContainer;
  
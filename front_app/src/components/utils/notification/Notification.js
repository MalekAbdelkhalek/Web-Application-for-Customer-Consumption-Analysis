//components/utils/notification/Notification.js
import React from "react";

const Notification = ({ id, message, removeNotification }) => {
  if (!message) return null;
  return (
    <div className="notification">
      <span>{message}</span>
      <button onClick={() => removeNotification(id)}>✖</button>
    </div>
  );
};

export default Notification;
 
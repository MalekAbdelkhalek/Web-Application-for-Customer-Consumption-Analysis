//components/utils/bars/Snackbar.js
import React from 'react';
const Snackbar = ({ message }) => {
  if (!message) return null;
  return <div className="snackbar">{message}</div>;
};

export default Snackbar;
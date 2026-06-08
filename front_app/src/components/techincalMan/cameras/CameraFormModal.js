//components/techincalMan/cameras/CameraFormModal.js
import React, { useState } from 'react';
import { useTranslation } from "react-i18next";

const types = [
  'IP',
  'RTSP',
  'HTTP',
];

const CameraFormModal = ({ onAdd, onClose, error }) => {
  const { t } = useTranslation();
  const [newCamera, setNewCamera] = useState({
    name: '',
    location: '',
    camera_type: types[0], 
    ip_address: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewCamera((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    if (!newCamera.name || !newCamera.location || !newCamera.camera_type || !newCamera.ip_address) {
      console.log(newCamera)
      alert('Please fill in all fields.');
      return;
    }
    onAdd(newCamera);
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>{t("cameras.addNewCameraTitle")}</h3>
        {error && <p className="error-message" style={{ color: 'red' }}>{error}</p>}
        <label>{t("cameras.cameraNameLabel")}</label>
        <input name="name" value={newCamera.name} onChange={handleChange} />
        <label>{t("cameras.locationLabel")}</label>
        <input name="location" value={newCamera.location} onChange={handleChange} />
        <label>{t("cameras.cameraTypeLabel")}</label>
        <select
          name="camera_type" 
          value={newCamera.camera_type || ''} // Fallback to empty string if null
          onChange={handleChange}
        >
          {types.map((type, i) => (
            <option key={i} value={type}>{type}</option>
          ))}
        </select>
        <label>{t("cameras.ipAddressLabel")}</label>
        <input name="ip_address"  value={newCamera.ip_address} onChange={handleChange} />
        <div className="modal-actions">
          <button onClick={handleSubmit} data-testid="add-camera-submit">{t("buttons.add")}</button>
          <button onClick={onClose}>{t("buttons.cancel")}</button>
        </div>
      </div>
    </div>
  );
};

export default CameraFormModal;

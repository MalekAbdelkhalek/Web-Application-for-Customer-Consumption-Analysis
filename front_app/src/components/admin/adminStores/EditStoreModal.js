//components/admin/adminStores/EditStoreModal.js
import React, { useState, useEffect } from 'react';
import { useTranslation } from "react-i18next";


const EditStoreModal = ({ editData, onSave, onClose, error }) => {
  const { t } = useTranslation();
  const [data, setData] = useState(editData);

  useEffect(() => {
    setData(editData);
  }, [editData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  }; 

  const handleSubmit = () => {
    onSave(data);
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>{t("stores.editStoreTitle")}</h3>
        {error && <p className="error-message" style={{ color: "red" }}>{error}</p>}
        
        <label>{t("stores.storeNameLabel")}</label>
        <input name="name" value={data.name} onChange={handleChange} />
        
        <label>{t("stores.locationLabel")}</label>
        <input name="location" value={data.location} onChange={handleChange} />
        
        <label>{t("stores.headLabel")}</label>
        <input name="head" value={data.head} onChange={handleChange} />
        
        <label>{t("stores.headEmailLabel")}</label>
        <input name="head_email" value={data.head_email} onChange={handleChange} />
        
        <div className="modal-actions">
          <button onClick={handleSubmit}>{t("buttons.save")}</button>
          <button onClick={onClose}>{t("buttons.cancel")}</button>
        </div>
      </div>
    </div>
  );
};

export default EditStoreModal;

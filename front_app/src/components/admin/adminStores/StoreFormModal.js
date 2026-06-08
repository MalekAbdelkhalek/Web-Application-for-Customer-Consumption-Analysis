//components/admin/adminStores/StoreFormModal.js
import React, { useState } from 'react';
import { useTranslation } from "react-i18next";

const StoreFormModal = ({ onAdd, onClose, error }) => {
  const { t } = useTranslation();
  const [newStore, setNewStore] = useState({
    name: '',
    location: '',
    head_email: '',
    head: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewStore((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    if (!newStore.name || !newStore.location || !newStore.head_email || !newStore.head) {
      alert('Please fill in all fields.');
      return;
    }
    onAdd(newStore);
  };

  return (
    <div className="modal-overlay"> 
      <div className="modal">
        <h3>{t("stores.addNewStoreTitle")}</h3>
        {error && <p className="error-message" style={{ color: 'red' }}>{error}</p>}
        <label>{t("stores.storeNameLabel")}</label>
        <input name="name" value={newStore.name} onChange={handleChange} />
        <label>{t("stores.locationLabel")}</label>
        <input name="location" value={newStore.location} onChange={handleChange} />
        <label>{t("stores.headLabel")}</label>
        <input name="head" value={newStore.head} onChange={handleChange} />
        <label>{t("stores.headEmailLabel")}</label>
        <input name="head_email" type="email" value={newStore.head_email} onChange={handleChange} />
        <div className="modal-actions">
          <button onClick={handleSubmit} data-testid="add-store-submit">{t("buttons.add")}</button>
          <button onClick={onClose}>{t("buttons.cancel")}</button>
        </div>
      </div>
    </div>
  );
};

export default StoreFormModal;

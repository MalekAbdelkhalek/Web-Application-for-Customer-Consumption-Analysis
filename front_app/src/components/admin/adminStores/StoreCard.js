//components/admin/adminStores/StoreCard.js
import React from 'react';
import { FaEdit, FaTrash } from 'react-icons/fa';
import { useTranslation } from "react-i18next";

const StoreCard = ({ store, onEdit, onDelete, onInvite }) => {
  const { t } = useTranslation();
  return (
    <div className="store-card" style={{ backgroundColor: '#e0e0e0' }}>
      <strong className="store-name">{store.name}</strong>
      <div className="store-detail">
        <span className="label">📍</span>
        <span className="value">{store.location}</span>
      </div>
      <div className="store-detail">
        <span className="label">👤</span> 
        <span className="value">{store.head}</span>
      </div>
      <hr />
      <div className="store-detail">
        <span className="value">{store.head_email}</span>
      </div>
      <hr />
      <div className="card-actions">
        <span className="invite" onClick={onInvite}>{t("buttons.sendInvitation")}</span>
        <div className="icon-group">
          <FaEdit className="icon" color="#006e09" onClick={onEdit} />
          <FaTrash className="icon" color="#890000ff" onClick={onDelete} />
        </div>
      </div>
    </div>
  );
};

export default StoreCard;
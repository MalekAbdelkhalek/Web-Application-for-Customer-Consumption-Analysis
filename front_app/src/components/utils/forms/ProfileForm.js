//components/utils/forms/ProfileForm.js
import React from 'react';
import { FaEdit } from 'react-icons/fa';
import { useLocation } from 'react-router-dom';
import { useTranslation } from "react-i18next";

const ProfileForm = ({
  tempData,
  isEditing,
  handleChange,
  handleEdit,
  handleSave,
  handleCancel
}) => { 
  const { t } = useTranslation(); 
  const location = useLocation();
  const isAdminPath = location.pathname.includes('/admin');
  return (
    <div className="profile-card"> 
      <h2>{t("profileForm.personalInformation")}</h2>
      <div className="form-grid">
        <div><label>{t("profileForm.firstName")}</label><input name="first_name" value={tempData.first_name} onChange={handleChange} disabled={!isEditing} /></div>
        <div><label>{t("profileForm.lastName")}</label><input name="last_name" value={tempData.last_name} onChange={handleChange} disabled={!isEditing} /></div>
        <div><label>{t("profileForm.phoneNumber")}</label><input name="phone_number" value={tempData.phone_number} onChange={handleChange} disabled={!isEditing} /></div>
        <div><label>{t("profileForm.email")}</label><input value={tempData.email} disabled /></div>
        {isAdminPath && (
        <div><label>{t("profileForm.profession")}</label><input name="profession" value={tempData.profession} onChange={handleChange} disabled={!isEditing} /></div>
        )}
      </div>

      {!isEditing ? (
        <div className="edit-icon" onClick={handleEdit}><FaEdit size={40} /></div>
      ) : (
        <div className="actions">
          <button className="save-btn" onClick={handleSave}>{t("buttons.save")}</button>
          <button className="cancel-btn" onClick={handleCancel}>{t("buttons.cancel")}</button>
        </div>
      )}
    </div>
  );
};

export default ProfileForm;

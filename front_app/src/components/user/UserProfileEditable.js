//components/user/UserProfileEditable.js
import React, { useState } from 'react';
import { useUserProfile } from '../../hooks/userHooks/useUserProfile';
import ProfileForm from '../utils/forms/ProfileForm';
import Snackbar from '../utils/bars/Snackbar';
import { useLocation } from 'react-router-dom';

const UserProfileEditable = () => {
  const {
    formData,
    tempData,
    setTempData,
    updateProfile, 
    snackbar,
  } = useUserProfile(); 
  const [isEditing, setIsEditing] = useState(false);
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setTempData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEdit = () => setIsEditing(true);
  const handleCancel = () => {
    setTempData({ ...formData });
    setIsEditing(false);
  };

  const handleSave = async () => {
    await updateProfile();
    setIsEditing(false);
  };

  const location = useLocation();
  const isTechManPath = location.pathname.includes('/technicalManager');

  return (
    <div className="layout">
      <main className={isTechManPath ? "profile-content-tech" : "profile-content"}>
        <ProfileForm
          tempData={tempData}
          isEditing={isEditing}
          handleChange={handleChange}
          handleEdit={handleEdit}
          handleCancel={handleCancel}
          handleSave={handleSave}
        />
      </main>

      <Snackbar message={snackbar} />
    </div>
  );
};

export default UserProfileEditable;

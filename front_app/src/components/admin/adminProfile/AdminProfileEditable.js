//components/admin/adminProfile/AdminProfileEditable.js
import React, { useState } from 'react';
import { useAdminProfile } from '../../../hooks/adminHooks/useAdminProfile';
import ProfileForm from '../../utils/forms/ProfileForm';
import Snackbar from '../../utils/bars/Snackbar';
const AdminProfileEditable = () => {
  const {
    formData,
    tempData,
    setTempData,
    updateProfile,
    snackbar,
  } = useAdminProfile();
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

  return (
    <div className="layout">
      <main className="profile-content">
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

export default AdminProfileEditable;

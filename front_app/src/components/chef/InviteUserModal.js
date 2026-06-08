//components/chef/InviteUserModal.js
import React, { useState } from 'react';
import { useUserManagement } from '../../hooks/chefHooks/useUserManagement';
import { useTranslation } from "react-i18next";

const roles = [
  'Data Consultant',
  'Technical Manager',
  'Marketing Manager',
];

const InviteUserModal = ({ onClose, error }) => {
  const { t } = useTranslation();
  const [sending, setSending] = useState(false);
  const [newUser, setNewUser] = useState({
    email: '',
    role: roles[0]
  }); 

  const { sendUserInvite } = useUserManagement(); 

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewUser(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => { 
    if (!newUser.email || !newUser.role) {
      alert('Please fill in all fields.');
      return;
    }
    setSending(true);
    try {
      console.log("Sending:", newUser);
      const success = await sendUserInvite(newUser);
      if (success) onClose();
    } catch (err) {
      console.error('Invite failed:', err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>{t("users.inviteNewUser")}</h3>
        {error && <p className="error-message" style={{ color: 'red' }}>{error}</p>}
        <label>{t("users.userEmailLabel")}</label>
        <input name="email" value={newUser.email} onChange={handleChange} />
        
        <label>{t("users.roleLabel")}</label>
        <select name="role" value={newUser.role} onChange={handleChange}>
          {roles.map((role, i) => (
            <option key={i} value={role}>{role}</option>
          ))}
        </select>

        <div className="modal-actions">
          <button onClick={handleSubmit} disabled={sending}>
            {sending ? t("buttons.sending") : t("buttons.invite")}
          </button>
          <button onClick={onClose}>{t("buttons.cancel")}</button>
        </div>
      </div>
    </div>
  );
};

export default InviteUserModal;

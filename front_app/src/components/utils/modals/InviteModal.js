//components/utils/modals/InviteModal.js
import React, { useState } from 'react';
import useAdminStores from '../../../hooks/adminHooks/useAdminStores';
import { useUserManagement } from '../../../hooks/chefHooks/useUserManagement';
import { useLocation } from 'react-router-dom';
import { useTranslation } from "react-i18next";

const InviteModal = ({ inviteData, onCancel, onSuccess }) => {
  const { t } = useTranslation();
  const [sending, setSending,] = useState(false);
  const location = useLocation();
  const isAdminPath = location.pathname.includes('/admin');

  const {
    sendInvite,
  } = useAdminStores(isAdminPath);
  const {
    sendUserInvite,
  } = useUserManagement(!isAdminPath);
  const handleConfirmInvite = async () => {
    if (!inviteData) return;
    setSending(true);
    try {
      if (isAdminPath) { 
        await sendInvite(inviteData);
      } else {
        // Create a new object with only the required fields
        const userInviteData = {
          email: inviteData.email,
          role: inviteData.role,
          location_name: inviteData.location_name, 
          store_name: inviteData.store_name       
        };   
        console.log("Sending user invite with data:", userInviteData);
        await sendUserInvite(userInviteData);
      }
      onSuccess(); // Trigger success callback
    } catch (error) {
      console.error('Invite failed:', error);
    } finally {
      setSending(false);
      onCancel();
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal invite-modal">
        <h3>{t("users.confirmInvitation")}</h3>
        <p>
          {t("users.invitePart1")}{' '}
          <strong>
            {!isAdminPath ? `${inviteData.first_name} ${inviteData.last_name}` : inviteData.head}
          </strong>{' '}
          {t("users.invitePart2")}{' '}
          <strong>
            {!isAdminPath ? inviteData.email : inviteData.head_email}
          </strong>.
        </p>
        <div className="modal-actions">
          <button onClick={handleConfirmInvite} disabled={sending}>
            {sending ? t("buttons.sending") : t("buttons.confirm")}
          </button>
          <button onClick={onCancel}>{t("buttons.cancel")}</button>
        </div>
      </div>
    </div>
  );
};

export default InviteModal;

//components/utils/expired/InviteExpired.js
import React from 'react';
import { useTranslation } from "react-i18next";

const InviteExpired = () => {
  const { t } = useTranslation();
  return (
    <div className="session-expired-overlay">
      <div className="session-expired-box">
        <h2>{t("expired.invitationExpired")}</h2>
        <p>{t("expired.TheInvitationHasExpired")}</p>
      </div>
    </div>
  );
};
export default InviteExpired;

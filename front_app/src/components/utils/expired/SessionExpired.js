//components/utils/expired/SessionExpired.js
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from "react-i18next";


const SessionExpired = () => { 
  const navigate = useNavigate();
  const location = useLocation();
  const isAdminPath = location.pathname.includes('/admin');
  const { t } = useTranslation();
  const goBackToLogin=()=>{
    if (isAdminPath) navigate('/login')
    else {
      const invite_token = localStorage.getItem('invite_token');
      navigate(`/login/?token=${invite_token}`);
      }
    localStorage.removeItem('invite_token');
  }
  return (
    <div className="session-expired-overlay">
      <div className="session-expired-box">
        <h2>{t("expired.sessionExpired")}</h2>
        <p>{t("expired.yourSessionHasExpired")}</p>
        <button onClick={() => goBackToLogin()}>{t("expired.goToLogin")}</button>
      </div>
    </div>
  );
};

export default SessionExpired;

//components/login/ForgotPasswordForm.js
import React from 'react';
import { useTranslation } from "react-i18next";

const ForgotPasswordForm = ({
  email,
  onEmailChange,
  onSendCode,
  onBack
}) => {
  const { t } = useTranslation(); 
  return (
    <div className="forgot-form"> 
      <input
        name= "forgotEmail"
        type="email"
        placeholder={t("loginPage.emailPlaceholder")}
        value={email}
        onChange={onEmailChange}
        required
      />
      <p className="go-back" onClick={onBack}>
        ← {t("loginPage.GoBackToLogin")}
      </p>
      <button onClick={onSendCode}>{t("loginPage.sendCodebutton")}</button>
    </div>
  );
};

export default ForgotPasswordForm;

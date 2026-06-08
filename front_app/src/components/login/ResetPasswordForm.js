// ✅ ResetPasswordForm.js
import React from 'react';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { useTranslation } from "react-i18next";

const ResetPasswordForm = ({
  newPassword,
  confirmPassword,
  showNewPassword,
  showConfirmPassword,
  passwordStrength,
  onNewPasswordChange,
  onConfirmPasswordChange, 
  onToggleNewPassword,
  onToggleConfirmPassword,
  onSubmit,
  onBack
}) => {
  const { t } = useTranslation(); 
  return (
    <div className="forgot-form">
      <div className="password-wrapper">
        <input
          name= "newPassword"
          type={showNewPassword ? 'text' : 'password'}
          placeholder={t("loginPage.newPassword")}
          value={newPassword}
          onChange={onNewPasswordChange}
          required
        />
        <span className="toggle-eye" onClick={onToggleNewPassword}>
          {showNewPassword ? <FaEyeSlash /> : <FaEye />}
        </span>
      </div>
      <div className="password-wrapper">
        <input
          name= "confirmPassword"
          type={showConfirmPassword ? 'text' : 'password'}
          placeholder={t("loginPage.confirmPassword")}
          value={confirmPassword}
          onChange={onConfirmPasswordChange}
          required
        />
        <span className="toggle-eye" onClick={onToggleConfirmPassword}>
          {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
        </span>
      </div>
      {passwordStrength && (
        <p style={{ color: passwordStrength === 'strong' ? 'green' : 'orange', fontSize: '0.9em' }}>
          {t("loginPage.passwordIs")} {t(`password.${passwordStrength}`)}
        </p>
      )}
      <p className="go-back" onClick={onBack}>
        ← {t("loginPage.GoBackToLogin")}
      </p>
      <button onClick={onSubmit}>{t("loginPage.changePassword")}</button>
    </div>
  );
};

export default ResetPasswordForm;
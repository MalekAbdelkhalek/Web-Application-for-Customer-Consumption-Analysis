//components/login/LoginForm.js
import React from 'react';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { useTranslation } from "react-i18next";


const LoginForm = ({
  email,
  password,
  showPassword,
  onEmailChange,
  onPasswordChange,
  onTogglePassword, 
  onSubmit,
  onForgotPassword,
  navigate
}) => {
  const { t } = useTranslation(); 
  const token = new URLSearchParams(window.location.search).get('token');
  return (
    <>
      <input
        name="email"
        type="email"
        placeholder={t("loginPage.emailPlaceholder")}
        value={email}
        onChange={onEmailChange}
        disabled={!!token}
        required
      />
      <div className="password-wrapper">
        <input
          name="password"
          type={showPassword ? 'text' : 'password'}
          placeholder={t("loginPage.passwordPlaceholder")}
          value={password}
          onChange={onPasswordChange}
          required
        />
        <span className="toggle-eye" onClick={onTogglePassword}>
          {showPassword ? <FaEyeSlash /> : <FaEye />}
        </span>
      </div>
      <div className="login-links">
        {!token && (
        <p>
          {t("loginPage.DontHaveAnAccount")}{' '}
          <span className="link-action" onClick={() => navigate('/signup')}>
            {t("loginPage.CreateYourAdminAccount")}
          </span>
        </p>
        )}
        <p>
          <span className="link-action" onClick={onForgotPassword}>
            {t("loginPage.ForgotYourPassword")}
          </span>
        </p>
      </div>
      <button onClick={onSubmit}>{t("loginPage.sendCodebutton")}</button>
    </>
  );
};

export default LoginForm;
//loginPage.js
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthLogin } from '../hooks/useAuthLogin';
import { useAuthPassword } from '../hooks/useAuthPassword';
import LoginForm from '../components/login/LoginForm';
import ForgotPasswordForm from '../components/login/ForgotPasswordForm';
import ResetPasswordForm from '../components/login/ResetPasswordForm';
import CodeInput from '../components/utils/inputs/CodeInput';
import Snackbar from '../components/utils/bars/Snackbar';
import PDGImage from '../assets/images/PDG Login.png';
import magasin from '../assets/images/magasin logo.jpg'; 
import Logo from '../assets/images/Logo.png';
import InviteExpired from '../components/utils/expired/InviteExpired';
import { useTranslation } from "react-i18next";
import useExpired from '../hooks/useExpired';


const LoginPage = () => {
  // UI State
  const [step, setStep] = useState(1);
  const [forgotStep, setForgotStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { resetExpired } = useExpired();

  // Authentication Hooks
  const {
    loginState,
    snackbar: loginSnackbar,
    isExpired,
    updateLoginState,
    requestCode,
    verifyCode,
    resetLoginState,
  } = useAuthLogin();

  const {
    passwordState,
    snackbar: passwordSnackbar,
    updatePasswordState,
    checkNewPasswordStrength,
    sendForgotPasswordCode,
    verifyForgotPasswordCode,
    resetPassword,
    resetPasswordState,
  } = useAuthPassword();

  // Derived state
  const searchParams = new URLSearchParams(location.search);
  const hasToken = searchParams.has('token');
  // eslint-disable-next-line
  const { t, i18n } = useTranslation();
    const changeLanguage = (lang) => {
      i18n.changeLanguage(lang);
    };
  const title = hasToken ? t("loginPage.Login") : t("loginPage.AdminLogin");
  const snackbar = loginSnackbar || passwordSnackbar;
  const error = loginState.error || passwordState.error;
  const loading = loginState.loading || passwordState.loading;

  const resetAuthState = () => {
    resetLoginState();
    resetPasswordState();
  };

  // Event handlers
  const handleRequestCode = async () => {
    const success = await requestCode(loginState.email, loginState.password);
    if (success) setStep(2);
  };

  const handleVerifyCode = async () => {
    const role = await verifyCode(loginState.code); 
    if (role) {
      navigate(
      role === 'admin' ? '/admin/home' :
      role === 'Store Manager' ? '/manager/home' :
      role === 'Technical Manager' ? '/technicalManager/home' :
      '/'
    );

    }
  };

  const handleForgotPassword = () => {
    setForgotStep(1);
    setStep(0);
    updateLoginState({ error: '' });
    updatePasswordState({ error: '' });
  };

  const handleSendForgotCode = async () => {
    const success = await sendForgotPasswordCode(passwordState.forgotEmail);
    if (success) setForgotStep(2);
  };

  const handleVerifyForgotCode = async () => {
    const success = await verifyForgotPasswordCode(passwordState.forgotCode);
    if (success) setForgotStep(3);
  };

  const handleChangePassword = async () => {
    const success = await resetPassword(
      passwordState.newPassword, 
      passwordState.confirmPassword
    );
    if (success) reset();
  };

  const reset = () => {
    resetAuthState();
    setStep(1);
    setForgotStep(0);
  };

  // Effects
  useEffect(() => {
    // Reset expired state when login page loads
    resetExpired();
  }, [resetExpired]);

  if (isExpired) return <InviteExpired />;


  return (
    <div className="login-page">
      <div className="login-header"> 
        <img src={hasToken ? magasin : PDGImage} alt="Header" />
      </div>

      <div className="login-container">
        <form className="login-form" onSubmit={(e) => e.preventDefault()}>
          <div className="logo-image-container-auth token">
            <img src={Logo} alt="Logo" />
            <button
              type="button"
              className="lang-btn-auth"
              onClick={() => {
                if (i18n.language.startsWith('en')) changeLanguage('fr');
                else if (i18n.language.startsWith('fr')) changeLanguage('ar');
                else changeLanguage('en');
              }}
            >
              <span
                className={`fi fi-${
                  i18n.language.startsWith('en')
                    ? 'fr'
                    : i18n.language.startsWith('fr')
                    ? 'sa' // Saudi flag for Arabic
                    : 'gb'
                }`}
              />
              <span className="lang-text">
                {i18n.language.startsWith('en')
                  ? 'Français'
                  : i18n.language.startsWith('fr')
                  ? 'العربية' 
                  : 'English'}
              </span>
            </button>
          </div>
          <h2>{title}</h2>
          {error && <p className="error-message" style={{ color: 'red' }}>{error}</p>}

          {/* Login Step 1 - Email/Password */}
          {step === 1 && (
            <LoginForm
              email={loginState.email}
              password={loginState.password}
              showPassword={showPassword}
              onEmailChange={(e) => updateLoginState({ email: e.target.value })}
              onPasswordChange={(e) => updateLoginState({ password: e.target.value })}
              onTogglePassword={() => setShowPassword(!showPassword)}
              onSubmit={handleRequestCode}
              onForgotPassword={handleForgotPassword}
              navigate={navigate}
            />
          )}

          {/* Login Step 2 - Verification Code */}
          {step === 2 && (
            <>
              <p>{t("loginPage.CodeSenTo")} <strong>{loginState.email}</strong></p>
              <CodeInput 
                code={loginState.code} 
                setCode={(code) => updateLoginState({ code })} 
                idPrefix="login-code-input" 
              />
              <p>
                {t("loginPage.DidntReceiveCode")}{' '}
                <span className="resend-link" onClick={handleRequestCode}>{t("loginPage.ResendCodeButton")}</span>
              </p>
              <button onClick={handleVerifyCode}>{t("loginPage.VerifyCodeLogin")}</button>
            </>
          )}

          {/* Forgot Password Step 1 - Email */}
          {forgotStep === 1 && (
            <ForgotPasswordForm
              email={passwordState.forgotEmail}
              onEmailChange={(e) => updatePasswordState({ forgotEmail: e.target.value })}
              onSendCode={handleSendForgotCode}
              onBack={reset}
            />
          )}

          {/* Forgot Password Step 2 - Verification Code */}
          {forgotStep === 2 && (
            <>
              <p>{t("loginPage.CodeSenTo")} <strong>{passwordState.forgotEmail}</strong></p>
              <CodeInput 
                code={passwordState.forgotCode} 
                setCode={(code) => updatePasswordState({ forgotCode: code })} 
                idPrefix="forgot-code-input" 
              />
              <p>
                {t("loginPage.DidntReceiveCode")}{' '}
                <span className="resend-link" onClick={handleSendForgotCode}>{t("loginPage.ResendCodeButton")}</span>
              </p>
              <p className="go-back" onClick={reset}>← {t("loginPage.GoBackToLogin")}</p>
              <button onClick={handleVerifyForgotCode}>{t("loginPage.VerifyCode")}</button>
            </>
          )}

          {/* Forgot Password Step 3 - New Password */}
          {forgotStep === 3 && (
            <ResetPasswordForm
              newPassword={passwordState.newPassword}
              confirmPassword={passwordState.confirmPassword}
              showNewPassword={showNewPassword}
              showConfirmPassword={showConfirmPassword}
              passwordStrength={passwordState.passwordStrength}
              onNewPasswordChange={(e) => {
                updatePasswordState({ newPassword: e.target.value });
                checkNewPasswordStrength(e.target.value);
              }}
              onConfirmPasswordChange={(e) => updatePasswordState({ confirmPassword: e.target.value })}
              onToggleNewPassword={() => setShowNewPassword(!showNewPassword)}
              onToggleConfirmPassword={() => setShowConfirmPassword(!showConfirmPassword)}
              onSubmit={handleChangePassword}
              onBack={reset}
            />
          )}
        </form>

        {loading && (
          <div className="loading-overlay">
            <div className="spinner"></div>
          </div>
        )}
      </div>

      <Snackbar message={snackbar} /> 
    </div>
  );
};

export default LoginPage;
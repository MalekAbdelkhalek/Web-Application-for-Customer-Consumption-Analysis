//signupPage.js
import React, { useEffect, useState } from 'react';
import SignupForm from '../components/signup/SignupForm';
import CodeInput from '../components/utils/inputs/CodeInput';
import Snackbar from '../components/utils/bars/Snackbar';
import Logo from '../assets/images/Logo.png';
import PDGImage from '../assets/images/PDG de Magasin.png';
import StoreImage from '../assets/images/magasin.jpg';
import { useAuthSignup } from '../hooks/useAuthSignup';
import InviteExpired from '../components/utils/expired/InviteExpired';
import { useTranslation } from "react-i18next";
import { useLocation } from 'react-router-dom';


const SignupPage = () => {
  const {
    signupState,
    snackbar,
    isExpired,
    handleChange,
    checkPasswordStrength,
    requestCode,
    verifySignupCode,
    handleCodeChange,
    handleCodeKeyDown,
    togglePasswordVisibility,
    toggleConfirmPasswordVisibility,
    updateSignupState,
  } = useAuthSignup();

  const loading = signupState.loading
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const hasToken = searchParams.has('token');
  // eslint-disable-next-line
  const { t, i18n } = useTranslation();
    const changeLanguage = (lang) => {
      i18n.changeLanguage(lang);
    };

  const [title, setTitle] = useState("");

  useEffect(() => {
    if (hasToken) {
      setTitle(t("signUpPage.signUp"));
    } else {
      setTitle(t("signUpPage.adminSignup"));
    }
  }, [i18n.language, hasToken, t]); // 🔑 depend on language + hasToken

  if (isExpired) return <InviteExpired />;

  return ( 
    <div className="signup-wrapper">
      <div className="signup-form-container"> 
        <form
          className="signup-form"
          onSubmit={(e) => {
            e.preventDefault();
            signupState.step === 1 ? requestCode() : verifySignupCode();
          }}
        >
          <div className="logo-image-container-auth">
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
          {signupState.error && <p className="error-message">{signupState.error}</p>}

          {signupState.step === 1 ? (
            <SignupForm
              formData={signupState.formData}
              showPassword={signupState.showPassword} 
              showConfirmPassword={signupState.showConfirmPassword}
              passwordStrength={signupState.passwordStrength}
              onChange={handleChange}
              onTogglePassword={togglePasswordVisibility}
              onToggleConfirmPassword={toggleConfirmPasswordVisibility}
              onCheckStrength={(value) => checkPasswordStrength(value)}
            />
          ) : (
            <>
              <p className="code-sent">{t("signUpPage.CodeSenTo")} <b>{signupState.formData.email}</b></p>
              <CodeInput
                code={signupState.code}
                setCode={(code) => updateSignupState({ code })}
                idPrefix="signup-code-input"
                handleChange={handleCodeChange}
                handleKeyDown={handleCodeKeyDown}
              />
              <p className="resend-code-container">
                {t("signUpPage.DidntReceiveCode")}{' '}
                <span className="resend-code" onClick={requestCode}>
                  {t("signUpPage.ResendCodeButton")}
                </span>
              </p>
              <button type="submit">{t("signUpPage.VerifyCreateAccount")}</button>
            </>
          )}
        </form>
      </div>

      {!hasToken ? (
      <div className="signup-image-container">
        <img src={PDGImage} alt="PDG de Magasin" />
      </div>
      ):(
        <div className="signup-image-container">
          <img src={StoreImage} alt="Magasin" />
        </div>
      )}

      {signupState.loading && (
        <div className="loading-overlay">
          <div className="spinner"></div>
        </div>
      )}

      {loading && (
          <div className="loading-overlay">
            <div className="spinner"></div>
          </div>
        )}

      <Snackbar message={snackbar} />
    </div>
  );
};

export default SignupPage;
//components/signup/SignupForm.js
import { useState, useEffect } from 'react';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useTranslation } from "react-i18next";

const SignupForm = ({
  formData,
  showPassword,
  showConfirmPassword,
  passwordStrength,
  onChange,
  onTogglePassword,
  onToggleConfirmPassword, 
  onCheckStrength,
  onSubmit, 
}) => {
  const token = new URLSearchParams(window.location.search).get('token');
  const { t, i18n } = useTranslation(); 
  const [fileName, setFileName] = useState(null);

  const handleFileChange = (e) => {
    onChange(e); // keep syncing with parent formData
    const file = e.target.files[0];
    setFileName(file ? file.name : null);
  };
  
  return (
    <>
      <input 
        name="email" 
        type="email" 
        placeholder={t("signUpPage.emailPlaceholder")} 
        value={formData.email} 
        onChange={onChange}  
        required 
        disabled={!!token} // Disable field if token exists
      />
      <div className="form-row">
        <input name="first_name" type="text" placeholder={t("signUpPage.firstName")}  value={formData.first_name} onChange={onChange} required />
        <input name="last_name" type="text" placeholder={t("signUpPage.lastName")}  value={formData.last_name} onChange={onChange} required />
      </div>
      <input name="phone_number" type="tel" placeholder={t("signUpPage.phoneNumber")}  value={formData.phone_number} onChange={onChange} required />
      <input name="profession" type="text" placeholder={t("signUpPage.profession")}  value={formData.profession} onChange={onChange} required disabled={!!token}/>

      <div className="form-row password-row">
        <div className="password-field">
          <input
            name="password"
            type={showPassword ? 'text' : 'password'}
            placeholder={t("signUpPage.passwordPlaceholder")} 
            value={formData.password}
            onChange={(e) => {
              onChange(e);
              onCheckStrength(e.target.value);
            }}
            required
          />
          <span onClick={onTogglePassword} className="eye-icon">
            {showPassword ? <FaEyeSlash /> : <FaEye />}
          </span>
        </div>
        <div className="password-field">
          <input
            name="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            placeholder={t("signUpPage.confirmPassword")} 
            value={formData.confirmPassword}
            onChange={onChange}
            required
          />
          <span onClick={onToggleConfirmPassword} className="eye-icon">
            {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
          </span>
        </div>
      </div>

      {passwordStrength && (
        <p
          style={{
            color: passwordStrength === "strong" ? "green" : "orange",
            fontSize: "0.9em",
            marginTop: "-10px",
            marginBottom: "5px",
          }}
        >
          {t("signUpPage.passwordIs")} {t(`password.${passwordStrength}`)}
        </p>
      )}
      {!token && (
        <div className="custom-file-upload">
          <input
            id="photo"
            name="photo"
            type="file"
            accept="image/*"
            onChange={handleFileChange} // Use custom handler
            style={{ display: 'none' }} // Hide default input
          />
          <label htmlFor="photo" className="upload-label">
            <span>{t("signUpPage.iploadImage")} </span>
          </label>
          <span className="file-name">
            {fileName ? fileName : t("signUpPage.noImageSelected")}
          </span>
        </div>
      )}
      <button onClick={onSubmit}>{t("signUpPage.SendVerificationCode")} </button>
      {!token && (
      <p className="switch-link">
        {t("signUpPage.AlreadyHaveAnAccount")}  <Link to="/login">{t("signUpPage.Login")} </Link>
      </p>
      )}
    </>
  );
};

export default SignupForm;
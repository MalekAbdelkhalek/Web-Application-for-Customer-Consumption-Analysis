//components/utils/modals/ChangePasswordModal.js
import React, { useState } from 'react';
import { FaEye, FaEyeSlash, FaTimes, FaLock } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthPassword } from '../../../hooks/useAuthPassword';
import { useTranslation } from "react-i18next";

const ChangePasswordModal = ({ 
  isOpen, 
  onClose,
  onChangePassword,
  isLoading 
}) => {
  const { t } = useTranslation();
  const {
  passwordState,  // Destructure the error from hook
} = useAuthPassword();
  const [passwordRequirements, setPasswordRequirements] = useState({
    isValid: false,
  });
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const [error, setError] = useState('');
  const displayError = passwordState.error || error;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
    if (name === 'newPassword') {
      const strength = checkPasswordStrength(value);
      setPasswordRequirements(strength);
    }
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Clear previous errors
    setError('');
    
    // Frontend validation
    if (formData.newPassword !== formData.confirmPassword) {
      setError(t("errors.passwordsDontMatch"));
      return;
    } 
    
    if (!passwordRequirements.isValid) {
      setError(t("errors.passwordNotStrong"));
      return;
    }
    
    // Call the hook's function and check return value
    const success = await onChangePassword(
      formData.currentPassword,
      formData.newPassword,
      formData.confirmPassword
    );
    
    if (!success) {
      setError(t("errors.passwordIncorrect"));
      return; 
    }
    
    onClose();
  };
  const checkPasswordStrength = (password) => {
    const hasMinLength = password.length >= 8;
    const hasLowercase = /[a-z]/.test(password);
    const hasUppercase = /[A-Z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecialChar = /[^A-Za-z0-9]/.test(password);
    
    const strength = {
      isValid: hasMinLength && hasLowercase && hasUppercase && hasNumber && hasSpecialChar
    };
    
    return strength;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            className="password-modal"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="modal-header">
              <div className="icon-container">
                <FaLock className="lock-icon" />
              </div>
              <h2>{t("changePassword.changePasswordTitle")}</h2>
              <button className="close-btn" onClick={onClose}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label htmlFor="currentPassword">{t("changePassword.currentPassword")}</label>
                <div className="password-input-container">
                  <input
                    id="currentPassword"
                    type={showPasswords.current ? 'text' : 'password'}
                    name="currentPassword"
                    value={formData.currentPassword}
                    onChange={handleChange}
                    required
                    className="password-input"
                  />
                  <button 
                    type="button" 
                    className="toggle-password"
                    onClick={() => togglePasswordVisibility('current')}
                  >
                    {showPasswords.current ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div> 
              </div>

              <div className="input-group">
                <label htmlFor="newPassword">{t("changePassword.newPassword")}</label>
                <div className="password-input-container">
                  <input
                    id="newPassword"
                    type={showPasswords.new ? 'text' : 'password'}
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleChange}
                    required
                    className="password-input"
                  />
                  <button 
                    type="button" 
                    className="toggle-password"
                    onClick={() => togglePasswordVisibility('new')}
                  >
                    {showPasswords.new ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                <div className="password-strength">
                  <div 
                    className={`strength-bar ${formData.newPassword.length > 0 ? 'active' : ''} ${passwordRequirements.isValid ? 'strong' : 'weak'}`}
                  ></div>
                  <span className="strength-text">
                    {passwordRequirements.isValid ? t("password.strong") : t("password.weak")}
                  </span>
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="confirmPassword">{t("changePassword.confirmNewPassword")}</label>
                <div className="password-input-container">
                  <input
                    id="confirmPassword"
                    type={showPasswords.confirm ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    className="password-input"
                  />
                  <button 
                    type="button" 
                    className="toggle-password"
                    onClick={() => togglePasswordVisibility('confirm')}
                  >
                    {showPasswords.confirm ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              {displayError && (
                <motion.p 
                  className="error-message"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {displayError}
                </motion.p>
              )}

              <div className="modal-actions-CP">
                <button 
                  type="submit" 
                  className="submit-button"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="spinner"></span>
                  ) : t("buttons.changePassword")}
                </button>
                <button 
                  type="button" 
                  className="cancel-button"
                  onClick={onClose}
                  data-testid="close-btn"
                >
                  {t("buttons.cancel")}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ChangePasswordModal;
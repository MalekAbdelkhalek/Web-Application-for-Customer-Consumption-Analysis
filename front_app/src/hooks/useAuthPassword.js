import { useState } from 'react';
import { sendForgotCode, verifyForgotCode, changeForgotPassword, changePassword } from '../services/passwordService';
import { useTranslation } from "react-i18next";

export const useAuthPassword = () => {
  const { t } = useTranslation();
  const [passwordState, setPasswordState] = useState({
    forgotEmail: '',
    forgotCode: '',
    newPassword: '',
    passwordStrength: '',
    confirmPassword: '',
    currentPassword: '', 
    error: '',
    loading: false,
  });

  const [snackbar, setSnackbar] = useState('');
  const [passwordRequirements, setPasswordRequirements] = useState({
    isValid: false,
  });

 
  const updatePasswordState = (updates) => {
    setPasswordState(prev => ({ ...prev, ...updates }));
  };

  const checkNewPasswordStrength = (password) => {
    const strongRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

    const isValid = strongRegex.test(password);

    // store raw value for translation + validity flag
    updatePasswordState({
      passwordStrength: isValid ? "strong" : "weak",
    });

    setPasswordRequirements({ isValid });
  };

  const sendForgotPasswordCode = async (email) => {
    updatePasswordState({ loading: true, error: '' });
    try {
      await sendForgotCode(email);
      setSnackbar(t("snackbar.codeSent"));
      setTimeout(() => setSnackbar(''), 2000);
      updatePasswordState({ forgotEmail: email });
      return true;
    } catch (err) {
      const errorData = err.response?.data;
      console.log(err.response?.data)
      if(errorData?.error==="User with this email does not exist"){
        updatePasswordState({error: t("errors.userDoesntExist")});
      } else {
        updatePasswordState({error: t("errors.somethingWentWrong")});
      }
      return false;
    } finally {
      updatePasswordState({ loading: false });
    }
  };

  const verifyForgotPasswordCode = async (code) => {
    updatePasswordState({ loading: true, error: '' });
    try {
      await verifyForgotCode(passwordState.forgotEmail, code);
      updatePasswordState({ forgotCode: code });
      return true;
    } catch (err) {
      const errorData = err.response?.data;
      console.log(err.response?.data)
      if(errorData?.error==="Invalid code."){
        updatePasswordState({error: t("errors.invalidCode")});
      }else if (errorData?.error==="Code expired."){
        updatePasswordState({error: t("errors.codeExpired")});
      } else {
        updatePasswordState({error: t("errors.somethingWentWrong")});
      }
      return false;
    } finally {
      updatePasswordState({ loading: false });
    }
  };

  const resetPassword = async (newPassword, confirmPassword) => {
    updatePasswordState({ loading: true, error: '' });
    if (newPassword !== confirmPassword) {
      updatePasswordState({ error: t("errors.passwordsDontMatch"), loading: false });
      return false;
    }
    if (!passwordRequirements.isValid) {
      updatePasswordState({ error: t("errors.passwordNotStrong"), loading: false });
      return false;
    }
    try {
      await changeForgotPassword(passwordState.forgotEmail, newPassword);
      setSnackbar(t("snackbar.passwordChangedSuccessfully"));
      setTimeout(() => setSnackbar(''), 2000);
      return true;
    } catch (err) {
      updatePasswordState({error: t("errors.somethingWentWrong")});
      return false;
    } finally {
      updatePasswordState({ loading: false });
    }
  };

  const handleChangePassword = async (currentPassword, newPassword, confirmPassword) => {
    updatePasswordState({ loading: true, error: '' });
    
    if (newPassword !== confirmPassword) {
      updatePasswordState({ error: 'New passwords do not match', loading: false });
      return false;
    }

    try {
      await changePassword(currentPassword, newPassword);
      setSnackbar('Password changed successfully!');
      setTimeout(() => setSnackbar(''), 2000);
      return true;
    } catch (err) {
      const errorMsg = err.response?.data?.error?.includes('current') ? 
        t("errors.passwordIncorrect") : 
        t("errors.somethingWentWrong");
      updatePasswordState({ 
        error: errorMsg,
        loading: false
      });
      return false;
    } finally {
      updatePasswordState({ loading: false });
    }
  };

  const resetPasswordState = () => {
    updatePasswordState({
      forgotEmail: '',
      forgotCode: '',
      newPassword: '',
      passwordStrength: '',
      confirmPassword: '',
      currentPassword: '', 
      error: '',
    });
  };

  return {
    passwordState,
    snackbar,
    setSnackbar,
    updatePasswordState,
    checkNewPasswordStrength,
    sendForgotPasswordCode,
    verifyForgotPasswordCode,
    resetPassword,
    handleChangePassword,
    resetPasswordState,
  };
};
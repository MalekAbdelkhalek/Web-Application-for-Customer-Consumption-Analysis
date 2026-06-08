import { useState, useEffect, useRef } from 'react';
import { requestAdminLoginCode, verifyAdminLoginCode } from '../services/authAdminService';
import { requestLoginCode, verifyLoginCode } from '../services/authUserService';
import { jwtDecode } from 'jwt-decode';
import { useTranslation } from "react-i18next";

export const useAuthLogin = () => {
  const invite_token = new URLSearchParams(window.location.search).get('token');
  const { t } = useTranslation();
  const [isExpired, setExpired] = useState(false);
  const decoded = useRef({});

  const checkTokenExpiration = (token) => {
    try {
      const decoded = jwtDecode(token);
      const currentTime = Date.now() / 1000;
      
      if (decoded.exp && decoded.exp < currentTime) {  
        return { expired: true, decoded: null };
      }
      return { expired: false, decoded };
    } catch (error) {
      return { expired: true, decoded: null, error };
    }
  };

  useEffect(() => {
    if (invite_token) {
      try {
        // eslint-disable-next-line
        const { expired, decoded: tempDecoded, error } = checkTokenExpiration(invite_token);
        
        if (expired) {
          console.log('Token expired or invalid');
          setExpired(true);
          localStorage.removeItem('invite_token');
        } else {
          localStorage.setItem('invite_token', invite_token); 
          // Use tempDecoded directly instead of waiting for state update
          decoded.current = tempDecoded; // ✅ Update ref immediately
          console.log(decoded.current.email)
           // ✅ This is the key - update state with the email
        setLoginState(prev => ({
          ...prev, 
          email: tempDecoded.email
        }));
          setExpired(false);
        }
      } catch (error) {
        localStorage.removeItem('invite_token');
        setExpired(true);
        console.error('Invalid token:', error);
      }
    }
  }, [invite_token]); // Only run when invite_token changes

  const [loginState, setLoginState] = useState({
    email: '',
    password: '',
    code: '',
    error: '',
    loading: false,
  });

  const [snackbar, setSnackbar] = useState('');

  const updateLoginState = (updates) => {
    setLoginState(prev => ({ ...prev, ...updates }));
  };

  const requestCode = async (email, password) => {
    updateLoginState({ loading: true, error: '', code: '' });
    try {
      if (invite_token) await requestLoginCode(invite_token, password);
      else await requestAdminLoginCode(email, password);
      setSnackbar(t("snackbar.codeSent"));
      setTimeout(() => setSnackbar(''), 2000);
      updateLoginState({ email, password });
      return true;
    } catch (err) {
      console.log(err.response?.data)
      if (err.response?.data?.error === 'Invalid credentials') {
        updateLoginState({ error: t("errors.invalidCredentials") });
      } else {
        updateLoginState({ error: t("errors.somethingWentWrong") });
      }
      return false;
    } finally {
      updateLoginState({ loading: false });
    }
  };

  const verifyCode = async (code) => {
    updateLoginState({ loading: true, error: '' });
    try {
      if (invite_token) {
        await verifyLoginCode(loginState.email, code);
        console.log("user login");
        return decoded.current.role;
      } else {
        await verifyAdminLoginCode(loginState.email, code);
        console.log("admin login");
        return "admin";
      }
    } catch (err) {
      const errorData = err.response?.data;
      console.log(err.response?.data)
      if(errorData?.non_field_errors?.[0]==="Invalid code." || errorData?.error==="Invalid code."){
      updateLoginState({error: t("errors.invalidCode")});
      }else if (errorData?.non_field_errors?.[0]==="Code expired." || errorData?.error==="Code expired."){
      updateLoginState({error: t("errors.codeExpired")});
      } else {
      updateLoginState({error: t("errors.somethingWentWrong")});
      }
      return null;
    } finally {
      updateLoginState({ loading: false });
    }
  };

  const resetLoginState = () => {
    updateLoginState({
      email: decoded.current.email || '',
      password: '',
      code: '',
      error: '',
    });
  };

  return {
    loginState,
    snackbar,
    isExpired,
    setSnackbar,
    updateLoginState,
    requestCode,
    verifyCode,
    resetLoginState,
  };
};
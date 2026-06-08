import { useState, useRef, useEffect } from 'react';
import { requestAdminSignupCode, verifyAdminSignup } from '../services/authAdminService';
import { requestSignupCode, verifySignup } from '../services/authUserService';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode'; 
import { useTranslation } from "react-i18next";


export const useAuthSignup = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const invite_token = new URLSearchParams(window.location.search).get('token');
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
            console.log(decoded.current.role)
             // ✅ This is the key - update state with the email
            setSignupState(prev => ({
              ...prev,
              formData: {
                ...prev.formData,
                email: tempDecoded.email,
                profession: tempDecoded.role
              }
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
  const [signupState, setSignupState] = useState({
    step: 1,
    formData: {
      email: decoded.current.email || '',
      first_name: '',
      last_name: '',
      phone_number: '',
      profession: decoded.current.role || '',
      password: '',
      confirmPassword: '',
      photo: null,
    },
    code: '',
    showPassword: false,
    showConfirmPassword: false,
    passwordStrength: '',
    error: '',
    loading: false,
  });

  const [snackbar, setSnackbar] = useState('');
  const [passwordRequirements, setPasswordRequirements] = useState({
    isValid: false,
  });

  const updateSignupState = (updates) => {
    setSignupState(prev => ({ ...prev, ...updates }));
  };

  const checkPasswordStrength = (password) => {
    const strongRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

    const isValid = strongRegex.test(password);

    // store raw value for translation + validity flag
    updateSignupState({
      passwordStrength: isValid ? "strong" : "weak",
    });

    setPasswordRequirements({ isValid });
  };


  const handleChange = (e) => {
    const { name, value, files } = e.target;
    updateSignupState({
      formData: {
        ...signupState.formData,
        [name]: files ? files[0] : value,
      }
    });
  };

  const requestCode = async () => {
    console.log(passwordRequirements)
    if (signupState.formData.password !== signupState.formData.confirmPassword) {
      updateSignupState({ error: t("errors.passwordsDontMatch")});
      return false;
    }
    if (!passwordRequirements.isValid) {
      updateSignupState({ error: t("errors.passwordNotStrong")});
      return false;
    }
    // ✅ check if image was uploaded
    if (!invite_token){
      if (!signupState.formData.photo) {
        updateSignupState({ error: "Please upload an image" });
        return false;
      }
    }
    updateSignupState({ loading: true, error: '' });
    try {
      if (invite_token) await requestSignupCode(invite_token);
      else await requestAdminSignupCode(signupState.formData.email);
      setSnackbar(t("snackbar.codeSent"));
      setTimeout(() => setSnackbar(''), 2000);
      updateSignupState({ step: 2, code: '' });
      return true;
    } catch (err) {
      const errorData = err.response?.data;
      console.log(err.response?.data)
      if(errorData?.error==="Admin with this email already exists"){
        updateSignupState({error: t("errors.adminExists")});
      }else if (errorData?.error==="User with this email already exists"){
        updateSignupState({error: t("errors.userExists")});
      } else {
        updateSignupState({error: t("errors.somethingWentWrong")});
      }
      return false;
    } finally { 
      updateSignupState({ loading: false });
    }
  };

  const verifySignupCode = async () => {
    updateSignupState({ loading: true, error: '' });

    const { formData, code } = signupState;
    try {
      if (invite_token) {
        const oneTimeData = {
          first_name: formData.first_name, 
          last_name: formData.last_name,   
          phone_number: formData.phone_number,    
          password: formData.password      
        };

        await verifySignup(oneTimeData, code, invite_token);
        console.log(decoded?.current.role)

        // Role-based navigation
        if (decoded?.current.role === "Store Manager") {
          navigate("/manager/home");
        } else if (decoded?.current.role === "Technical Manager") {
          navigate("/technicalManager/home");
        } else {
          // fallback in case role is not matched
          navigate("/");
        }
      }
      else{
        await verifyAdminSignup(formData, code);
        navigate('/admin/home')
      } 
      return true;
    } catch (err) {
        const errorData = err.response?.data;
        console.log(err)
        if(errorData?.error==="Invalid code."){
          updateSignupState({error: t("errors.invalidCode")});
        }else if (errorData?.error==="Code expired."){
          updateSignupState({error: t("errors.codeExpired")});
        } else {
          updateSignupState({error: t("errors.somethingWentWrong")});
        }
      return false;
    } finally {
      updateSignupState({ loading: false });
    }
  };

  const handleCodeChange = (e, index) => {
    const value = e.target.value;
    if (!/^\d?$/.test(value)) return;
    
    let updated = signupState.code.split('');
    while (updated.length < 6) updated.push('');
    updated[index] = value;
    
    updateSignupState({ code: updated.join('') });
    
    if (value && index < 5) {
      const next = document.getElementById(`signup-code-input-${index + 1}`);
      if (next) next.focus();
    }
  };

  const handleCodeKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !signupState.code[index] && index > 0) {
      const prev = document.getElementById(`signup-code-input-${index - 1}`);
      if (prev) prev.focus();
    }
  };

  const togglePasswordVisibility = () => {
    updateSignupState({ showPassword: !signupState.showPassword });
  };

  const toggleConfirmPasswordVisibility = () => {
    updateSignupState({ showConfirmPassword: !signupState.showConfirmPassword });
  };

  return {
    signupState,
    snackbar,
    isExpired,
    setSignupState,
    setSnackbar,
    updateSignupState,
    handleChange,
    checkPasswordStrength,
    requestCode,
    verifySignupCode,
    handleCodeChange,
    handleCodeKeyDown,
    togglePasswordVisibility,
    toggleConfirmPasswordVisibility,
  };
};
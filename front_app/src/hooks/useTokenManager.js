import { useState } from 'react';
import { refreshAccessToken, logoutUser } from '../services/tokensService';
import useExpired from './useExpired';
import { useNavigate, useLocation } from 'react-router-dom';

const useTokenManager = () => {
  const navigate = useNavigate();
  const [sessionExpired, setSessionExpired] = useState(false);
  const location = useLocation();
  const isAdminPath = location.pathname.includes('/admin');
  const { resetExpired } = useExpired();

  const refresh = async () => {
    try {
      await refreshAccessToken();
    } catch (error) {
      console.log(error.response?.data?.error)
      if (
        error.response?.data?.error === 'Signature has expired'
      ) { 
        setSessionExpired(true);
      }
    }
  };

  const logout = async () => {
    try {
      await logoutUser();
      if (isAdminPath) navigate('/login')
      else {
        const invite_token = localStorage.getItem('invite_token');
        navigate(`/login/?token=${invite_token}`);
      }
      localStorage.removeItem('invite_token');
      resetExpired();
         
    } catch (e) {
      console.error('Logout error');
    }
  };

  return {
    refresh,
    logout,
    sessionExpired,
  };
};

export default useTokenManager;

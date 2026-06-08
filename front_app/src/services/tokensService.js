import axios from 'axios';
import { logOut, refreshToken as refreshTokenURL } from '../api/tokens';

export const refreshAccessToken = async () => {
  try {
    const res = await axios.post(refreshTokenURL, {}, { withCredentials: true });
    return res.data.access;
  } catch (error) {
    console.error('Token refresh failed:', error.response?.data || error.message);
    throw error;
  }
};

export const logoutUser = async () => {
  try {
    const res = await axios.post(logOut, {}, { withCredentials: true });
    return res.data.message;
  } catch (error) {
    console.error('Logout failed:', error.response?.data || error.message);
    throw error;
  }
};
 
import axios from "axios";
import {
  forgotPasswordRequestURL,
  forgotPasswordVerifyURL,
  forgotPasswordChangeURL,
  changePasswordUrl,
} from '../api/password';

const axiosConfig = {
  withCredentials: true,
};
// Forgot Password
export const sendForgotCode = (email) =>
  axios.post(forgotPasswordRequestURL, { email });

export const verifyForgotCode = (email, code) =>
  axios.post(forgotPasswordVerifyURL, { email, code }); 

export const changeForgotPassword = (email, newPassword) =>
  axios.post(forgotPasswordChangeURL, { email, new_password: newPassword });

export const changePassword = (currentPassword, newPassword) =>
  axios.post(changePasswordUrl, { current_password: currentPassword, new_password: newPassword }, axiosConfig);
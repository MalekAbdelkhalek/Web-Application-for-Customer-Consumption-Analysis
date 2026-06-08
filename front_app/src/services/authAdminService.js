// authService.js
import axios from 'axios';
import {
  requestAdminLoginCodeURL,
  VerifyAdminLoginCodeURL,
  signupAdminRequestURL,
  signupAdminVerifyURL,
} from '../api/auth_admin';

// Login
export const requestAdminLoginCode = (email, password) =>
  axios.post(requestAdminLoginCodeURL, { email, password });

export const verifyAdminLoginCode = (email, code) => {
  return axios.post(
    VerifyAdminLoginCodeURL, 
    { email, code },
    { withCredentials: true } // 👈 THIS is required for cookies to be saved
  );
};


export const requestAdminSignupCode = (email) => {
  return axios.post(signupAdminRequestURL, { email });
};

  

export const verifyAdminSignup = (formData, code) => {
  const payload = new FormData();
  payload.append('email', formData.email);
  payload.append('code', code);
  payload.append('first_name', formData.first_name);
  payload.append('last_name', formData.last_name);
  payload.append('password', formData.password);
  payload.append('phone_number', formData.phone_number);
  payload.append('profession', formData.profession);
  if (formData.photo) payload.append('photo', formData.photo);

  // Log each key-value pair
  for (let pair of payload.entries()) {
    console.log(`${pair[0]}:`, pair[1]);
  }

  return axios.post(signupAdminVerifyURL, payload, { withCredentials: true });
};




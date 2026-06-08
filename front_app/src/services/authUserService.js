import axios from 'axios';
import {
  requestSignupCodeURL,
  requestLoginCodeURL,
  loginURL,
  signupURL,
} from '../api/auth_user';

// Login
export const requestLoginCode = (invite_token, password) =>
  axios.post(requestLoginCodeURL, { invite_token, password });

  
  
export const verifyLoginCode = (email, code) => {
  return axios.post(
    loginURL,
    { email, code },
    { withCredentials: true } // 👈 THIS is required for cookies to be saved
  );
};


// Signup
export const requestSignupCode = (invite_token) =>{
  return axios.post(requestSignupCodeURL, { invite_token });
}

export const verifySignup = (formData, code, invite_token) => {
  const payload = new FormData();
  payload.append('code', code);
  payload.append('first_name', formData.first_name);
  payload.append('last_name', formData.last_name);
  payload.append('password', formData.password);
  payload.append('phone_number', formData.phone_number);
  payload.append('invite_token', invite_token);

  // Log each key-value pair
  for (let pair of payload.entries()) {
    console.log(`${pair[0]}:`, pair[1]);
  }

  console.log(payload);

  return axios.post(signupURL, payload, { withCredentials: true });
};




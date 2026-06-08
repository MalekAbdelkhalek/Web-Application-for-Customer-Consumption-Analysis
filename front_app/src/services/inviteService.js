import axios from 'axios';
import { inviteChefURL, inviteUserURL } from '../api/invite';
const axiosConfig = {
  withCredentials: true,
};

export const inviteChef = (storeData) => {
  return axios.post(inviteChefURL, storeData, axiosConfig);
};

export const inviteUser = (userData) => {
  return axios.post(inviteUserURL, userData, axiosConfig);
};
 
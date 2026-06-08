import axios from 'axios';
import {
  getAdminInfo,
  editAdminInfo,
  adminGetAllUsers,
  adminEditUser,
  adminDeleteUser,
} from '../api/admin';

// Always include cookies
const axiosConfig = {
  withCredentials: true,
};

export const fetchAdminInfo = () =>
  axios.get(getAdminInfo, axiosConfig);

export const updateAdminInfo = (data) =>
  axios.put(editAdminInfo, data, axiosConfig);

export const fetchAdminPhoto = async (photoUrl) => {
  const res = await axios.get(photoUrl, { 
    responseType: 'blob', 
    withCredentials: true,
  });
  return URL.createObjectURL(res.data);
};

export const getAllUsers = () =>
  axios.get(adminGetAllUsers, axiosConfig);

export const editUsers = (email, data) =>
  axios.put(adminEditUser.replace('<str:user_email>', email), data, axiosConfig);

export const deleteUser = (email) =>
  axios.delete(adminDeleteUser.replace('<str:user_email>', email), axiosConfig);

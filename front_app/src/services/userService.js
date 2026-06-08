import axios from 'axios';
import {
  getUserInfo,
  editUserInfo,
  deleteUserInfo,
} from '../api/user';

// Always include cookies
const axiosConfig = {
  withCredentials: true,
};

export const fetchUserInfo = () =>
  axios.get(getUserInfo, axiosConfig);

export const updateUserInfo = (data) =>
  axios.put(editUserInfo, data, axiosConfig);

export const deleteUser = () =>
  axios.delete(deleteUserInfo, axiosConfig);
 
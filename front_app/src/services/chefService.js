import axios from 'axios';
import {chefGetAllUsers, editUserByLocation, deleteUserByLocation} from '../api/chef';

// Always include cookies
const axiosConfig = {
  withCredentials: true,
};

export const chefAllUsers = () =>
  axios.get(chefGetAllUsers, axiosConfig);

export const editUsers = (email, data) =>
  axios.put(editUserByLocation.replace('<str:user_email>', email), data, axiosConfig);

export const deleteUser = (email) =>
  axios.delete(deleteUserByLocation.replace('<str:user_email>', email), axiosConfig);
 
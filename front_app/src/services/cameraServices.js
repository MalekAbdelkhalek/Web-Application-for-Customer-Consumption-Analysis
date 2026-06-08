import axios from 'axios';
import {cameraList, cameraDetail, desactivateCameras, toggleCameraById} from '../api/camera';

// Always include cookies
const axiosConfig = {
  withCredentials: true,
};

export const getAllCameras = () =>
  axios.get(cameraList, axiosConfig);
export const addCamera = (data) =>
  axios.post(cameraList, data, axiosConfig);

export const getCamera = (id) =>
  axios.get(cameraDetail.replace('<str:pk>', id), axiosConfig);
export const updateCamera = (id,data) => 
  axios.put(cameraDetail.replace('<str:pk>', id), data, axiosConfig);
export const deleteCamera = (id) =>
  axios.delete(cameraDetail.replace('<str:pk>', id), axiosConfig);

export const toggleCamera = (id) =>
  axios.post(toggleCameraById.replace('<str:camera_id>', id),null, axiosConfig);

export const desactivateAllCameras = () =>
  axios.post(desactivateCameras, null, axiosConfig);

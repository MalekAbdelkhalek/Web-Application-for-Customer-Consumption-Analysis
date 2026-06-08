import axios from 'axios';
import {cameraLogsList, cameraLogsDelete, cameraAllLogsDelete} from '../api/cameraLogs';

// Always include cookies
const axiosConfig = {
  withCredentials: true,
};

export const getAllCamerasLogs = () =>
  axios.get(cameraLogsList, axiosConfig);
export const deleteCameraLog = (id) =>
  axios.delete(cameraLogsDelete.replace('<str:id>', id), axiosConfig);
export const deleteAllCameraLog = (id) =>
  axios.delete(cameraAllLogsDelete, axiosConfig); 
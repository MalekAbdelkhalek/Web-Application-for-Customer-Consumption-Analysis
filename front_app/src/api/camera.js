import { BASE_URL } from './index';

export const cameraList = `${BASE_URL}/cameras/`;
export const cameraDetail = `${BASE_URL}/cameras/<str:pk>/`;
export const cameraStatus = `${BASE_URL}/camera-status/`;
export const toggleCameraById = `${BASE_URL}/cameras/<str:camera_id>/toggle/`;
export const desactivateCameras = `${BASE_URL}/cameras/desactivate`; 
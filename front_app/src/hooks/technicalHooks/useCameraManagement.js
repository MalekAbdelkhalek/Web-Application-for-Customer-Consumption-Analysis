//hooks/technicalHooks/useCameraManagement.js
import { useState, useEffect, useRef } from 'react';
import { getAllCameras, addCamera,
         updateCamera, deleteCamera,
        toggleCamera, desactivateAllCameras } 
from "../../services/cameraServices";
import useExpired from '../useExpired';
import { useTranslation } from "react-i18next";

export const useCameraManagement = () => {
  const { t } = useTranslation();
  const [cameras, setCameras] = useState([]);
  const [search, setSearch] = useState('');
  // eslint-disable-next-line
  const [editIndex, setEditIndex] = useState(null);
  const [editCamera, setEditCamera] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [error, setError] = useState(null);
  const [snackbar, setSnackbar] = useState('');
  const [notifications, setNotifications] = useState([]);
  const wsRef = useRef(null);
  const { handleSessionError } = useExpired();

  const addNotification = (message) => {
    const id = Date.now(); // unique id
    setNotifications((prev) => [...prev, { id, message }]);
  };

  const removeNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const fetchCameras = async () => {
    try {
      const response = await getAllCameras();
      setCameras(response.data);
    } catch (error) {
      handleSessionError(error);
      console.error("Failed to fetch cameras:", error);
    }
  };

  useEffect(() => {
    fetchCameras();
    if (wsRef.current) return; // prevent duplicate sockets

    wsRef.current = new WebSocket('ws://127.0.0.1:8001/ws/cameras/');

    wsRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'status_change') {
        fetchCameras();
        addNotification(`"${data.data.name}" is now ${data.data.new_status}`);
      }
    };
    // eslint-disable-next-line
  }, []); 

   const addCameras = async (camera) => {
    try {
      await addCamera({ 
        name: camera.name,
        location: camera.location,
        camera_type: camera.camera_type,
        ip_address: camera.ip_address
      });
      fetchCameras();
      setSnackbar(t("snackbar.cameraAdded"));
      return true; // Return true on success
    } catch (err) {
      handleSessionError(err);
      const errorData = err.response?.data;
      console.log(errorData)
      let errorMessage = t("errors.somethingWentWrong");
      if (errorData) {
        if (errorData.error === 'duplicate_ip') {
          errorMessage = t("errors.cameraExists");
        } 
      }     
      setError(errorMessage);
      console.error('Adding camera failed:', err);
      return false;
    } finally {
      setTimeout(() => setSnackbar(''), 2000);
    }
  };

  const filteredCameras = cameras.filter((u) =>
    Object.values(u).some((val) =>
      val.toString().toLowerCase().includes(search.toLowerCase())
    )
  );

  const handleEdit = (index) => {
    console.log(cameras[index])
    setEditIndex(index);
    setEditCamera(cameras[index]);
  };

  const handleDelete = (index) => {
    setConfirmDelete(index);
  };

  const confirmDeleteCamera = async () => {
    try {
      await deleteCamera(cameras[confirmDelete].id);
      fetchCameras();
      setConfirmDelete(null);
      setSnackbar(t("snackbar.cameraDeleted"));
      setTimeout(() => setSnackbar(''), 2000);
    } catch (error) { 
      handleSessionError(error);
      console.error("Delete failed:", error);
    }
  };

  const setCameraActive = async (camera) => {
    try {
      await toggleCamera(camera.id);
      console.error("camera toggled")
    } catch (error) {
      handleSessionError(error);
      console.error("Toggle failed:", error);
    }
  };

  const setAllCameraInactive = async () => {
    try {
      const response = await desactivateAllCameras();
      console.log(response)
      console.log("cameras toggled")
    } catch (error) {
      handleSessionError(error);
      console.error("Toggle failed:", error);
    }
  };

  const handleSaveEdit = async () => {
    const updated = {
      name: editCamera.name,
      location: editCamera.location,
      camera_type: editCamera.camera_type,
      ip_address: editCamera.ip_address
    };
    
    try {
      await updateCamera(editCamera.id, updated);
      setEditIndex(null);
      setEditCamera(null);
      setSnackbar(t("snackbar.cameraUpdated"));
      setTimeout(() => setSnackbar(''), 2000);
      fetchCameras();
    } catch (err) {
      handleSessionError(err);
      console.error("Edit failed:", err);
    }
  };

  return {
    cameras,
    search,
    setSearch,
    error,
    setError,
    editCamera,
    setEditCamera,
    addCameras,
    confirmDelete,
    setConfirmDelete,
    filteredCameras,
    snackbar,
    setSnackbar,
    notifications,
    removeNotification,
    handleEdit,
    handleDelete,
    confirmDeleteCamera,
    setCameraActive,
    setAllCameraInactive,
    handleSaveEdit,
    addNotification,      // <-- add this for test
    removeNotification,   // <-- add this for test
  };
};
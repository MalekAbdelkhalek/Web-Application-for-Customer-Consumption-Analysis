//hooks/technicalHooks/useCameraLogsManagement.js
import { useState, useEffect, useRef } from 'react';
import { getAllCamerasLogs, deleteCameraLog, deleteAllCameraLog } 
from "../../services/cameraLogsService";
import useExpired from '../useExpired';
import { useTranslation } from "react-i18next";

export const useCameraLogsManagement = () => {
  const { t } = useTranslation();
  const [camerasLogs, setCamerasLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [snackbar, setSnackbar] = useState('');
  const wsRef = useRef(null);
  const { handleSessionError } = useExpired();

  const fetchCamerasLogs = async () => {
    try {
      const response = await getAllCamerasLogs();
      console.log(response.data)
      setCamerasLogs(response.data);
    } catch (error) {
      handleSessionError(error); 
      console.error("Failed to fetch camerasLogs:", error);
    }
  };

  useEffect(() => {
    fetchCamerasLogs();
    wsRef.current = new WebSocket('ws://127.0.0.1:8001/ws/cameras/');

    wsRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'status_change') {
        fetchCamerasLogs();
      }
    };
    // eslint-disable-next-line
  }, []);

  const filteredCamerasLogs = camerasLogs.filter((u) =>
    Object.values(u).some((val) =>
      val.toString().toLowerCase().includes(search.toLowerCase())
    )
  );

  const handleDelete = (index) => {
    setConfirmDelete(index);
    console.log(camerasLogs[index])

  };

  const confirmDeleteCameraLog = async () => {
    try {
      console.log(camerasLogs[confirmDelete].id)
      await deleteCameraLog(camerasLogs[confirmDelete].id);
      fetchCamerasLogs();
      setConfirmDelete(null);
      setSnackbar(t("snackbar.cameraLogDeleted"));
      setTimeout(() => setSnackbar(''), 2000);
    } catch (error) {
      handleSessionError(error);
      console.error("Delete failed:", error);
    }
  };

  const confirmDeleteAllCameraLog = async () => {
    try {
      await deleteAllCameraLog();
      fetchCamerasLogs();
      setSnackbar(t("snackbar.cameraLogsDeleted"));
      setTimeout(() => setSnackbar(''), 2000);
    } catch (error) {
      handleSessionError(error);
      console.error("Delete failed:", error);
    }
  };

  return {
    camerasLogs,
    search,
    setSearch,
    confirmDelete,
    setConfirmDelete,
    filteredCamerasLogs,
    snackbar,
    setSnackbar,
    handleDelete,
    confirmDeleteCameraLog,
    confirmDeleteAllCameraLog
  };
};
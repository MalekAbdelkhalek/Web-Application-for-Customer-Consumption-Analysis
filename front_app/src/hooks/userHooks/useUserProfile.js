import { useState, useEffect } from 'react';
import { fetchUserInfo, updateUserInfo, deleteUser } from '../../services/userService';
import useExpired from '../useExpired';
import { useTranslation } from "react-i18next";

export const useUserProfile = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    phone_number: '',
    email: '',
    role: '',
  });
  const [tempData, setTempData] = useState({ ...formData });
  const [snackbar, setSnackbar] = useState('');
  const { handleSessionError } = useExpired();

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const res = await fetchUserInfo();
        setFormData(res.data);
        setTempData(res.data);
        console.log("9rina l info");
      } catch (err) {
        handleSessionError(err);
        console.error("Error loading admin data", err);
      }
    };
    loadUserData();
    // eslint-disable-next-line
  }, []);

  const updateProfile = async () => {
    try{
      await updateUserInfo(tempData);
      setFormData({ ...tempData });
      setSnackbar(t("snackbar.profileUpdated"));
      setTimeout(() => setSnackbar(''), 2000);
    }catch (err) {
      handleSessionError(err);
    }

  };

  const deleteProfile = async () => {
    try{
      await deleteUser();
      setFormData({ ...tempData });
      setSnackbar(t("snackbar.profileDeleted"));
      setTimeout(() => setSnackbar(''), 2000);
    }catch (err) {
      handleSessionError(err);
    }
  };

  return {
    formData,
    tempData,
    setTempData,
    updateProfile,
    deleteProfile,
    snackbar,
  };
};

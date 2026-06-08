//hooks/adminHooks/useAdminProfile.js
import { useState, useEffect } from 'react';
import { fetchAdminInfo, fetchAdminPhoto, updateAdminInfo } from '../../services/adminService';
import useExpired from '../useExpired';
import { useTranslation } from "react-i18next";

export const useAdminProfile = (enabled = true) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    phone_number: '',
    email: '',
    profession: '',
    photo: '',
  });
  const [tempData, setTempData] = useState({ ...formData });
  const [photoUrl, setPhotoUrl] = useState(null);
  const [snackbar, setSnackbar] = useState('');
  const { handleSessionError } = useExpired();

  useEffect(() => {
    const loadAdminData = async () => {
      try {
        const res = await fetchAdminInfo();
        setFormData(res.data);
        setTempData(res.data);
 
        if (res.data.photo) {
          const photo = await fetchAdminPhoto(res.data.photo);
          setPhotoUrl(photo);
        }
      } catch (err) {
        console.error('Fetching admin profile failed :',err);
        handleSessionError(err);
      }
    };
    if (!enabled) return;
    loadAdminData();
    // eslint-disable-next-line
  }, []);

  const updateProfile = async () => {
    try{
      await updateAdminInfo(tempData);
      setFormData({ ...tempData });
      setSnackbar(t("snackbar.profileUpdated"));
      setTimeout(() => setSnackbar(''), 2000);
    }catch (err) {
      console.error('Updating admin profile failed:',err);
      handleSessionError(err); 
    }
    
  };

  return {
    formData,
    tempData,
    setTempData,
    updateProfile,
    snackbar,
    photoUrl
    };
};

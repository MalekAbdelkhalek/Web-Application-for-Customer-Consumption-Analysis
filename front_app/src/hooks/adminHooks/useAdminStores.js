import { useState, useEffect } from 'react';
import { fetchStores, createStore, updateStore, removeStore } from '../../services/storeService';
import useExpired from '../useExpired';
import { useTranslation } from "react-i18next";
import { inviteChef } from '../../services/inviteService';

const useAdminStores = (enabled = true) => {
  const { t } = useTranslation();
  const [stores, setStores] = useState([]);
  const [snackbar, setSnackbar] = useState('');
  const [error, setError] = useState(null);
  const { handleSessionError } = useExpired();

  useEffect(() => {
    if (!enabled) return; // Skip if disabled
    loadStores();
    // eslint-disable-next-line
  }, []); 
 
  const loadStores = async () => {
    try {
      const response = await fetchStores();
      const formatted = response.data.map(store => ({
        id: store.id,
        name: store.store_name,
        location: store.location_name,
        head: store.head,
        head_email: store.head_email,
      }));
      setStores(formatted);
    } catch (err) {
      handleSessionError(err);
    }
  };

  const addStore = async (storeData) => {
    try {
      await createStore({
        store_name: storeData.name,
        location_name: storeData.location,
        head: storeData.head,
        head_email: storeData.head_email,
      });
      setSnackbar(t("snackbar.storeAdded"));
      setTimeout(() => setSnackbar(''), 2000);
      loadStores();
      return true;
    } catch (err) {
      handleSessionError(err);
      const errorData = err.response?.data;
      let errorMessage = t("errors.somethingWentWrong"); 
      // Check if errorData exists and has a message property
      if (errorData?.message === "This store is already added") {
        errorMessage = t("errors.storeAlreadyExists");
      }
      setError(errorMessage);
      console.error('Add store failed:',error);
      return false;
    }
  };

  const editStore = async (id, updatedData) => {
    try {
      await updateStore(id, {
        store_name: updatedData.name,
        location_name: updatedData.location,
        head: updatedData.head,
        head_email: updatedData.head_email,
      });
      setSnackbar(t("snackbar.storeUpdated"));
      setTimeout(() => setSnackbar(''), 2000);
      loadStores();
      return true;
    } catch (err) {
      handleSessionError(err);
      const errorData = err.response?.data;
      let errorMessage = t("errors.somethingWentWrong"); 
      // Check if errorData exists and has a message property
      if (errorData?.message === "Store with these information already exists") {
        errorMessage = t("errors.storeAlreadyExists");
      }
      setError(errorMessage);
      console.error('update store failed:', error);
      return false;
    }
  };

  const deleteStore = async (id) => {
        try {
          await removeStore(id);
          setSnackbar(t("snackbar.storeDeleted"));
          setTimeout(() => setSnackbar(''), 2000);
          loadStores();
        } catch (err) {
          handleSessionError(err);
          console.error('Delete store failed:', err); 
        }
    };


  const sendInvite = async (store) => {
    try {
      await inviteChef({
        store_name: store.name,
        location_name: store.location,
        email: store.head_email,
      });
      setSnackbar(t("snackbar.invitationSent"));
      setTimeout(() => setSnackbar(''), 2000);
      console.log(snackbar)
    } catch (err) {
      handleSessionError(err);
      console.error('Send invite failed:', err);
    }
  };

  return {
    stores,
    error,
    setError,
    addStore,
    editStore,
    deleteStore,
    sendInvite,
    snackbar,
    setSnackbar,
  };
};

export default useAdminStores;

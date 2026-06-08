// hooks/useUserManagement.js
import { useState, useEffect } from 'react';
import { chefAllUsers, editUsers, deleteUser } from "../../services/chefService";
import { inviteUser } from '../../services/inviteService';
import useExpired from '../useExpired';
import { useTranslation } from "react-i18next";

export const useUserManagement = (enabled = true) => {
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  // eslint-disable-next-line
  const [editIndex, setEditIndex] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [error, setError] = useState(null);
  const [snackbar, setSnackbar] = useState('');
  const { handleSessionError } = useExpired(); 

  const fetchUsers = async () => {
    try {
      const response = await chefAllUsers();
      console.log(response.data)
      setUsers(response.data);
    } catch (error) {
      handleSessionError(error);
      console.error("Failed to fetch users:", error);
    }
  };

  useEffect(() => {
    if (!enabled) return; 
    fetchUsers(); 
    console.log(`[${new Date().toISOString()}] UseEffect error:`, error);
    // eslint-disable-next-line
}, [error]);

   const sendUserInvite = async (user) => {
    console.log(user)
      try {
        await inviteUser({
          role: user.role,
          location_name: user.location_name,
          email: user.email,
          store_name: user.store_name
        });
        setSnackbar(t("snackbar.invitationSent"));
        setTimeout(() => setSnackbar(''), 2000);
        return true;
      } catch (err) {
        handleSessionError(err);
        let errorMessage = t("errors.somethingWentWrong");;
        setError(errorMessage);
        console.error('Send invite failed:', err);
        return false;
      }
    };

  const filteredUsers = users.filter((u) =>
    Object.values(u).some((val) =>
      val.toString().toLowerCase().includes(search.toLowerCase())
    )
  );

  const handleEdit = (index) => {
    setEditIndex(index);
    setEditUser(users[index]);
  };

  const handleDelete = (index) => {
    setConfirmDelete(index);
  };

  const confirmDeleteUser = async () => {
    try {
      await deleteUser(users[confirmDelete].email);
      fetchUsers();
      setConfirmDelete(null);
      setSnackbar(t("snackbar.userDeleted"));
      setTimeout(() => setSnackbar(''), 2000);
    } catch (error) {
      handleSessionError(error);
      console.error("Delete failed:", error);
    }
  };

  const handleSaveEdit = async () => {
    const updated = {
      first_name: editUser.first_name,
      last_name: editUser.last_name,
      phone_number: editUser.phone_number,
      role: editUser.role,
    };
    
    try {
      await editUsers(editUser.email, updated);
      setEditIndex(null);
      setEditUser(null);
      setSnackbar(t("snackbar.userUpdated"));
      setTimeout(() => setSnackbar(''), 2000);
      fetchUsers();
    } catch (err) {
      handleSessionError(err);
      console.error("Edit failed:", err);
    }
  };

  return {
    users,
    error,
    setError,
    search,
    setSearch,
    editUser,
    setEditUser,
    sendUserInvite,
    confirmDelete,
    setConfirmDelete,
    filteredUsers,
    snackbar,
    setSnackbar,
    handleEdit,
    handleDelete,
    confirmDeleteUser,
    handleSaveEdit,
    _setUsersForTest: setUsers, // expose setter only for tests
  };
};
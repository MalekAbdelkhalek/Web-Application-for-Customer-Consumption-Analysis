//hooks/adminHooks/useChefManagement.js
import { useState, useEffect } from 'react';
import { getAllUsers, editUsers, deleteUser } from "../../services/adminService";
import useExpired from '../useExpired';
import { useTranslation } from "react-i18next";

export const useChefManagement = () => {
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  // eslint-disable-next-line
  const [editIndex, setEditIndex] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [snackbar, setSnackbar] = useState('');
  const {handleSessionError} = useExpired();

  const fetchUsers = async () => {
    try {
      const response = await getAllUsers(); 
      setUsers(response.data);
    } catch (error) {
      handleSessionError(error);
      console.error("Failed to fetch users:", error);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line
  }, []);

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
    search,
    setSearch,
    editUser,
    setEditUser,
    confirmDelete,
    setConfirmDelete,
    filteredUsers,
    snackbar,
    handleEdit,
    handleDelete,
    confirmDeleteUser,
    handleSaveEdit
  };
};
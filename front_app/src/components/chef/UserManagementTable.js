//components/chef/UserManagementTable.js
import React, { useState } from 'react';  
import { useUserManagement } from '../../hooks/chefHooks/useUserManagement';
import Search from '../utils/bars/Search';
import UserTable from '../utils/tables/UserTable';
import EditModal from '../utils/modals/EditModal';
import DeleteConfirmationModal from '../utils/modals/DeleteConfirmationModal';
import Snackbar from '../utils/bars/Snackbar'
import InviteModal from '../utils/modals/InviteModal';
import InviteUserModal from '../chef/InviteUserModal';
import {FaPlus  } from 'react-icons/fa';
import { useTranslation } from "react-i18next";

const UserManagementTable = () => {
  const { t } = useTranslation();
  const [pendingInvite, setPendingInvite] = useState(null);
  const [showInvitedeUser, setShowinvitedeUser] = useState(null);
  const {
    users,
    error,
    search,
    setSearch, 
    editUser,
    setEditUser,
    confirmDelete,
    setConfirmDelete,
    filteredUsers,
    snackbar,
    setSnackbar,
    handleEdit,
    handleDelete,
    confirmDeleteUser,
    handleSaveEdit
  } = useUserManagement();

  return (
    <div className="layout">
      <main className="management">
        
        <div className="left-group">
            <button 
              onClick={() => setShowinvitedeUser(true)} 
              className="add-btn"
            >
              <FaPlus className="icon" />
              {t("buttons.inviteUser")}
            </button> 
          </div>
          <div className="center-group">
            <Search search={search} setSearch={setSearch} />
          </div>
        {filteredUsers.length === 0 ? (
          <div className="no-found-container">
            <div className="no-found-card">
              <h2>{t("users.noUsersFound")}</h2>
              <p>{t("users.noUserIsSignedUp")}</p> 
            </div>
          </div>
        ) : (
        <div className='management-table'>
          <h2 style={{ marginBottom: "16px" }} className="page-title">{t("users.userManagement")}</h2>
          <UserTable 
            filteredUsers={filteredUsers} 
            handleEdit={handleEdit} 
            handleDelete={handleDelete} 
            handleInvite={(user) => setPendingInvite(user)}  // Fixed
          />
        </div> )}

        {showInvitedeUser && (
          <InviteUserModal
            onClose={() => setShowinvitedeUser(false)}
            error={error}
          />
        )}

        {editUser && (
          <EditModal 
            editUser={editUser}
            setEditUser={setEditUser}
            handleSaveEdit={handleSaveEdit}
          />
        )}

        {confirmDelete !== null && (
          <DeleteConfirmationModal
            users={users}
            confirmDelete={confirmDelete}
            setConfirmDelete={setConfirmDelete}
            confirmDeleteUser={confirmDeleteUser}
          />
        )}

        {pendingInvite && (
          <InviteModal
            inviteData={pendingInvite}
            onCancel={() => setPendingInvite(null)}
            onSuccess={() => {
              setSnackbar(t("snackbar.invitationSent"));
              setTimeout(() => setSnackbar(''), 2000);
            }}
          />
        )}

        <Snackbar message={snackbar} />
      </main>
    </div>
  );
};

export default UserManagementTable;

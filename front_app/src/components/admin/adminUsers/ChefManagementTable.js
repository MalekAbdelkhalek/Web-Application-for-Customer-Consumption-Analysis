//components/admin/adminUsers/ChefManagementTable.js
import React from 'react';
import { useChefManagement } from '../../../hooks/adminHooks/useChefManagement';
import Search from '../../utils/bars/Search';
import UserTable from '../../utils/tables/UserTable';
import EditModal from '../../utils/modals/EditModal';
import DeleteConfirmationModal from '../../utils/modals/DeleteConfirmationModal';
import Snackbar from '../../utils/bars/Snackbar'
import { useTranslation } from "react-i18next";

const ChefManagementTable = () => {
  const {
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
  } = useChefManagement();
  const { t } = useTranslation();

  return (
    <div className="layout">
      <main className="management">
        <Search search={search} setSearch={setSearch} />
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
          />
        </div> )}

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
        <Snackbar message={snackbar} />
      </main>
    </div>
  );
};

export default ChefManagementTable;

import React, { useState } from 'react';
import useAdminStores from '../../../hooks/adminHooks/useAdminStores';
import StoreCard from './StoreCard';
import StoreFormModal from './StoreFormModal';
import InviteModal from '../../utils/modals/InviteModal';
import EditStoreModal from './EditStoreModal';
import DeleteStoreModal from './DeleteStoreModal';
import Snackbar from '../../utils/bars/Snackbar';
import Search from '../../utils/bars/Search';
import {FaPlus  } from 'react-icons/fa';
import { useTranslation } from "react-i18next";



const StoreDashboard = () => { 
  const {
    stores,
    error,
    setError,
    addStore,
    editStore,
    deleteStore,
    snackbar,
    setSnackbar
  } = useAdminStores();

  const { t } = useTranslation();
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState(''); 
  const [editData, setEditData] = useState(null);
  const [deleteData, setDeleteData] = useState(null);
  const [pendingInvite, setPendingInvite] = useState(null);

  const filteredStores = stores.filter((store) =>
    Object.values(store).some((v) =>
      typeof v === 'string' && v.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  return ( 
    <div className="layout"> 
      <main className="store-dashboard">
        <div className="store-header">
          <div className="left-group">
            <button 
              onClick={() => setShowAddModal(true)} 
              className="add-btn"
            >
              <FaPlus className="icon" />
              {t("buttons.addStore")}
            </button>
          </div>
          <div className="center-group">
            <Search search={searchTerm} setSearch={setSearchTerm} />
          </div>
        </div>
        {filteredStores.length === 0 ? (
          <div className="no-found-container">
            <div className="no-found-card">
              <h2>{t("stores.noStoresFound")}</h2>
              <p>{t("stores.addNewStoreToStart")}</p>
            </div>
          </div>
        ) : (
          <div className="store-grid">
            {filteredStores.map((store, index) => (
              <StoreCard
                key={store.id}
                store={store}
                onEdit={() => setEditData(store)}
                onDelete={() => setDeleteData(store)}
                onInvite={() => setPendingInvite(store)}
              />
            ))}
          </div>
        )}

       {showAddModal && (
          <StoreFormModal
            onAdd={async (storeData) => {
              const success = await addStore(storeData);
              if (success) {
                setError('');
                setShowAddModal(false); // Only close if successful
              }
            }}
            onClose={() => {
              setError('');
              setShowAddModal(false)
            }}
            error={error}
          />
        )}

        {editData && (
          <EditStoreModal
            editData={editData}
            onSave={async (data) => {
              const success = await editStore(editData.id, data);;
              if (success) {
                setError('');
                setEditData(null);; // Only close if successful
              }
            }}
            onClose={() => {
              setError('');
              setEditData(null)
            }}
            error={error}
          />
        )}

        {deleteData && (
          <DeleteStoreModal
            store={deleteData}
            onSave={async () => {
              await deleteStore(deleteData.id);;
              setError('');
              setDeleteData(null);; // Only close if successful
            }}
            onCancel={() => {
              setError('');
              setDeleteData(null)
            }}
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

export default StoreDashboard;


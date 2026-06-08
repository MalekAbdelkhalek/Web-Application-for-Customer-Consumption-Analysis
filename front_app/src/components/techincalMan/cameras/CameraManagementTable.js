//components/techincalMan/cameras/CameraManagementTable.js
import React, { useState, useEffect } from 'react';  
import { useCameraManagement } from '../../../hooks/technicalHooks/useCameraManagement';
import Search from '../../utils/bars/Search';
import CameraTable from './CameraTable';
import CameraLive from './CameraLive';
import EditModal from './EditModal';
import DeleteConfirmationModal from './DeleteConfirmationModal';
import CameraFormModal from './CameraFormModal';
import Snackbar from '../../utils/bars/Snackbar'
import {FaPlus  } from 'react-icons/fa';
import { useTranslation } from "react-i18next";


const CameraManagementTable = () => {
  const { t } = useTranslation();
  const [liveCamera, setLiveCamera] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setloading] = useState(false);
  const {
    cameras,
    error,
    setError,
    search,
    setSearch,
    editCamera,
    setEditCamera,
    addCameras,
    confirmDelete,
    setConfirmDelete,
    filteredCameras,
    snackbar,
    handleEdit,
    handleDelete,
    confirmDeleteCamera,
    setCameraActive,
    setAllCameraInactive,
    handleSaveEdit
  } = useCameraManagement();

  useEffect(() => {
      setAllCameraInactive()
      console.log("helllo from this pageee");
      // eslint-disable-next-line
  }, []);
  
  

  return (
    <div className="layout">
      <main className="management-tech">
        <div className="left-group">
            <button 
              onClick={() => setShowAddModal(true)} 
              className="add-btn"
            >
              <FaPlus className="icon" />
              {t("buttons.addCamera")}
            </button>
          </div>
          <div className="center-group">
            <Search search={search} setSearch={setSearch} />
          </div>
        {filteredCameras.length === 0 ? (
          <div className="no-found-container">
            <div className="no-found-card">
              <h2>{t("cameras.noCameraFound")}</h2>
              <p>{t("cameras.noCameraAdded")}</p>
            </div>
          </div>
        ) : (
        <div className='management-table'>
          <h2 style={{ marginBottom: "16px" }} className="page-title">{t("cameras.cameraManagement")}</h2>
          <CameraTable 
            filteredCameras={filteredCameras} 
            handleEdit={handleEdit} 
            handleDelete={handleDelete} 
            handleWatchLive={(camera) => setLiveCamera(camera)}  // Fixed
          />
        </div> )}

       {showAddModal && (
          <CameraFormModal
            onAdd={async (cameraData) => {
              setloading(true)
              const success = await addCameras(cameraData);
              setloading(false)
              if (success) {
                setError('');
                setShowAddModal(false); 
              }
            }}
            onClose={() => {
              setError('');
              setShowAddModal(false)
            }}
            error={error}
          />
        )}

        {editCamera && (
          <EditModal 
            editCamera={editCamera}
            setEditCamera={setEditCamera}
            handleSaveEdit={handleSaveEdit}
          />
        )}

        {confirmDelete !== null && (
          <DeleteConfirmationModal
            cameras={cameras}
            confirmDelete={confirmDelete}
            setConfirmDelete={setConfirmDelete}
            confirmDeleteCamera={confirmDeleteCamera}
          />
        )}

        {liveCamera && (
          <CameraLive
            camera={liveCamera}
            onOpen={() => setCameraActive(liveCamera)
            }
            onClose={() => {
              setLiveCamera(null)
              setCameraActive(liveCamera)
            }}
          />
        )}

        <Snackbar message={snackbar} />
      </main>
        {loading && (
          <div className="loading-overlay">
            <div className="spinner"></div>
          </div>
        )}
    </div>
  );
};

export default CameraManagementTable;

//components/techincalMan/cameraslogs/CameraLogsManagementTable.js
import React, { useState } from 'react';  
import { useCameraLogsManagement } from '../../../hooks/technicalHooks/useCameraLogsManagement';
import Search from '../../utils/bars/Search';
import CameraLogsTable from './CameraLogsTable';
import Snackbar from '../../utils/bars/Snackbar'
import { FaTrash } from 'react-icons/fa';
import { useTranslation } from "react-i18next";

const CameraLogsManagementTable = () => {
  const [deleteAll, setDeleteAll] = useState(false);
  const { t } = useTranslation();
  const {
    search,
    setSearch,
    confirmDelete,
    setConfirmDelete,
    filteredCamerasLogs,
    snackbar,
    handleDelete,
    confirmDeleteCameraLog,
    confirmDeleteAllCameraLog
  } = useCameraLogsManagement();
  

  return (
    <div className="layout">
      <main className="management-tech">
          <div className="center-group">
            <Search search={search} setSearch={setSearch} />
          </div>
        {filteredCamerasLogs.length === 0 ? (
          <div className="no-found-container">
            <div className="no-found-card">
              <h2>{t("cameraLogs.noLogsFound")}</h2>
              <p>{t("cameraLogs.noLogsAdded")}</p>
            </div>
          </div>
        ) : (
        <div className='management-table'>
          <div className="card-header">
            <h2 className="page-title">{t("cameraLogs.logsTitle")}</h2>
            <div 
              className="delete-all-container"
              title="Delete all logs"
              onClick={() => setDeleteAll(true)} // Add your delete all function here
            >
              <FaTrash className='delete-all-icon' />
              <span className="delete-all-text">{t("cameraLogs.deleteAllLogs")}</span>
            </div>
          </div>
          <CameraLogsTable
            filteredCamerasLogs={filteredCamerasLogs} 
            handleDelete={handleDelete} 
          />
        </div> )}
        {confirmDelete !== null && (
          <div className="modal-confirm">
            <div className="modalC">
                <p>{t("cameraLogs.deleteLogConfirm")}</p>
                <div className="modal-confirm-actions">
                    <button onClick={confirmDeleteCameraLog}>{t("buttons.confirm")}</button>
                    <button onClick={() => setConfirmDelete(null)}>{t("buttons.cancel")}</button>
                </div>
            </div>
        </div>
        )}
        {deleteAll && (
          <div className="modal-confirm">
            <div className="modalC">
                <p>{t("cameraLogs.deleteLogsConfirm")}</p>
                <div className="modal-confirm-actions">
                    <button onClick={() => {
                      confirmDeleteAllCameraLog();
                      setDeleteAll(false);
                    }}>{t("buttons.confirm")}</button>
                    <button onClick={() => setDeleteAll(false)}>{t("buttons.cancel")}</button>
                </div>
            </div>
        </div>
        )}

        <Snackbar message={snackbar} />
      </main>
    </div>
  );
};

export default CameraLogsManagementTable;
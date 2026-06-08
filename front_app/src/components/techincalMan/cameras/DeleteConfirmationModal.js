//components/techincalMan/cameras/DeleteConfirmationModal.js
import { useTranslation } from "react-i18next";
const DeleteConfirmationModal = ({ 
  cameras, 
  confirmDelete, 
  setConfirmDelete, 
  confirmDeleteCamera
}) => {
  const { t } = useTranslation();
  return (
    <div className="modal-confirm">
      <div className="modalC">
        <p>{t("cameras.deleteCameraPart1")} <strong>{cameras[confirmDelete]?.name}</strong> {t("cameras.deleteCameraPart2")}<strong>{cameras[confirmDelete]?.ip_address}</strong>?</p>
        <div className="modal-confirm-actions">
          <button onClick={confirmDeleteCamera}>{t("buttons.confirm")}</button>
          <button onClick={() => setConfirmDelete(null)}>{t("buttons.cancel")}</button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationModal; 
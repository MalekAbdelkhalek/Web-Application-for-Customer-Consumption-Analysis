//components/utils/modals/DeleteConfirmationModal.js
import { useTranslation } from "react-i18next";
const DeleteConfirmationModal = ({  
  users, 
  confirmDelete, 
  setConfirmDelete, 
  confirmDeleteUser 
}) => {
  const { t } = useTranslation();
  return (
    <div className="modal-confirm">
      <div className="modalC">
        <p>{t("users.deleteUser")} <strong>{users[confirmDelete]?.email}</strong>?</p>
        <div className="modal-confirm-actions">
          <button onClick={confirmDeleteUser}>{t("buttons.confirm")}</button>
          <button onClick={() => setConfirmDelete(null)}>{t("buttons.cancel")}</button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationModal;
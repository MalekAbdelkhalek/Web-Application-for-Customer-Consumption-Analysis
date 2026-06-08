//components/admin/adminStores/DeleteStoreModal.js
import React from "react";
import { useTranslation } from "react-i18next";

const DeleteStoreModal = ({ store, onSave, onCancel }) => {
  const { t } = useTranslation();

  return (
    <div className="modal-confirm">
      <div className="modalC">
        <p>
          {t("stores.deleteStorePart1")} <strong>{store?.name}</strong> {t("stores.deleteStorePart2")}{" "}
          <strong>{store?.head_email}</strong>?
        </p>
        <div className="modal-confirm-actions">
          <button onClick={onSave}>{t("buttons.confirm")}</button>
          <button onClick={onCancel}>{t("buttons.cancel")}</button>
        </div>
      </div>
    </div>
  );
};

export default DeleteStoreModal;

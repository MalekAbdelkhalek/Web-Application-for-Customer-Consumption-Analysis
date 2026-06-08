//components/utils/modals/LogoutModal.js
import { useTranslation } from "react-i18next";
const LogoutModal = ({ onConfirm, onCancel }) => {
  const { t } = useTranslation();
  return(
  <div className="modal-signout">
    <div className="modalS">
      <h3>{t("signOut.signOutConfirm")}</h3>
      <div className="modal-signout-actions">
        <button className="confirm-btn" onClick={onConfirm}>{t("buttons.signOutYes")}</button>
        <button className="cancelSignout-btn" onClick={onCancel}>{t("buttons.cancel")}</button>
      </div>
    </div>
  </div>
);
};

export default LogoutModal;
 
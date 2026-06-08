//components/utils/modals/EditModal.js
import { useLocation } from 'react-router-dom';
import { useTranslation } from "react-i18next";
const roles = [
  'Store Manager',
  'Data Consultant', 
  'Technical Manager',
  'Marketing Manager',
];

const EditModal = ({ editUser, setEditUser, handleSaveEdit }) => {
  const { t } = useTranslation();
  const location = useLocation();
  const isAdminPath = location.pathname.includes('/admin');
  // Filter roles based on the path
  const filteredRoles = isAdminPath 
    ? roles 
    : roles.filter(role => role !== 'Store Manager');
  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>{t("users.editUserTitle")}</h3>
        <input
          name="first_name"
          value={editUser.first_name}
          onChange={(e) => setEditUser({ ...editUser, first_name: e.target.value })}
          placeholder={t("users.firstNameLabel")}
        />
        <input
          name="last_name"
          value={editUser.last_name}
          onChange={(e) => setEditUser({ ...editUser, last_name: e.target.value })}
          placeholder={t("users.lastNameLabel")}
        />
        <input
          name="email"
          value={editUser.email}
          disabled
          placeholder={t("users.emailLabel")}
        />
        <input
          name="phone_number"
          value={editUser.phone_number}
          onChange={(e) => setEditUser({ ...editUser, phone_number: e.target.value })}
          placeholder={t("users.phoneLabel")}
        />
        <select
          name="role"
          value={editUser.role}
          onChange={(e) => setEditUser({ ...editUser, role: e.target.value })}
        >
          {filteredRoles.map((role, i) => (
            <option key={i} value={role}>{role}</option>
          ))}
        </select>
        <div className="modal-actions">
          <button onClick={handleSaveEdit}>{t("buttons.save")}</button>
          <button onClick={() => setEditUser(null)}>{t("buttons.cancel")}</button>
        </div>
      </div>
    </div>
  );
};

export default EditModal;
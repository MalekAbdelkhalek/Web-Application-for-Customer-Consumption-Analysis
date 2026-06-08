//components/utils/tables/UserTable.js
import { FaEdit, FaTrash } from 'react-icons/fa';
import { useLocation } from 'react-router-dom';
import { useTranslation } from "react-i18next";

const UserTable = ({ filteredUsers, handleEdit, handleDelete, handleInvite }) => {
  const location = useLocation();
  const isAdminPath = location.pathname.includes('/admin');
  const { t } = useTranslation();
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "2rem" }}>
      <thead>
        <tr style={{ backgroundColor: "#f5f5f5", textAlign: "left" }}>
          <th style={{ padding: "12px" }}>{t("users.nameLabel")}</th>
          <th style={{ padding: "12px" }}>{t("users.emailLabel")}</th>
          <th style={{ padding: "12px" }}>{t("users.phoneLabel")}</th>
          <th style={{ padding: "12px" }}>{t("users.roleLabel")}</th> 
          <th style={{ padding: "12px" }}>{t("users.editLabel")}</th>
          <th style={{ padding: "12px" }}>{t("users.deleteLabel")}</th> 
        </tr>
      </thead>
      <tbody>
        {filteredUsers.map((user, index) => (
          <tr key={user.id} style={{ borderBottom: "1px solid #e0e0e0" }}>
            <td style={{ padding: "12px" }}>{user.first_name} {user.last_name}</td>
            <td style={{ padding: "12px" }}>{user.email}</td>
            <td style={{ padding: "12px" }}>{user.phone_number}</td>
            <td style={{ padding: "12px" }}>{user.role}</td>
            <td style={{ textAlign: "center" }}>
              <FaEdit
                className='edit-icon-UM'
                onClick={() => handleEdit(index)}
              />
            </td>
            <td style={{ textAlign: "center" }}>
              <FaTrash
                className='delete-icon'
                onClick={() => handleDelete(index)}
              />
            </td>
            {!isAdminPath && (
              <td style={{ textAlign: "center", padding: "12px" }}>
                <span 
                  className="invite"
                  onClick={() => handleInvite(user)}
                  style={{
                    color: '#1d4ed8',
                    textDecoration: 'underline',
                    cursor: 'pointer'
                  }}
                >
                  {t("buttons.sendInvitation")}
                </span>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default UserTable;
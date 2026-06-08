//adminHomePage.js
import React, { useState } from 'react';
import { FaUser, FaStore, FaUsers, FaSignOutAlt, FaKey } from 'react-icons/fa';
import AdminProfileEditable from '../components/admin/adminProfile/AdminProfileEditable';
import StoreDashboard from '../components/admin/adminStores/StoreDashboard';
import ChefManagementTable from '../components/admin/adminUsers/ChefManagementTable';
import SessionExpired from '../components/utils/expired/SessionExpired';
import ChangePasswordModal from '../components/utils/modals/ChangePasswordModal';
import LogoutModal from '../components/utils/modals/LogoutModal';
import useTokenManager from '../hooks/useTokenManager';
import Snackbar from '../components/utils/bars/Snackbar';
import { useAdminProfile } from '../hooks/adminHooks/useAdminProfile';
import { useAuthPassword } from '../hooks/useAuthPassword';
import Logo from '../assets/images/Logo.png';
import useExpired from '../hooks/useExpired';
import { useTranslation } from "react-i18next";
import 'flag-icons/css/flag-icons.min.css';
 
const AdminHomePage = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const { logout } = useTokenManager();
  const { photoUrl, tempData } = useAdminProfile();
  const isExpired = useExpired((state) => state.isExpired);
  const {
    handleChangePassword,
    snackbar,
    passwordState: { loading: isChangingPassword },
  } = useAuthPassword();
  const handlePasswordChange = async (currentPassword, newPassword, confirmPassword) => {
    if (newPassword !== confirmPassword) return;
    
    const success = await handleChangePassword(currentPassword, newPassword, confirmPassword);
    if (success) {
      setShowChangePassword(false);
    }
  };
  const { t, i18n } = useTranslation();
  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'profile':
        return <AdminProfileEditable />;
      case 'stores':
        return <StoreDashboard />;
      case 'users':
        return <ChefManagementTable />;
      default:
        return null;
    }
  };
  if (isExpired) return <SessionExpired />;

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-content">
          <img src={photoUrl} alt="Avatar" className="avatar" />
          <h2>{tempData.first_name} {tempData.last_name}</h2>
          <nav>
            <ul>
              <li
                className={activeTab === 'profile' ? 'active' : ''}
                onClick={() => setActiveTab('profile')}
              >
                <FaUser style={{ marginRight: '8px' }} />
                {t("sideBar.personalInformation")}
              </li>
              <li
                className={activeTab === 'stores' ? 'active' : ''}
                onClick={() => setActiveTab('stores')}
              >
                <FaStore style={{ marginRight: '8px' }} />
                {t("sideBar.stores")}
              </li>
              <li
                className={activeTab === 'users' ? 'active' : ''}
                onClick={() => setActiveTab('users')}
              >
                <FaUsers style={{ marginRight: '8px' }} />
                {t("sideBar.users")}
              </li>
              <li className="language-toggle">
                <button
                  className="lang-btn"
                  onClick={() => {
                    if (i18n.language.startsWith('en')) changeLanguage('fr');
                    else if (i18n.language.startsWith('fr')) changeLanguage('ar');
                    else changeLanguage('en');
                  }}
                >
                  <span
                    className={`fi fi-${
                      i18n.language.startsWith('en')
                        ? 'fr'
                        : i18n.language.startsWith('fr')
                        ? 'sa' // Saudi flag for Arabic
                        : 'gb'
                    }`}
                    style={{ width: 20, height: 20, borderRadius: '50%' }}
                  />
                  <span className="lang-text">
                    {i18n.language.startsWith('en')
                      ? 'Français'
                      : i18n.language.startsWith('fr')
                      ? 'العربية'
                      : 'English'}
                  </span>
                </button>
              </li>
            </ul>
          </nav>
        </div>
        <div className="sidebar-actions">
          <p className="sidebar-action" onClick={() => setShowChangePassword(true)}>
            <FaKey />
            {t("sideBar.changePassword")}
          </p>
          <p className="sidebar-action" onClick={() => setShowLogoutConfirm(true)}>
            <FaSignOutAlt />
            {t("sideBar.signOut")}
          </p>
        </div>
      </aside>

      <div className="logo-image-container"><img src={Logo} alt="Logo" /></div>
      <main className="main-content">{renderActiveTab()}</main>

      {showLogoutConfirm && (
        <LogoutModal
        onConfirm={() => logout()}
        onCancel={() => setShowLogoutConfirm(false)}
      />
      )}
      {showChangePassword && (
        <ChangePasswordModal
        isOpen={showChangePassword}
        onClose={() => setShowChangePassword(false)}
        onChangePassword={handlePasswordChange}
        isLoading={isChangingPassword}
      />
      )}
      <Snackbar message={snackbar} />
    </div>
  );
};

export default AdminHomePage;

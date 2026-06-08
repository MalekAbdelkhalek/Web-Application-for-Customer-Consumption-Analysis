//chefHomePage.js
import React, { useState } from 'react';
import { FaUser, FaKey, FaUsers, FaSignOutAlt, FaUserTie} from 'react-icons/fa';
import UserProfileEditable from '../components/user/UserProfileEditable';
import UserManagementTable from '../components/chef/UserManagementTable';
import SessionExpired from '../components/utils/expired/SessionExpired';
import useTokenManager from '../hooks/useTokenManager'; 
import { useUserProfile } from '../hooks/userHooks/useUserProfile';
import Snackbar from '../components/utils/bars/Snackbar';
import ChangePasswordModal from '../components/utils/modals/ChangePasswordModal';
import LogoutModal from '../components/utils/modals/LogoutModal';
import { useAuthPassword } from '../hooks/useAuthPassword';
import Logo from '../assets/images/Logo.png';
import { useTranslation } from "react-i18next";
import useExpired from '../hooks/useExpired';

 
const ChefHomePage = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const { logout } = useTokenManager();
  const {tempData} = useUserProfile();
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
  // eslint-disable-next-line
  const { t, i18n } = useTranslation();
    const changeLanguage = (lang) => {
      i18n.changeLanguage(lang);
    };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'profile':
        return <UserProfileEditable />;
      case 'users': 
        return <UserManagementTable />;
      default:
        return null;
    }
  };
  if (isExpired) return <SessionExpired />;

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-content">
          <div className="user-avatar">
            <FaUserTie className="avatar-icon" /> {/* Using FaUserCircle from react-icons */}
          </div>
          <h2 className="user-name">{tempData.first_name} {tempData.last_name}</h2>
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
                className={activeTab === 'users' ? 'active' : ''}
                onClick={() => setActiveTab('users')}
              >
                <FaUsers style={{ marginRight: '8px' }} />
                {t("sideBar.users")}
              </li>
              <li className="language-toggle">
                <button
                  type="button"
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

export default ChefHomePage;

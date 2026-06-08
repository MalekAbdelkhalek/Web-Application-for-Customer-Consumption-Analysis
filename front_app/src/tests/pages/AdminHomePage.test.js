import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import AdminHomePage from '../../pages/adminHomePage';
import '@testing-library/jest-dom';

// 🧩 Mock translation
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
    i18n: {
      language: 'en',
      changeLanguage: jest.fn(),
    },
  }),
}));

// 🧩 Mock hooks
jest.mock('../../hooks/useTokenManager', () => () => ({
  logout: jest.fn(),
}));

jest.mock('../../hooks/adminHooks/useAdminProfile', () => ({
  useAdminProfile: () => ({
    photoUrl: 'test-avatar.png',
    tempData: { first_name: 'John', last_name: 'Doe' },
  }),
}));

jest.mock('../../hooks/useAuthPassword', () => ({
  useAuthPassword: () => ({
    handleChangePassword: jest.fn().mockResolvedValue(true),
    snackbar: '',
    passwordState: { loading: false },
  }),
}));

jest.mock('../../hooks/useExpired', () => jest.fn(() => false));

// 🧩 Mock child components
jest.mock('../../components/admin/adminProfile/AdminProfileEditable', () => () => (
  <div data-testid="admin-profile">AdminProfileEditable</div>
));
jest.mock('../../components/admin/adminStores/StoreDashboard', () => () => (
  <div data-testid="store-dashboard">StoreDashboard</div>
));
jest.mock('../../components/admin/adminUsers/ChefManagementTable', () => () => (
  <div data-testid="chef-management">ChefManagementTable</div>
));
jest.mock('../../components/utils/expired/SessionExpired', () => () => (
  <div data-testid="session-expired">SessionExpired</div>
));
jest.mock('../../components/utils/modals/ChangePasswordModal', () => ({ onClose }) => (
  <div data-testid="change-password-modal">
    ChangePasswordModal
    <button onClick={onClose}>Close</button>
  </div>
));
jest.mock('../../components/utils/modals/LogoutModal', () => ({ onCancel }) => (
  <div data-testid="logout-modal">
    LogoutModal
    <button onClick={onCancel}>Cancel</button>
  </div>
));
jest.mock('../../components/utils/bars/Snackbar', () => ({ message }) => (
  <div data-testid="snackbar">{message}</div>
));

describe('AdminHomePage', () => {
  let startTime;
  beforeEach(() => {
    startTime = performance.now();
  });
  
  // afterEach(() => {
  //  const duration = performance.now() - startTime;
  //  console.log(`✅ Test "${expect.getState().currentTestName}" completed in ${duration.toFixed(2)}ms`);
  //  jest.clearAllMocks();
  // });

  test('renders profile tab by default', () => {
    render(<AdminHomePage />);
    expect(screen.getByTestId('admin-profile')).toBeInTheDocument();
  });

  test('switches between tabs correctly', async () => {
    render(<AdminHomePage />);
    
    const storesTab = screen.getByText('sideBar.stores');
    const usersTab = screen.getByText('sideBar.users');

    // Switch to Stores tab
    await act(async () => fireEvent.click(storesTab));
    expect(screen.getByTestId('store-dashboard')).toBeInTheDocument();

    // Switch to Users tab
    await act(async () => fireEvent.click(usersTab));
    expect(screen.getByTestId('chef-management')).toBeInTheDocument();
  });

  test('opens and closes change password modal', async () => {
    render(<AdminHomePage />);
    const changePasswordAction = screen.getByText('sideBar.changePassword');

    // Open modal
    await act(async () => fireEvent.click(changePasswordAction));
    expect(screen.getByTestId('change-password-modal')).toBeInTheDocument();

    // Close modal
    const closeBtn = screen.getByText('Close');
    await act(async () => fireEvent.click(closeBtn));
    expect(screen.queryByTestId('change-password-modal')).not.toBeInTheDocument();
  });

  test('opens and closes logout modal', async () => {
    render(<AdminHomePage />);
    const logoutAction = screen.getByText('sideBar.signOut');

    // Open modal
    await act(async () => fireEvent.click(logoutAction));
    expect(screen.getByTestId('logout-modal')).toBeInTheDocument();

    // Close modal
    const cancelBtn = screen.getByText('Cancel');
    await act(async () => fireEvent.click(cancelBtn));
    expect(screen.queryByTestId('logout-modal')).not.toBeInTheDocument();
  });

  test('shows session expired screen when isExpired is true', () => {
    const mockUseExpired = require('../../hooks/useExpired');
    mockUseExpired.mockReturnValueOnce(true);

    render(<AdminHomePage />);
    expect(screen.getByTestId('session-expired')).toBeInTheDocument();
  });

  test('renders language button and toggles language text', () => {
    render(<AdminHomePage />);
    const langButton = screen.getByRole('button', { name: /Français/i });
    expect(langButton).toBeInTheDocument();
  });
});
 
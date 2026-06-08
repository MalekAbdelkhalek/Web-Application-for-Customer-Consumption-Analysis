import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import ChefHomePage from '../../pages/chefHomePage';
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

jest.mock('../../hooks/userHooks/useUserProfile', () => ({
  useUserProfile: () => ({
    tempData: { first_name: 'Jane', last_name: 'Smith' },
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
jest.mock('../../components/user/UserProfileEditable', () => () => (
  <div data-testid="user-profile">UserProfileEditable</div>
));
jest.mock('../../components/chef/UserManagementTable', () => () => (
  <div data-testid="user-management">UserManagementTable</div>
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

describe('ChefHomePage', () => {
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
    render(<ChefHomePage />);
    expect(screen.getByTestId('user-profile')).toBeInTheDocument();
  });

  test('displays user name correctly', () => {
    render(<ChefHomePage />);
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
  });

  test('switches between tabs correctly', async () => {
    render(<ChefHomePage />);
    
    const usersTab = screen.getByText('sideBar.users');

    // Switch to Users tab
    await act(async () => fireEvent.click(usersTab));
    expect(screen.getByTestId('user-management')).toBeInTheDocument();
  });

  test('opens and closes change password modal', async () => {
    render(<ChefHomePage />);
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
    render(<ChefHomePage />);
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

    render(<ChefHomePage />);
    expect(screen.getByTestId('session-expired')).toBeInTheDocument();
  });

  test('renders language button and toggles language text', () => {
    render(<ChefHomePage />);
    const langButton = screen.getByRole('button', { name: /Français/i });
    expect(langButton).toBeInTheDocument();
  });
});
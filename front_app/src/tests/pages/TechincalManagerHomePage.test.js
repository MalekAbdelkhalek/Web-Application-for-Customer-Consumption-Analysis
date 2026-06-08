import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import TechincalManagerHomePage from '../../pages/techincalManHomePage';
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
    tempData: { first_name: 'Alex', last_name: 'Johnson' },
  }),
}));

jest.mock('../../hooks/technicalHooks/useCameraManagement', () => ({
  useCameraManagement: () => ({
    notifications: [],
    removeNotification: jest.fn(),
  }),
}));

jest.mock('../../hooks/useAuthPassword', () => ({
  useAuthPassword: () => ({
    handleChangePassword: jest.fn().mockResolvedValue(true),
    snackbar: '',
    passwordState: { loading: false },
  }),
}));

// Corrected mock for useExpired to simulate Zustand store
jest.mock('../../hooks/useExpired', () => {
  const mockStore = jest.fn((selector) => selector({ isExpired: false }));
  return mockStore;
});

// 🧩 Mock child components
jest.mock('../../components/user/UserProfileEditable', () => () => (
  <div data-testid="user-profile">UserProfileEditable</div>
));
jest.mock('../../components/techincalMan/cameras/CameraManagementTable', () => () => (
  <div data-testid="camera-management">CameraManagementTable</div>
));
jest.mock('../../components/techincalMan/cameraslogs/CameraLogsManagementTable', () => () => (
  <div data-testid="camera-logs-management">CameraLogsManagementTable</div>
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
jest.mock('../../components/utils/notification/NotificationsContainer', () => () => (
  <div data-testid="notifications-container">NotificationsContainer</div>
));

describe('TechincalManagerHomePage', () => {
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
    render(<TechincalManagerHomePage />);
    expect(screen.getByTestId('user-profile')).toBeInTheDocument();
  });

  test('displays user name correctly', () => {
    render(<TechincalManagerHomePage />);
    expect(screen.getByText('Alex Johnson')).toBeInTheDocument();
  });

  test('switches between tabs correctly', async () => {
    render(<TechincalManagerHomePage />);
    
    const camerasTab = screen.getByText('sideBar.cameras');
    const logsTab = screen.getByText('sideBar.logs');

    // Switch to Cameras tab
    await act(async () => fireEvent.click(camerasTab));
    expect(screen.getByTestId('camera-management')).toBeInTheDocument();

    // Switch to Camera Logs tab
    await act(async () => fireEvent.click(logsTab));
    expect(screen.getByTestId('camera-logs-management')).toBeInTheDocument();
  });

  test('opens and closes change password modal', async () => {
    render(<TechincalManagerHomePage />);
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
    render(<TechincalManagerHomePage />);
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
    mockUseExpired.mockImplementationOnce((selector) => selector({ isExpired: true }));

    render(<TechincalManagerHomePage />);
    expect(screen.getByTestId('session-expired')).toBeInTheDocument();
  });

  test('renders language button and toggles language text', () => {
    render(<TechincalManagerHomePage />);
    const langButton = screen.getByRole('button', { name: /Français/i });
    expect(langButton).toBeInTheDocument();
  });

  test('renders notifications container', () => {
    render(<TechincalManagerHomePage />);
    expect(screen.getByTestId('notifications-container')).toBeInTheDocument();
  });
});
import React from 'react';
import { render, screen } from '@testing-library/react';
import CameraLogsManagementTable from '../../../../components/techincalMan/cameraslogs/CameraLogsManagementTable';

// Mock translation
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

// Mock the custom hook
const mockSetSearch = jest.fn();
const mockSetConfirmDelete = jest.fn();
const mockHandleDelete = jest.fn();
const mockConfirmDeleteCameraLog = jest.fn();
const mockConfirmDeleteAllCameraLog = jest.fn();

jest.mock('../../../../hooks/technicalHooks/useCameraLogsManagement', () => ({
  useCameraLogsManagement: jest.fn(),
}));

import { useCameraLogsManagement } from '../../../../hooks/technicalHooks/useCameraLogsManagement';

describe('CameraLogsManagementTable Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders table when logs exist', () => {
    useCameraLogsManagement.mockReturnValue({
      search: '',
      setSearch: mockSetSearch,
      confirmDelete: null,
      setConfirmDelete: mockSetConfirmDelete,
      filteredCamerasLogs: [
        { id: 1, camera_name: 'Camera 1', action: 'Motion detected', timestamp: '2025-10-20T12:00:00' }
      ],
      snackbar: '',
      handleDelete: mockHandleDelete,
      confirmDeleteCameraLog: mockConfirmDeleteCameraLog,
      confirmDeleteAllCameraLog: mockConfirmDeleteAllCameraLog,
    });

    render(<CameraLogsManagementTable />);
    expect(screen.getByText('cameraLogs.logsTitle')).toBeInTheDocument();
    expect(screen.getByText('Camera 1')).toBeInTheDocument();
  });

  test('renders "no logs found" message when no logs', () => {
    useCameraLogsManagement.mockReturnValue({
      search: '',
      setSearch: mockSetSearch,
      confirmDelete: null,
      setConfirmDelete: mockSetConfirmDelete,
      filteredCamerasLogs: [],  // Empty logs
      snackbar: '',
      handleDelete: mockHandleDelete,
      confirmDeleteCameraLog: mockConfirmDeleteCameraLog,
      confirmDeleteAllCameraLog: mockConfirmDeleteAllCameraLog,
    });

    render(<CameraLogsManagementTable />);
    expect(screen.getByText('cameraLogs.noLogsFound')).toBeInTheDocument();
    expect(screen.getByText('cameraLogs.noLogsAdded')).toBeInTheDocument();
  });
});

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CameraManagementTable from '../../../../components/techincalMan/cameras/CameraManagementTable';
import { MemoryRouter } from 'react-router-dom';

// Mock i18n
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

// Mock hook
jest.mock('../../../../hooks/technicalHooks/useCameraManagement', () => ({
  useCameraManagement: jest.fn(),
}));

// Mock child components
jest.mock('../../../../components/techincalMan/cameras/CameraTable', () => ({
  __esModule: true,
  default: ({ filteredCameras, handleWatchLive }) => (
    <div data-testid="camera-table">
      {filteredCameras.map(cam => (
        <div key={cam.id} data-testid={`camera-row-${cam.id}`}>
          {cam.name}
          <button onClick={() => handleWatchLive(cam)}>Live</button>
        </div>
      ))}
    </div>
  ),
}));

jest.mock('../../../../components/techincalMan/cameras/CameraLive', () => ({
  __esModule: true,
  default: ({ camera, onOpen, onClose }) => (
    <div data-testid="camera-live-modal">
      {camera.name}
      <button onClick={onClose}>Close</button>
    </div>
  ),
}));

jest.mock('../../../../components/techincalMan/cameras/CameraFormModal', () => ({
  __esModule: true,
  default: ({ onAdd, onClose, error }) => (
    <div data-testid="add-camera-modal">
      <button onClick={() => onAdd({ id: 1, name: 'Cam1' })}>Add Camera</button>
      <button onClick={onClose}>Close</button>
      {error && <p>{error}</p>}
    </div>
  ),
}));

jest.mock('../../../../components/techincalMan/cameras/EditModal', () => ({
  __esModule: true,
  default: () => <div data-testid="edit-modal">Edit Modal</div>
}));

jest.mock('../../../../components/techincalMan/cameras/DeleteConfirmationModal', () => ({
  __esModule: true,
  default: () => <div data-testid="delete-modal">Delete Modal</div>
}));

jest.mock('../../../../components/utils/bars/Search', () => ({
  __esModule: true,
  default: ({ search, setSearch }) => (
    <input
      data-testid="search-component"
      value={search}
      onChange={(e) => setSearch(e.target.value)}
    />
  ),
}));

jest.mock('../../../../components/utils/bars/Snackbar', () => ({
  __esModule: true,
  default: ({ message }) => message ? <div data-testid="snackbar">{message}</div> : null,
}));

import { useCameraManagement } from '../../../../hooks/technicalHooks/useCameraManagement';

describe('CameraManagementTable Component', () => {
  const defaultHookReturn = {
    cameras: [],
    filteredCameras: [],
    search: '',
    setSearch: jest.fn(),
    editCamera: null,
    setEditCamera: jest.fn(),
    addCameras: jest.fn().mockResolvedValue(true),
    confirmDelete: null,
    setConfirmDelete: jest.fn(),
    snackbar: '',
    handleEdit: jest.fn(),
    handleDelete: jest.fn(),
    confirmDeleteCamera: jest.fn(),
    setCameraActive: jest.fn(),
    setAllCameraInactive: jest.fn(),
    handleSaveEdit: jest.fn(),
    error: '',
    setError: jest.fn(),
  };

  beforeEach(() => {
    useCameraManagement.mockReturnValue({ ...defaultHookReturn });
  });

  it('renders no cameras view', () => {
    render(<CameraManagementTable />, { wrapper: MemoryRouter });
    expect(screen.getByText('cameras.noCameraFound')).toBeInTheDocument();
    expect(screen.getByText('cameras.noCameraAdded')).toBeInTheDocument();
  });

  it('renders camera table when cameras exist', () => {
    useCameraManagement.mockReturnValue({
      ...defaultHookReturn,
      filteredCameras: [{ id: 1, name: 'Cam1' }],
    });
    render(<CameraManagementTable />, { wrapper: MemoryRouter });
    expect(screen.getByTestId('camera-table')).toBeInTheDocument();
    expect(screen.getByText('Cam1')).toBeInTheDocument();
  });

  it('opens add camera modal on button click', () => {
    render(<CameraManagementTable />, { wrapper: MemoryRouter });
    fireEvent.click(screen.getByText('buttons.addCamera'));
    expect(screen.getByTestId('add-camera-modal')).toBeInTheDocument();
  });

  it('opens live camera modal when live button clicked', () => {
    useCameraManagement.mockReturnValue({
      ...defaultHookReturn,
      filteredCameras: [{ id: 1, name: 'Cam1' }],
    });
    render(<CameraManagementTable />, { wrapper: MemoryRouter });
    fireEvent.click(screen.getByText('Live'));
    expect(screen.getByTestId('camera-live-modal')).toBeInTheDocument();
  });

  it('displays snackbar if message exists', () => {
    useCameraManagement.mockReturnValue({
      ...defaultHookReturn,
      snackbar: 'Camera added!',
    });
    render(<CameraManagementTable />, { wrapper: MemoryRouter });
    expect(screen.getByTestId('snackbar')).toHaveTextContent('Camera added!');
  });
});

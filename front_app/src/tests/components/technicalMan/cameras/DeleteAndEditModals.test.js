import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import EditModal from '../../../../components/techincalMan/cameras/EditModal';
import DeleteConfirmationModal from '../../../../components/techincalMan/cameras/DeleteConfirmationModal';

// Mock i18n
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

describe('EditModal Component', () => {
  const editCamera = {
    name: 'Cam1',
    location: 'Lobby',
    camera_type: 'IP',
    ip_address: '192.168.1.1',
    status: 'Active',
    last_checked: '2025-10-20T14:00:00Z',
  };
  let setEditCamera, handleSaveEdit;

  beforeEach(() => {
    setEditCamera = jest.fn();
    handleSaveEdit = jest.fn();
    render(
      <EditModal
        editCamera={editCamera}
        setEditCamera={setEditCamera}
        handleSaveEdit={handleSaveEdit}
      />
    );
  });

  it('renders initial camera data', () => {
    expect(screen.getByPlaceholderText('cameras.cameraNameLabel')).toHaveValue(editCamera.name);
    expect(screen.getByPlaceholderText('cameras.locationLabel')).toHaveValue(editCamera.location);
    expect(screen.getByDisplayValue(editCamera.camera_type)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('cameras.ipAddressLabel')).toHaveValue(editCamera.ip_address);
    expect(screen.getByPlaceholderText('cameras.statusLabel')).toHaveValue(editCamera.status);
    expect(screen.getByPlaceholderText('cameras.lastCheckLabel').value).toContain('Oct 20, 2025');

  });

  it('calls handleSaveEdit when save button clicked', () => {
    fireEvent.click(screen.getByText('buttons.save'));
    expect(handleSaveEdit).toHaveBeenCalled();
  });

  it('calls setEditCamera(null) when cancel button clicked', () => {
    fireEvent.click(screen.getByText('buttons.cancel'));
    expect(setEditCamera).toHaveBeenCalledWith(null);
  });
});

describe('DeleteConfirmationModal Component', () => {
  const cameras = [
    { name: 'Cam1', ip_address: '192.168.1.1' },
    { name: 'Cam2', ip_address: '192.168.1.2' },
  ];
  let setConfirmDelete, confirmDeleteCamera;

  beforeEach(() => {
    setConfirmDelete = jest.fn();
    confirmDeleteCamera = jest.fn();
    render(
      <DeleteConfirmationModal
        cameras={cameras}
        confirmDelete={0}
        setConfirmDelete={setConfirmDelete}
        confirmDeleteCamera={confirmDeleteCamera}
      />
    );
  });

  it('displays camera name and IP in confirmation', () => {
    expect(screen.getByText(/Cam1/)).toBeInTheDocument();
    expect(screen.getByText(/192.168.1.1/)).toBeInTheDocument();
  });

  it('calls confirmDeleteCamera when confirm button clicked', () => {
    fireEvent.click(screen.getByText('buttons.confirm'));
    expect(confirmDeleteCamera).toHaveBeenCalled();
  });

  it('calls setConfirmDelete(null) when cancel button clicked', () => {
    fireEvent.click(screen.getByText('buttons.cancel'));
    expect(setConfirmDelete).toHaveBeenCalledWith(null);
  });
});

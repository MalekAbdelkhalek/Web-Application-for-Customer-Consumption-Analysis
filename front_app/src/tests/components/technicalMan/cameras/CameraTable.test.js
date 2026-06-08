import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import CameraTable from '../../../../components/techincalMan/cameras/CameraTable';

// Mock i18n
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

describe('CameraTable Component', () => {
  const cameras = [
    { id: 1, name: 'Cam1', location: 'Lobby', camera_type: 'IP', ip_address: '192.168.1.1', status: 'Active', last_checked: '2025-10-20T14:00:00Z' },
    { id: 2, name: 'Cam2', location: 'Entrance', camera_type: 'RTSP', ip_address: '192.168.1.2', status: 'Inactive', last_checked: '2025-10-19T10:30:00Z' },
  ];

  let handleEdit, handleDelete, handleWatchLive;

  beforeEach(() => {
    handleEdit = jest.fn();
    handleDelete = jest.fn();
    handleWatchLive = jest.fn();
    render(
      <CameraTable
        filteredCameras={cameras}
        handleEdit={handleEdit}
        handleDelete={handleDelete}
        handleWatchLive={handleWatchLive}
      />
    );
  });

  it('renders table headers', () => {
    const headers = [
      "cameras.cameraNameLabel",
      "cameras.locationLabel",
      "cameras.cameraTypeLabel",
      "cameras.ipAddressLabel",
      "cameras.statusLabel",
      "cameras.lastCheckLabel",
      "cameras.editLabel",
      "cameras.deleteLabel"
    ];
    headers.forEach(header => {
      expect(screen.getByText(header)).toBeInTheDocument();
    });
  });

  it('renders all camera rows', () => {
    cameras.forEach(cam => {
      expect(screen.getByText(cam.name)).toBeInTheDocument();
      expect(screen.getByText(cam.location)).toBeInTheDocument();
      expect(screen.getByText(cam.camera_type)).toBeInTheDocument();
      expect(screen.getByText(cam.ip_address)).toBeInTheDocument();
      expect(screen.getByText(cam.status)).toBeInTheDocument();
    });
  });

  it('calls handleEdit with correct index', () => {
    const editButtons = document.querySelectorAll('.edit-icon-UM');
    fireEvent.click(editButtons[0]);
    expect(handleEdit).toHaveBeenCalledWith(0);
  });

  it('calls handleDelete with correct index', () => {
    const deleteButtons = document.querySelectorAll('.delete-icon');
    fireEvent.click(deleteButtons[1]);
    expect(handleDelete).toHaveBeenCalledWith(1);
  });

  it('calls handleWatchLive with correct camera object', () => {
    const liveLinks = screen.getAllByText("cameras.liveCamera");
    fireEvent.click(liveLinks[0]);
    expect(handleWatchLive).toHaveBeenCalledWith(cameras[0]);
  });
});

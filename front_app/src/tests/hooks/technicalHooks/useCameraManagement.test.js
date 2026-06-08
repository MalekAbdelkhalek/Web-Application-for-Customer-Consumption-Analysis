// src/tests/hooks/technicalHooks/useCameraManagement.test.js
import { renderHook, act, waitFor } from '@testing-library/react';
import { useCameraManagement } from '../../../hooks/technicalHooks/useCameraManagement';

jest.mock('../../../services/cameraServices', () => ({
  getAllCameras: jest.fn(),
  addCamera: jest.fn(),
  updateCamera: jest.fn(),
  deleteCamera: jest.fn(),
  toggleCamera: jest.fn(),
  desactivateAllCameras: jest.fn(),
}));

jest.mock('../../../hooks/useExpired', () => jest.fn(() => ({
  handleSessionError: jest.fn(),
})));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

import {
  getAllCameras,
  addCamera,
  updateCamera,
  deleteCamera,
  toggleCamera,
  desactivateAllCameras,
} from '../../../services/cameraServices';
import useExpired from '../../../hooks/useExpired';

describe('useCameraManagement Hook', () => {
  let handleSessionErrorMock;

  beforeEach(() => {
    jest.clearAllMocks();
    handleSessionErrorMock = jest.fn();
    useExpired.mockReturnValue({ handleSessionError: handleSessionErrorMock });
    jest.useFakeTimers();
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers(); // flush remaining timers inside act
    });
    jest.useRealTimers();
  });

  it('fetches cameras successfully', async () => {
    const mockCameras = [{ id: 1, name: 'Cam1' }];
    getAllCameras.mockResolvedValueOnce({ data: mockCameras });

    const { result } = renderHook(() => useCameraManagement());

    await waitFor(() => expect(result.current.cameras.length).toBe(1));
    expect(result.current.cameras).toEqual(mockCameras);
    expect(getAllCameras).toHaveBeenCalledTimes(1);

    act(() => {
      jest.advanceTimersByTime(2000); // flush snackbar timeout
    });
  });

  it('handles fetch error', async () => {
    const error = { response: { data: { detail: 'Session expired' } } };
    getAllCameras.mockRejectedValueOnce(error);

    renderHook(() => useCameraManagement());

    await waitFor(() => expect(handleSessionErrorMock).toHaveBeenCalledWith(error));

    act(() => {
      jest.advanceTimersByTime(2000);
    });
  });

  it('filters cameras based on search', async () => {
    const mockCameras = [
      { id: 1, name: 'Cam1' },
      { id: 2, name: 'Cam2' },
    ];
    getAllCameras.mockResolvedValue({ data: mockCameras });

    const { result } = renderHook(() => useCameraManagement());

    await waitFor(() => expect(result.current.cameras.length).toBe(2));

    act(() => {
      result.current.setSearch('Cam1');
    });

    expect(result.current.filteredCameras).toEqual([{ id: 1, name: 'Cam1' }]);
  });

  it('adds a camera successfully', async () => {
    addCamera.mockResolvedValue({});
    const { result } = renderHook(() => useCameraManagement());
    const camera = { name: 'Cam1', location: 'Loc1', camera_type: 'Type1', ip_address: '1.2.3.4' };

    let success;
    await act(async () => {
      success = await result.current.addCameras(camera);
    });

    expect(addCamera).toHaveBeenCalledWith(camera);
    expect(result.current.snackbar).toBe('snackbar.cameraAdded');
    expect(success).toBe(true);

    act(() => {
      jest.advanceTimersByTime(2000);
    });
  });

  it('handles add camera error', async () => {
    const error = { response: { data: { error: 'duplicate_ip' } } };
    addCamera.mockRejectedValue(error);

    const { result } = renderHook(() => useCameraManagement());
    const camera = { name: 'Cam1', location: 'Loc1', camera_type: 'Type1', ip_address: '1.2.3.4' };

    let success;
    await act(async () => {
      success = await result.current.addCameras(camera);
    });

    expect(result.current.error).toBe('errors.cameraExists');
    expect(success).toBe(false);

    act(() => {
      jest.advanceTimersByTime(2000);
    });
  });

  it('edits a camera successfully', async () => {
    updateCamera.mockResolvedValue({});
    const { result } = renderHook(() => useCameraManagement());

    act(() => {
      result.current.setEditCamera({ id: 1, name: 'Cam1', location: 'Loc1', camera_type: 'Type1', ip_address: '1.2.3.4' });
    });

    await act(async () => {
      await result.current.handleSaveEdit();
    });

    expect(updateCamera).toHaveBeenCalledWith(1, {
      name: 'Cam1',
      location: 'Loc1',
      camera_type: 'Type1',
      ip_address: '1.2.3.4',
    });
    expect(result.current.snackbar).toBe('snackbar.cameraUpdated');

    act(() => {
      jest.advanceTimersByTime(2000);
    });
  });

  it('deletes a camera successfully', async () => {
    const mockCameras = [{ id: 1, name: 'Cam1' }];
    getAllCameras.mockResolvedValue({ data: mockCameras });
    deleteCamera.mockResolvedValue({});

    const { result } = renderHook(() => useCameraManagement());

    await waitFor(() => expect(result.current.cameras.length).toBe(1));

    act(() => {
      result.current.setConfirmDelete(0);
    });

    await act(async () => {
      await result.current.confirmDeleteCamera();
    });

    expect(deleteCamera).toHaveBeenCalledWith(1);
    expect(result.current.snackbar).toBe('snackbar.cameraDeleted');

    act(() => {
      jest.advanceTimersByTime(2000);
    });
  });

  it('adds and removes notifications', () => {
    const { result } = renderHook(() => useCameraManagement());

    act(() => result.current.addNotification('Test message'));
    expect(result.current.notifications.length).toBe(1);

    const id = result.current.notifications[0].id;
    act(() => result.current.removeNotification(id));
    expect(result.current.notifications.length).toBe(0);
  });
});

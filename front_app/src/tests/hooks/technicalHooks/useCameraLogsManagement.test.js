// src/tests/hooks/technicalHooks/useCameraLogsManagement.test.js
import { renderHook, act, waitFor } from '@testing-library/react';
import { useCameraLogsManagement } from '../../../hooks/technicalHooks/useCameraLogsManagement';

jest.mock('../../../services/cameraLogsService', () => ({
  getAllCamerasLogs: jest.fn(),
  deleteCameraLog: jest.fn(),
  deleteAllCameraLog: jest.fn(),
}));

jest.mock('../../../hooks/useExpired', () => jest.fn(() => ({
  handleSessionError: jest.fn(),
})));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

import { getAllCamerasLogs, deleteCameraLog, deleteAllCameraLog } from '../../../services/cameraLogsService';
import useExpired from '../../../hooks/useExpired';

describe('useCameraLogsManagement Hook', () => {
  let handleSessionErrorMock;

  beforeEach(() => {
    jest.clearAllMocks();
    handleSessionErrorMock = jest.fn();
    useExpired.mockReturnValue({ handleSessionError: handleSessionErrorMock });
    jest.useFakeTimers(); // <-- enable fake timers
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers(); // flush leftover timeouts
    });
    jest.useRealTimers();
  });

  it('fetches cameras logs successfully', async () => {
    const mockLogs = [{ id: 1, name: 'Camera1' }];
    getAllCamerasLogs.mockResolvedValueOnce({ data: mockLogs });

    const { result } = renderHook(() => useCameraLogsManagement());

    await waitFor(() => expect(result.current.camerasLogs.length).toBe(1));
    expect(result.current.camerasLogs).toEqual(mockLogs);
    expect(getAllCamerasLogs).toHaveBeenCalledTimes(1);

    act(() => {
      jest.advanceTimersByTime(2000); // flush snackbar timeout
    });
  });

  it('handles fetch error', async () => {
    const error = { response: { data: { detail: 'Session expired' } } };
    getAllCamerasLogs.mockRejectedValueOnce(error);

    renderHook(() => useCameraLogsManagement());

    await waitFor(() => expect(handleSessionErrorMock).toHaveBeenCalledWith(error));

    act(() => {
      jest.advanceTimersByTime(2000);
    });
  });

  it('filters cameras logs based on search', async () => {
    const mockLogs = [
      { id: 1, name: 'Camera1' },
      { id: 2, name: 'Camera2' },
    ];
    getAllCamerasLogs.mockResolvedValue({ data: mockLogs });

    const { result } = renderHook(() => useCameraLogsManagement());

    await waitFor(() => expect(result.current.camerasLogs.length).toBe(2));

    act(() => {
      result.current.setSearch('Camera1');
    });

    expect(result.current.filteredCamerasLogs).toEqual([{ id: 1, name: 'Camera1' }]);
  });

  it('deletes a single camera log successfully', async () => {
    const mockLogs = [{ id: 1, name: 'Camera1' }];
    getAllCamerasLogs.mockResolvedValue({ data: mockLogs });
    deleteCameraLog.mockResolvedValue({});

    const { result } = renderHook(() => useCameraLogsManagement());

    await waitFor(() => expect(result.current.camerasLogs.length).toBe(1));

    act(() => {
      result.current.setConfirmDelete(0);
    });

    await act(async () => {
      await result.current.confirmDeleteCameraLog();
    });

    expect(deleteCameraLog).toHaveBeenCalledWith(1);
    expect(result.current.snackbar).toBe('snackbar.cameraLogDeleted');

    act(() => {
      jest.advanceTimersByTime(2000);
    });
  });

  it('deletes all camera logs successfully', async () => {
    deleteAllCameraLog.mockResolvedValue({});

    const { result } = renderHook(() => useCameraLogsManagement());

    await act(async () => {
      await result.current.confirmDeleteAllCameraLog();
    });

    expect(deleteAllCameraLog).toHaveBeenCalledTimes(1);
    expect(result.current.snackbar).toBe('snackbar.cameraLogsDeleted');

    act(() => {
      jest.advanceTimersByTime(2000);
    });
  });
});

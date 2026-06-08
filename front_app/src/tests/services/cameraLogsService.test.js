import axios from 'axios';
import {
  getAllCamerasLogs,
  deleteCameraLog,
  deleteAllCameraLog,
} from '../../services/cameraLogsService';
import { cameraLogsList, cameraLogsDelete, cameraAllLogsDelete } from '../../api/cameraLogs';

jest.mock('axios');

describe('cameraLogsService', () => {
  const axiosConfig = { withCredentials: true };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch all camera logs', async () => {
    const mockResponse = { data: [{ id: 1, message: 'Camera log 1' }] };
    axios.get.mockResolvedValue(mockResponse);

    const response = await getAllCamerasLogs();

    expect(axios.get).toHaveBeenCalledWith(cameraLogsList, axiosConfig);
    expect(response).toEqual(mockResponse);
  });

  it('should delete a specific camera log', async () => {
    const id = '123';
    const mockResponse = { data: { success: true } };
    axios.delete.mockResolvedValue(mockResponse);

    const response = await deleteCameraLog(id);

    expect(axios.delete).toHaveBeenCalledWith(
      cameraLogsDelete.replace('<str:id>', id),
      axiosConfig
    );
    expect(response).toEqual(mockResponse);
  });

  it('should delete all camera logs', async () => {
    const mockResponse = { data: { success: true } };
    axios.delete.mockResolvedValue(mockResponse);

    const response = await deleteAllCameraLog();

    expect(axios.delete).toHaveBeenCalledWith(cameraAllLogsDelete, axiosConfig);
    expect(response).toEqual(mockResponse);
  });
});

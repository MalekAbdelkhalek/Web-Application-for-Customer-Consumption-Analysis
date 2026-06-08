import axios from 'axios';
import {
  getAllCameras,
  addCamera,
  getCamera,
  updateCamera,
  deleteCamera,
  toggleCamera,
  desactivateAllCameras,
} from '../../services/cameraServices';
import {
  cameraList,
  cameraDetail,
  desactivateCameras,
  toggleCameraById,
} from '../../api/camera';

jest.mock('axios');

describe('cameraService', () => {
  const axiosConfig = { withCredentials: true };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch all cameras', async () => {
    const mockResponse = { data: [{ id: 1, name: 'Camera 1' }] };
    axios.get.mockResolvedValue(mockResponse);

    const response = await getAllCameras();

    expect(axios.get).toHaveBeenCalledWith(cameraList, axiosConfig);
    expect(response).toEqual(mockResponse);
  });

  it('should add a new camera', async () => {
    const data = { name: 'New Camera' };
    const mockResponse = { data: { id: 1, ...data } };
    axios.post.mockResolvedValue(mockResponse);

    const response = await addCamera(data);

    expect(axios.post).toHaveBeenCalledWith(cameraList, data, axiosConfig);
    expect(response).toEqual(mockResponse);
  });

  it('should fetch a specific camera by id', async () => {
    const id = '123';
    const mockResponse = { data: { id, name: 'Camera 123' } };
    axios.get.mockResolvedValue(mockResponse);

    const response = await getCamera(id);

    expect(axios.get).toHaveBeenCalledWith(
      cameraDetail.replace('<str:pk>', id),
      axiosConfig
    );
    expect(response).toEqual(mockResponse);
  });

  it('should update a camera by id', async () => {
    const id = '123';
    const data = { name: 'Updated Camera' };
    const mockResponse = { data: { success: true } };
    axios.put.mockResolvedValue(mockResponse);

    const response = await updateCamera(id, data);

    expect(axios.put).toHaveBeenCalledWith(
      cameraDetail.replace('<str:pk>', id),
      data,
      axiosConfig
    );
    expect(response).toEqual(mockResponse);
  });

  it('should delete a camera by id', async () => {
    const id = '123';
    const mockResponse = { data: { deleted: true } };
    axios.delete.mockResolvedValue(mockResponse);

    const response = await deleteCamera(id);

    expect(axios.delete).toHaveBeenCalledWith(
      cameraDetail.replace('<str:pk>', id),
      axiosConfig
    );
    expect(response).toEqual(mockResponse);
  });

  it('should toggle a camera by id', async () => {
    const id = '123';
    const mockResponse = { data: { toggled: true } };
    axios.post.mockResolvedValue(mockResponse);

    const response = await toggleCamera(id);

    expect(axios.post).toHaveBeenCalledWith(
      toggleCameraById.replace('<str:camera_id>', id),
      null,
      axiosConfig
    );
    expect(response).toEqual(mockResponse);
  });

  it('should deactivate all cameras', async () => {
    const mockResponse = { data: { success: true } };
    axios.post.mockResolvedValue(mockResponse);

    const response = await desactivateAllCameras();

    expect(axios.post).toHaveBeenCalledWith(desactivateCameras, null, axiosConfig);
    expect(response).toEqual(mockResponse);
  });
});

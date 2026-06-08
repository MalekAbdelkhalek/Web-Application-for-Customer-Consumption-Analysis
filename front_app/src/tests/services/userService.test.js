import axios from 'axios';
import {
  fetchUserInfo,
  updateUserInfo,
  deleteUser,
} from '../../services/userService';
import { getUserInfo, editUserInfo, deleteUserInfo } from '../../api/user';

jest.mock('axios');

describe('userService', () => {
  const axiosConfig = { withCredentials: true };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch user info', async () => {
    const mockResponse = { data: { first_name: 'John', last_name: 'Doe' } };
    axios.get.mockResolvedValue(mockResponse);

    const response = await fetchUserInfo();

    expect(axios.get).toHaveBeenCalledWith(getUserInfo, axiosConfig);
    expect(response).toEqual(mockResponse);
  });

  it('should update user info', async () => {
    const data = { first_name: 'Updated', last_name: 'User' };
    const mockResponse = { data: { success: true } };
    axios.put.mockResolvedValue(mockResponse);

    const response = await updateUserInfo(data);

    expect(axios.put).toHaveBeenCalledWith(editUserInfo, data, axiosConfig);
    expect(response).toEqual(mockResponse);
  });

  it('should delete user account', async () => {
    const mockResponse = { data: { deleted: true } };
    axios.delete.mockResolvedValue(mockResponse);

    const response = await deleteUser();

    expect(axios.delete).toHaveBeenCalledWith(deleteUserInfo, axiosConfig);
    expect(response).toEqual(mockResponse);
  });
});

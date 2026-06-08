import axios from 'axios';
import {
  chefAllUsers,
  editUsers,
  deleteUser,
} from '../../services/chefService';
import {
  chefGetAllUsers,
  editUserByLocation,
  deleteUserByLocation,
} from '../../api/chef';

jest.mock('axios');

describe('chefService', () => {
  const axiosConfig = { withCredentials: true };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch all users for chef', async () => {
    const mockResponse = { data: [{ email: 'user1@example.com' }] };
    axios.get.mockResolvedValue(mockResponse);

    const response = await chefAllUsers();

    expect(axios.get).toHaveBeenCalledWith(chefGetAllUsers, axiosConfig);
    expect(response).toEqual(mockResponse);
  });

  it('should edit a user by email', async () => {
    const email = 'user@example.com';
    const data = { role: 'manager' };
    const mockResponse = { data: { success: true } };
    axios.put.mockResolvedValue(mockResponse);

    const response = await editUsers(email, data);

    expect(axios.put).toHaveBeenCalledWith(
      editUserByLocation.replace('<str:user_email>', email),
      data,
      axiosConfig
    );
    expect(response).toEqual(mockResponse);
  });

  it('should delete a user by email', async () => {
    const email = 'user@example.com';
    const mockResponse = { data: { deleted: true } };
    axios.delete.mockResolvedValue(mockResponse);

    const response = await deleteUser(email);

    expect(axios.delete).toHaveBeenCalledWith(
      deleteUserByLocation.replace('<str:user_email>', email),
      axiosConfig
    );
    expect(response).toEqual(mockResponse);
  });
});

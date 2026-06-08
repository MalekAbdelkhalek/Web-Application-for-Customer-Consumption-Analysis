import axios from 'axios';
import {
  fetchAdminInfo,
  updateAdminInfo,
  fetchAdminPhoto,
  getAllUsers,
  editUsers,
  deleteUser,
} from '../../services/adminService';

// Mock axios so no real API requests are made
jest.mock('axios');

describe('Admin Service', () => {
  const mockData = { name: 'Admin', email: 'admin@example.com' };
  const mockUrl = 'https://example.com/photo.jpg';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('fetchAdminInfo should call GET /admin info and return data', async () => {
    axios.get.mockResolvedValue({ data: mockData });

    const response = await fetchAdminInfo();

    expect(axios.get).toHaveBeenCalledTimes(1);
    expect(response.data).toEqual(mockData);
  });

  test('updateAdminInfo should call PUT /admin info with data', async () => {
    axios.put.mockResolvedValue({ data: { success: true } });

    const data = { name: 'New Admin' };
    const response = await updateAdminInfo(data);

    expect(axios.put).toHaveBeenCalledTimes(1);
    expect(axios.put).toHaveBeenCalledWith(expect.any(String), data, { withCredentials: true });
    expect(response.data.success).toBe(true);
  });

  test('fetchAdminPhoto should return a blob URL', async () => {
    const blob = new Blob(['photo data'], { type: 'image/jpeg' });
    axios.get.mockResolvedValue({ data: blob });

    // Mock URL.createObjectURL
    const mockObjectURL = 'blob:http://localhost/photo';
    global.URL.createObjectURL = jest.fn(() => mockObjectURL);

    const result = await fetchAdminPhoto(mockUrl);

    expect(axios.get).toHaveBeenCalledWith(mockUrl, { responseType: 'blob', withCredentials: true });
    expect(result).toBe(mockObjectURL);
  });

  test('getAllUsers should call GET /admin users', async () => {
    const users = [{ id: 1, name: 'User1' }];
    axios.get.mockResolvedValue({ data: users });

    const response = await getAllUsers();

    expect(axios.get).toHaveBeenCalledTimes(1);
    expect(response.data).toEqual(users);
  });

  test('editUsers should call PUT /admin/editUser/<email> with data', async () => {
    axios.put.mockResolvedValue({ data: { updated: true } });

    const email = 'user@example.com';
    const data = { role: 'Manager' };

    const response = await editUsers(email, data);

    expect(axios.put).toHaveBeenCalledTimes(1);
    expect(axios.put).toHaveBeenCalledWith(expect.stringContaining(email), data, { withCredentials: true });
    expect(response.data.updated).toBe(true);
  });

  test('deleteUser should call DELETE /admin/deleteUser/<email>', async () => {
    axios.delete.mockResolvedValue({ data: { deleted: true } });

    const email = 'user@example.com';
    const response = await deleteUser(email);

    expect(axios.delete).toHaveBeenCalledTimes(1);
    expect(axios.delete).toHaveBeenCalledWith(expect.stringContaining(email), { withCredentials: true });
    expect(response.data.deleted).toBe(true);
  });
});

import axios from 'axios';
import { inviteChef, inviteUser } from '../../services/inviteService';
import { inviteChefURL, inviteUserURL } from '../../api/invite';

jest.mock('axios');

describe('inviteService', () => {
  const axiosConfig = { withCredentials: true };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should invite a chef with correct data', async () => {
    const storeData = { email: 'chef@example.com', name: 'Chef John' };
    const mockResponse = { data: { success: true } };
    axios.post.mockResolvedValue(mockResponse);

    const response = await inviteChef(storeData);

    expect(axios.post).toHaveBeenCalledWith(inviteChefURL, storeData, axiosConfig);
    expect(response).toEqual(mockResponse);
  });

  it('should invite a user with correct data', async () => {
    const userData = { email: 'user@example.com', name: 'User Alice' };
    const mockResponse = { data: { invited: true } };
    axios.post.mockResolvedValue(mockResponse);

    const response = await inviteUser(userData);

    expect(axios.post).toHaveBeenCalledWith(inviteUserURL, userData, axiosConfig);
    expect(response).toEqual(mockResponse);
  });
});

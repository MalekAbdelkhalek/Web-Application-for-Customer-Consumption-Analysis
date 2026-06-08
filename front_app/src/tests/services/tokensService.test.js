import axios from 'axios';
import { refreshAccessToken, logoutUser } from '../../services/tokensService';
import { logOut, refreshToken as refreshTokenURL } from '../../api/tokens';

jest.mock('axios');

describe('tokensService', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('refreshAccessToken', () => {
    it('should return access token when request succeeds', async () => {
      const mockResponse = { data: { access: 'new_access_token' } };
      axios.post.mockResolvedValue(mockResponse);

      const result = await refreshAccessToken();

      expect(axios.post).toHaveBeenCalledWith(
        refreshTokenURL,
        {},
        { withCredentials: true }
      );
      expect(result).toBe('new_access_token');
    });

    it('should throw an error when request fails', async () => {
      const mockError = { response: { data: { detail: 'Token expired' } } };
      axios.post.mockRejectedValue(mockError);

      await expect(refreshAccessToken()).rejects.toEqual(mockError);
      expect(console.error).toHaveBeenCalled;
    });
  });

  describe('logoutUser', () => {
    it('should return success message when logout succeeds', async () => {
      const mockResponse = { data: { message: 'Logged out successfully' } };
      axios.post.mockResolvedValue(mockResponse);

      const result = await logoutUser();

      expect(axios.post).toHaveBeenCalledWith(
        logOut,
        {},
        { withCredentials: true }
      );
      expect(result).toBe('Logged out successfully');
    });

    it('should throw an error when logout fails', async () => {
      const mockError = { response: { data: { detail: 'Logout failed' } } };
      axios.post.mockRejectedValue(mockError);

      await expect(logoutUser()).rejects.toEqual(mockError);
      expect(console.error).toHaveBeenCalled;
    });
  });
});

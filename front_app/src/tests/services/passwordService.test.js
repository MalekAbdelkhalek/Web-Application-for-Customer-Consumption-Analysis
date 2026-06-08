import axios from 'axios';
import {
  sendForgotCode,
  verifyForgotCode,
  changeForgotPassword,
  changePassword,
} from '../../services/passwordService';
import {
  forgotPasswordRequestURL,
  forgotPasswordVerifyURL,
  forgotPasswordChangeURL,
  changePasswordUrl,
} from '../../api/password';

jest.mock('axios');

describe('passwordService', () => {
  const axiosConfig = { withCredentials: true };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should send a forgot password code to the user email', async () => {
    const email = 'user@example.com';
    const mockResponse = { data: { sent: true } };
    axios.post.mockResolvedValue(mockResponse);

    const response = await sendForgotCode(email);

    expect(axios.post).toHaveBeenCalledWith(forgotPasswordRequestURL, { email });
    expect(response).toEqual(mockResponse);
  });

  it('should verify the forgot password code', async () => {
    const email = 'user@example.com';
    const code = '123456';
    const mockResponse = { data: { verified: true } };
    axios.post.mockResolvedValue(mockResponse);

    const response = await verifyForgotCode(email, code);

    expect(axios.post).toHaveBeenCalledWith(forgotPasswordVerifyURL, { email, code });
    expect(response).toEqual(mockResponse);
  });

  it('should change the password after forgot password verification', async () => {
    const email = 'user@example.com';
    const newPassword = 'newPass123';
    const mockResponse = { data: { success: true } };
    axios.post.mockResolvedValue(mockResponse);

    const response = await changeForgotPassword(email, newPassword);

    expect(axios.post).toHaveBeenCalledWith(
      forgotPasswordChangeURL,
      { email, new_password: newPassword }
    );
    expect(response).toEqual(mockResponse);
  });

  it('should change the password when logged in', async () => {
    const currentPassword = 'oldPass';
    const newPassword = 'newPass123';
    const mockResponse = { data: { success: true } };
    axios.post.mockResolvedValue(mockResponse);

    const response = await changePassword(currentPassword, newPassword);

    expect(axios.post).toHaveBeenCalledWith(
      changePasswordUrl,
      { current_password: currentPassword, new_password: newPassword },
      axiosConfig
    );
    expect(response).toEqual(mockResponse);
  });
});

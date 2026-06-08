import axios from 'axios';
import {
  requestAdminLoginCode,
  verifyAdminLoginCode,
  requestAdminSignupCode,
  verifyAdminSignup,
} from '../../services/authAdminService';

// Mock axios to avoid real HTTP requests
jest.mock('axios');

describe('authService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('requestAdminLoginCode should call POST with email and password', async () => {
    axios.post.mockResolvedValue({ data: { success: true } });

    const email = 'admin@example.com';
    const password = '12345';

    const response = await requestAdminLoginCode(email, password);

    expect(axios.post).toHaveBeenCalledTimes(1);
    expect(axios.post).toHaveBeenCalledWith(expect.any(String), { email, password });
    expect(response.data.success).toBe(true);
  });

  test('verifyAdminLoginCode should call POST with email, code, and withCredentials', async () => {
    axios.post.mockResolvedValue({ data: { verified: true } });

    const email = 'admin@example.com';
    const code = '123456';

    const response = await verifyAdminLoginCode(email, code);

    expect(axios.post).toHaveBeenCalledTimes(1);
    expect(axios.post).toHaveBeenCalledWith(
      expect.any(String),
      { email, code },
      { withCredentials: true }
    );
    expect(response.data.verified).toBe(true);
  });

  test('requestAdminSignupCode should call POST with email', async () => {
    axios.post.mockResolvedValue({ data: { sent: true } });

    const email = 'newadmin@example.com';
    const response = await requestAdminSignupCode(email);

    expect(axios.post).toHaveBeenCalledTimes(1);
    expect(axios.post).toHaveBeenCalledWith(expect.any(String), { email });
    expect(response.data.sent).toBe(true);
  });

  test('verifyAdminSignup should send FormData with all fields and call POST with withCredentials', async () => {
    axios.post.mockResolvedValue({ data: { registered: true } });

    // Mock console.log to avoid noisy logs in test output
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

    const formData = {
      email: 'newadmin@example.com',
      first_name: 'John',
      last_name: 'Doe',
      password: 'secret',
      phone_number: '123456789',
      profession: 'Manager',
      photo: new Blob(['fake-photo'], { type: 'image/png' }),
    };
    const code = '987654';

    const response = await verifyAdminSignup(formData, code);

    expect(axios.post).toHaveBeenCalledTimes(1);
    const callArgs = axios.post.mock.calls[0];

    // Verify URL argument
    expect(typeof callArgs[0]).toBe('string');

    // Verify FormData structure
    const payload = callArgs[1];
    expect(payload).toBeInstanceOf(FormData);
    expect(payload.get('email')).toBe(formData.email);
    expect(payload.get('first_name')).toBe(formData.first_name);
    expect(payload.get('code')).toBe(code);
    expect(payload.get('photo')).toBeInstanceOf(Blob);

    // Verify options
    expect(callArgs[2]).toEqual({ withCredentials: true });

    expect(response.data.registered).toBe(true);

    consoleSpy.mockRestore();
  });
});

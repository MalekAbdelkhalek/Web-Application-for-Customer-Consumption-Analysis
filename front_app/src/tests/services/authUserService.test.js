import axios from 'axios';
import {
  requestLoginCode,
  verifyLoginCode,
  requestSignupCode,
  verifySignup,
} from '../../services/authUserService'; // adjust the path if needed

// Mock axios so no real API requests happen
jest.mock('axios');

describe('authUserService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('requestLoginCode should send POST with invite_token and password', async () => {
    axios.post.mockResolvedValue({ data: { success: true } });

    const invite_token = 'invite-123';
    const password = 'testpass';

    const response = await requestLoginCode(invite_token, password);

    expect(axios.post).toHaveBeenCalledTimes(1);
    expect(axios.post).toHaveBeenCalledWith(
      expect.any(String),
      { invite_token, password }
    );
    expect(response.data.success).toBe(true);
  });

  test('verifyLoginCode should send POST with email, code, and withCredentials', async () => {
    axios.post.mockResolvedValue({ data: { verified: true } });

    const email = 'user@example.com';
    const code = '123456';

    const response = await verifyLoginCode(email, code);

    expect(axios.post).toHaveBeenCalledTimes(1);
    expect(axios.post).toHaveBeenCalledWith(
      expect.any(String),
      { email, code },
      { withCredentials: true }
    );
    expect(response.data.verified).toBe(true);
  });

  test('requestSignupCode should send POST with invite_token', async () => {
    axios.post.mockResolvedValue({ data: { sent: true } });

    const invite_token = 'invite-xyz';
    const response = await requestSignupCode(invite_token);

    expect(axios.post).toHaveBeenCalledTimes(1);
    expect(axios.post).toHaveBeenCalledWith(expect.any(String), { invite_token });
    expect(response.data.sent).toBe(true);
  });

  test('verifySignup should send FormData with correct fields and withCredentials', async () => {
    axios.post.mockResolvedValue({ data: { registered: true } });

    // Mock console.log to avoid spam
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

    const formData = {
      first_name: 'Jane',
      last_name: 'Doe',
      password: 'secure123',
      phone_number: '1234567890',
    };
    const code = '654321';
    const invite_token = 'invite-abc';

    const response = await verifySignup(formData, code, invite_token);

    expect(axios.post).toHaveBeenCalledTimes(1);

    const callArgs = axios.post.mock.calls[0];
    const url = callArgs[0];
    const payload = callArgs[1];
    const config = callArgs[2];

    // URL should be a string
    expect(typeof url).toBe('string');

    // The payload must be FormData with all keys
    expect(payload).toBeInstanceOf(FormData);
    expect(payload.get('code')).toBe(code);
    expect(payload.get('first_name')).toBe(formData.first_name);
    expect(payload.get('last_name')).toBe(formData.last_name);
    expect(payload.get('password')).toBe(formData.password);
    expect(payload.get('phone_number')).toBe(formData.phone_number);
    expect(payload.get('invite_token')).toBe(invite_token);

    // Should include cookies
    expect(config).toEqual({ withCredentials: true });

    // Should return the mocked response
    expect(response.data.registered).toBe(true);

    consoleSpy.mockRestore();
  });
});

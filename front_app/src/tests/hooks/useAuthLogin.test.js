import { renderHook, act } from '@testing-library/react';
import { useAuthLogin } from '../../hooks/useAuthLogin';
import { requestAdminLoginCode, verifyAdminLoginCode } from '../../services/authAdminService';
import { requestLoginCode, verifyLoginCode } from '../../services/authUserService';
import { jwtDecode } from 'jwt-decode';

// ✅ Mock all external modules
jest.mock('../../services/authAdminService', () => ({
  requestAdminLoginCode: jest.fn(),
  verifyAdminLoginCode: jest.fn(),
}));
jest.mock('../../services/authUserService', () => ({
  requestLoginCode: jest.fn(),
  verifyLoginCode: jest.fn(),
}));
jest.mock('jwt-decode', () => ({
  jwtDecode: jest.fn(),
}));

// mock translation hook
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

describe('useAuthLogin hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    delete window.location;
    window.location = { search: '' };
    jest.useFakeTimers(); // <-- enable fake timers
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers(); // flush leftover timeouts
    });
    jest.useRealTimers();
  });

  it('should initialize with default state', () => {
    const { result } = renderHook(() => useAuthLogin());
    expect(result.current.loginState).toEqual({
      email: '',
      password: '',
      code: '',
      error: '',
      loading: false,
    });
    expect(result.current.isExpired).toBe(false);
  });

  it('should detect expired token', () => {
    const expiredToken = 'abc123';
    window.location.search = `?token=${expiredToken}`;
    jwtDecode.mockReturnValue({ exp: Date.now() / 1000 - 100 }); // expired

    const { result } = renderHook(() => useAuthLogin());
    expect(result.current.isExpired).toBe(true);
  });

  it('should decode valid token and set email', () => {
    const validToken = 'valid123';
    window.location.search = `?token=${validToken}`;
    jwtDecode.mockReturnValue({ exp: Date.now() / 1000 + 1000, email: 'user@example.com' });

    const { result } = renderHook(() => useAuthLogin());
    expect(localStorage.getItem('invite_token')).toBe(validToken);
    expect(result.current.isExpired).toBe(false);
    expect(result.current.loginState.email).toBe('user@example.com');
  });

  it('should call requestAdminLoginCode on requestCode (admin)', async () => {
    requestAdminLoginCode.mockResolvedValueOnce({});
    const { result } = renderHook(() => useAuthLogin());

    await act(async () => {
      await result.current.requestCode('admin@example.com', 'password123');
    });

    expect(requestAdminLoginCode).toHaveBeenCalledWith('admin@example.com', 'password123');
    expect(result.current.snackbar).toBe('snackbar.codeSent');

    act(() => {
      jest.advanceTimersByTime(2000); // flush snackbar timeout
    });
  });

  it('should call requestLoginCode on requestCode (user with invite token)', async () => {
    window.location.search = '?token=invite123';
    jwtDecode.mockReturnValue({ exp: Date.now() / 1000 + 500, email: 'user@example.com' });
    const { result } = renderHook(() => useAuthLogin());
    requestLoginCode.mockResolvedValueOnce({});

    await act(async () => {
      await result.current.requestCode('user@example.com', 'secret');
    });

    expect(requestLoginCode).toHaveBeenCalledWith('invite123', 'secret');

    act(() => {
      jest.advanceTimersByTime(2000);
    });
  });

  it('should verify code for admin login', async () => {
    verifyAdminLoginCode.mockResolvedValueOnce({});
    const { result } = renderHook(() => useAuthLogin());

    await act(async () => {
      result.current.updateLoginState({ email: 'admin@example.com' });
    });

    await act(async () => {
      await result.current.verifyCode('123456');
    });

    expect(verifyAdminLoginCode).toHaveBeenCalledWith('admin@example.com', '123456');

    act(() => {
      jest.advanceTimersByTime(2000);
    });
  });

  it('should verify code for user login and return decoded role', async () => {
    window.location.search = '?token=token123';
    jwtDecode.mockReturnValue({ exp: Date.now() / 1000 + 1000, email: 'user@ex.com', role: 'user' });
    const { result } = renderHook(() => useAuthLogin());
    
    // ✅ Wrap direct state update in act
    act(() => {
      result.current.updateLoginState({ email: 'user@ex.com' });
    });

    verifyLoginCode.mockResolvedValueOnce({});

    let returnedRole;
    // ✅ Wrap async function in act
    await act(async () => {
      returnedRole = await result.current.verifyCode('987654');
    });

    expect(verifyLoginCode).toHaveBeenCalledWith('user@ex.com', '987654');
    expect(returnedRole).toBe('user');

    // ✅ If your hook uses setTimeout for snackbar, advance timers
    // jest.advanceTimersByTime(2000); // only if you use fake timers
  });

});

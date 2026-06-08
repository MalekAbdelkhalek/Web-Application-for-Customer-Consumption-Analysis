import { renderHook, act } from '@testing-library/react';
import { useAuthSignup } from '../../hooks/useAuthSignup';
import {
  requestAdminSignupCode,
  verifyAdminSignup,
} from '../../services/authAdminService';
import {
  requestSignupCode,
  verifySignup,
} from '../../services/authUserService';
import { jwtDecode } from 'jwt-decode';

// ---- Mock dependencies ----
jest.mock('react-router-dom', () => ({
  useNavigate: () => jest.fn(),
}));

jest.mock('jwt-decode', () => ({
  jwtDecode: jest.fn(),
}));

jest.mock('../../services/authAdminService', () => ({
  requestAdminSignupCode: jest.fn(),
  verifyAdminSignup: jest.fn(),
}));

jest.mock('../../services/authUserService', () => ({
  requestSignupCode: jest.fn(),
  verifySignup: jest.fn(),
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key, // just return translation key
  }),
}));

// ---- Mock window location for token ----
const originalLocation = window.location;

beforeEach(() => {
  jest.clearAllMocks();
  delete window.location;
  window.location = {
    search: '',
  };
  localStorage.clear();
});

afterAll(() => {
  window.location = originalLocation;
});

describe('useAuthSignup Hook', () => {
  it('should initialize with default state', () => {
    const { result } = renderHook(() => useAuthSignup());
    expect(result.current.signupState.step).toBe(1);
    expect(result.current.signupState.formData.email).toBe('');
    expect(result.current.signupState.error).toBe('');
    expect(result.current.isExpired).toBe(false);
  });

  it('should check strong password', () => {
    const { result } = renderHook(() => useAuthSignup());

    act(() => {
      result.current.checkPasswordStrength('Strong@123');
    });

    expect(result.current.signupState.passwordStrength).toBe('strong');
  });

  it('should mark weak password', () => {
    const { result } = renderHook(() => useAuthSignup());

    act(() => {
      result.current.checkPasswordStrength('weakpass');
    });

    expect(result.current.signupState.passwordStrength).toBe('weak');
  });

  it('should handle input change', () => {
    const { result } = renderHook(() => useAuthSignup());

    const event = {
      target: { name: 'first_name', value: 'John' },
    };

    act(() => {
      result.current.handleChange(event);
    });

    expect(result.current.signupState.formData.first_name).toBe('John');
  });

  it('should request code successfully for admin signup (no token)', async () => {
    requestAdminSignupCode.mockResolvedValueOnce({});
    const { result } = renderHook(() => useAuthSignup());

    act(() => {
      result.current.checkPasswordStrength('Strong@123');
      result.current.updateSignupState({
        formData: {
          ...result.current.signupState.formData,
          email: 'admin@example.com',
          password: 'Strong@123',
          confirmPassword: 'Strong@123',
          photo: new File([], 'avatar.png'),
        },
      });
    });

    await act(async () => {
      const success = await result.current.requestCode();
      expect(success).toBe(true);
    });

    expect(requestAdminSignupCode).toHaveBeenCalledWith('admin@example.com');
    expect(result.current.signupState.step).toBe(2);
  });

  it('should request code successfully for invited user (token present)', async () => {
    window.location.search = '?token=mocktoken';
    jwtDecode.mockReturnValue({ exp: Date.now() / 1000 + 1000, email: 'user@example.com', role: 'Store Manager' });

    requestSignupCode.mockResolvedValueOnce({});
    const { result } = renderHook(() => useAuthSignup());

    act(() => {
      result.current.checkPasswordStrength('Strong@123');
      result.current.updateSignupState({
        formData: {
          ...result.current.signupState.formData,
          password: 'Strong@123',
          confirmPassword: 'Strong@123',
        },
      });
    });

    await act(async () => {
      const success = await result.current.requestCode();
      expect(success).toBe(true);
    });

    expect(requestSignupCode).toHaveBeenCalledWith('mocktoken');
    expect(result.current.signupState.step).toBe(2);
  });

  it('should handle invalid token expiration', () => {
    window.location.search = '?token=invalid';
    jwtDecode.mockImplementation(() => {
      throw new Error('Invalid token');
    });

    const { result } = renderHook(() => useAuthSignup());
    expect(result.current.isExpired).toBe(true);
  });

  it('should handle verifySignupCode for admin signup', async () => {
    verifyAdminSignup.mockResolvedValueOnce({});
    const navigateMock = jest.fn();
    const { result } = renderHook(() => useAuthSignup());
    result.current.signupState.formData.email = 'admin@example.com';

    await act(async () => {
      const success = await result.current.verifySignupCode();
      expect(success).toBe(true);
    });

    expect(verifyAdminSignup).toHaveBeenCalled();
  });

  it('should handle verifySignupCode for invited user', async () => {
    window.location.search = '?token=mocktoken';
    jwtDecode.mockReturnValue({ exp: Date.now() / 1000 + 1000, email: 'user@example.com', role: 'Store Manager' });
    verifySignup.mockResolvedValueOnce({});

    const { result } = renderHook(() => useAuthSignup());
    result.current.signupState.formData.password = 'Strong@123';

    await act(async () => {
      const success = await result.current.verifySignupCode();
      expect(success).toBe(true);
    });

    expect(verifySignup).toHaveBeenCalled();
  });

  it('should handle invalid code on verifySignupCode', async () => {
    verifyAdminSignup.mockRejectedValueOnce({
      response: { data: { error: 'Invalid code.' } },
    });

    const { result } = renderHook(() => useAuthSignup());

    await act(async () => {
      const success = await result.current.verifySignupCode();
      expect(success).toBe(false);
    });

    expect(result.current.signupState.error).toBe('errors.invalidCode');
  });

  it('should handle code input correctly', () => {
    const { result } = renderHook(() => useAuthSignup());

    const event = { target: { value: '5' } };
    act(() => {
      result.current.handleCodeChange(event, 0);
    });

    expect(result.current.signupState.code[0]).toBe('5');
  });

  it('should toggle password visibility', () => {
    const { result } = renderHook(() => useAuthSignup());

    act(() => {
      result.current.togglePasswordVisibility();
    });
    expect(result.current.signupState.showPassword).toBe(true);

    act(() => {
      result.current.toggleConfirmPasswordVisibility();
    });
    expect(result.current.signupState.showConfirmPassword).toBe(true);
  });
});

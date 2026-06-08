import { renderHook, act } from '@testing-library/react';
import { useAuthPassword } from '../../hooks/useAuthPassword';
import {
  sendForgotCode,
  verifyForgotCode,
  changeForgotPassword,
  changePassword,
} from '../../services/passwordService';

// Mock password service functions
jest.mock('../../services/passwordService', () => ({
  sendForgotCode: jest.fn(),
  verifyForgotCode: jest.fn(),
  changeForgotPassword: jest.fn(),
  changePassword: jest.fn(),
}));

// Mock i18n translation
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

describe('useAuthPassword Hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize with default state', () => {
    const { result } = renderHook(() => useAuthPassword());
    expect(result.current.passwordState.error).toBe('');
    expect(result.current.passwordState.loading).toBe(false);
    expect(result.current.snackbar).toBe('');
  });

  it('should validate strong password', () => {
    const { result } = renderHook(() => useAuthPassword());

    act(() => {
      result.current.checkNewPasswordStrength('Strong@123');
    });

    expect(result.current.passwordState.passwordStrength).toBe('strong');
    // Access internal passwordRequirements through state logic
    // since it's not returned by hook, we check validity indirectly
    // by confirming it doesn't trigger the weak password path
  });

  it('should mark weak password', () => {
    const { result } = renderHook(() => useAuthPassword());

    act(() => {
      result.current.checkNewPasswordStrength('weakpass');
    });

    expect(result.current.passwordState.passwordStrength).toBe('weak');
  });

  it('should send forgot password code successfully', async () => {
    sendForgotCode.mockResolvedValueOnce({});

    const { result } = renderHook(() => useAuthPassword());

    await act(async () => {
      const success = await result.current.sendForgotPasswordCode('user@example.com');
      expect(success).toBe(true);
    });

    expect(sendForgotCode).toHaveBeenCalledWith('user@example.com');
    expect(result.current.passwordState.forgotEmail).toBe('user@example.com');
  });

  it('should handle send forgot password code failure', async () => {
    sendForgotCode.mockRejectedValueOnce({
      response: { data: { error: 'User with this email does not exist' } },
    });

    const { result } = renderHook(() => useAuthPassword());
    

    await act(async () => {
      const success = await result.current.sendForgotPasswordCode('no@user.com');
      expect(success).toBe(false);
    });

    expect(result.current.passwordState.error).toBe('errors.userDoesntExist');
  });

  it('should verify forgot password code successfully', async () => {
    verifyForgotCode.mockResolvedValueOnce({});
    const { result } = renderHook(() => useAuthPassword());

    // Simulate email being set first
    act(() => {
      result.current.updatePasswordState({ forgotEmail: 'user@example.com' });
    });

    await act(async () => {
      const success = await result.current.verifyForgotPasswordCode('123456');
      expect(success).toBe(true);
    });

    expect(verifyForgotCode).toHaveBeenCalledWith('user@example.com', '123456');
    expect(result.current.passwordState.forgotCode).toBe('123456');
  });

  it('should handle invalid verification code', async () => {
    verifyForgotCode.mockRejectedValueOnce({
      response: { data: { error: 'Invalid code.' } },
    });

    const { result } = renderHook(() => useAuthPassword());

    act(() => {
      result.current.updatePasswordState({ forgotEmail: 'user@example.com' });
    });

    await act(async () => {
      const success = await result.current.verifyForgotPasswordCode('999999');
      expect(success).toBe(false);
    });

    expect(result.current.passwordState.error).toBe('errors.invalidCode');
  });

  it('should reset password successfully', async () => {
    changeForgotPassword.mockResolvedValueOnce({});
    const { result } = renderHook(() => useAuthPassword());

    // Simulate preconditions
    act(() => {
      result.current.updatePasswordState({ forgotEmail: 'user@example.com' });
      result.current.checkNewPasswordStrength('Strong@123');
    });

    await act(async () => {
      const success = await result.current.resetPassword('Strong@123', 'Strong@123');
      expect(success).toBe(true);
    });

    expect(changeForgotPassword).toHaveBeenCalledWith('user@example.com', 'Strong@123');
  });

  it('should fail reset when passwords do not match', async () => {
    const { result } = renderHook(() => useAuthPassword());

    await act(async () => {
      const success = await result.current.resetPassword('abc', 'def');
      expect(success).toBe(false);
    });

    expect(result.current.passwordState.error).toBe('errors.passwordsDontMatch');
  });

  it('should handle change password successfully', async () => {
    changePassword.mockResolvedValueOnce({});
    const { result } = renderHook(() => useAuthPassword());

    await act(async () => {
      const success = await result.current.handleChangePassword('oldPass', 'newPass', 'newPass');
      expect(success).toBe(true);
    });

    expect(changePassword).toHaveBeenCalledWith('oldPass', 'newPass');
  });

  it('should handle change password failure', async () => {
    changePassword.mockRejectedValueOnce({
      response: { data: { error: 'current password incorrect' } },
    });

    const { result } = renderHook(() => useAuthPassword());

    await act(async () => {
      const success = await result.current.handleChangePassword('wrong', 'new', 'new');
      expect(success).toBe(false);
    });

    expect(result.current.passwordState.error).toBe('errors.passwordIncorrect');
  });
});

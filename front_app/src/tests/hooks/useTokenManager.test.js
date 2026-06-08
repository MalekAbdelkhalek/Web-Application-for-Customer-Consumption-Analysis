import { renderHook, act } from '@testing-library/react';
import useTokenManager from '../../hooks/useTokenManager';
import * as tokenService from '../../services/tokensService';
import useExpired from '../../hooks/useExpired';
import { useNavigate, useLocation } from 'react-router-dom';

// ✅ Mock dependencies
jest.mock('../../services/tokensService');
jest.mock('../../hooks/useExpired');
jest.mock('react-router-dom', () => ({
  useNavigate: jest.fn(),
  useLocation: jest.fn(),
}));

describe('useTokenManager Hook', () => {
  let navigateMock;
  let resetExpiredMock;

  beforeEach(() => {
    jest.clearAllMocks();
    navigateMock = jest.fn();
    resetExpiredMock = jest.fn();

    useNavigate.mockReturnValue(navigateMock);
    useLocation.mockReturnValue({ pathname: '/user/home' });
    useExpired.mockReturnValue({ resetExpired: resetExpiredMock });
  });

  it('should initialize with sessionExpired = false', () => {
    const { result } = renderHook(() => useTokenManager());
    expect(result.current.sessionExpired).toBe(false);
  });

  it('should call refreshAccessToken successfully', async () => {
    tokenService.refreshAccessToken.mockResolvedValueOnce({});

    const { result } = renderHook(() => useTokenManager());

    await act(async () => {
      await result.current.refresh();
    });

    expect(tokenService.refreshAccessToken).toHaveBeenCalledTimes(1);
    expect(result.current.sessionExpired).toBe(false);
  });

  it('should set sessionExpired = true when token expired', async () => {
    tokenService.refreshAccessToken.mockRejectedValueOnce({
      response: { data: { error: 'Signature has expired' } },
    });

    const { result } = renderHook(() => useTokenManager());

    await act(async () => {
      await result.current.refresh();
    });

    expect(result.current.sessionExpired).toBe(true);
  });

  it('should logout user and navigate to /login/?token=...', async () => {
    tokenService.logoutUser.mockResolvedValueOnce({});
    localStorage.setItem('invite_token', 'abc123');

    const { result } = renderHook(() => useTokenManager());

    await act(async () => {
      await result.current.logout();
    });

    expect(tokenService.logoutUser).toHaveBeenCalled();
    expect(localStorage.getItem('invite_token')).toBeNull();
    expect(resetExpiredMock).toHaveBeenCalled();
    expect(navigateMock).toHaveBeenCalledWith('/login/?token=abc123');
  });

  it('should logout admin user and navigate to /login', async () => {
    useLocation.mockReturnValueOnce({ pathname: '/admin/dashboard' });
    tokenService.logoutUser.mockResolvedValueOnce({});

    const { result } = renderHook(() => useTokenManager());

    await act(async () => {
      await result.current.logout();
    });

    expect(tokenService.logoutUser).toHaveBeenCalled();
    expect(navigateMock).toHaveBeenCalledWith('/login');
    expect(resetExpiredMock).toHaveBeenCalled();
  });

  it('should handle logout errors gracefully', async () => {
    const consoleErrorMock = jest.spyOn(console, 'error').mockImplementation(() => {});
    tokenService.logoutUser.mockRejectedValueOnce(new Error('Logout error'));

    const { result } = renderHook(() => useTokenManager());

    await act(async () => {
      await result.current.logout();
    });

    expect(consoleErrorMock).toHaveBeenCalledWith('Logout error');
    consoleErrorMock.mockRestore();
  });
});

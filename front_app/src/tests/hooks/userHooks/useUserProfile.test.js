import { renderHook, act } from '@testing-library/react';
import { useUserProfile } from '../../../hooks/userHooks/useUserProfile';
import * as userService from '../../../services/userService';
import useExpired from '../../../hooks/useExpired';
import { useTranslation } from 'react-i18next';

// ✅ Mock dependencies
jest.mock('../../../services/userService');
jest.mock('../../../hooks/useExpired');
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key, // simple mock translator
  }),
}));

describe('useUserProfile Hook', () => {
  let handleSessionErrorMock;

  beforeEach(() => {
    jest.clearAllMocks();
    handleSessionErrorMock = jest.fn();
    useExpired.mockReturnValue({ handleSessionError: handleSessionErrorMock });
  });

  it('should load user data on mount', async () => {
    const mockUserData = {
      first_name: 'John',
      last_name: 'Doe',
      phone_number: '123456789',
      email: 'john@example.com',
      role: 'Admin',
    };
    userService.fetchUserInfo.mockResolvedValueOnce({ data: mockUserData });

    const { result } = renderHook(() => useUserProfile());

    // Wait for the effect
    await act(async () => {});

    expect(userService.fetchUserInfo).toHaveBeenCalledTimes(1);
    expect(result.current.formData).toEqual(mockUserData);
    expect(result.current.tempData).toEqual(mockUserData);
  });

  it('should handle error when loading user data', async () => {
    const error = { response: { data: { detail: 'Session expired' } } };
    userService.fetchUserInfo.mockRejectedValueOnce(error);

    renderHook(() => useUserProfile());
    await act(async () => {});

    expect(handleSessionErrorMock).toHaveBeenCalledWith(error);
  });

  it('should update user profile successfully', async () => {
    userService.fetchUserInfo.mockResolvedValueOnce({ data: {} });
    userService.updateUserInfo.mockResolvedValueOnce({});

    const { result } = renderHook(() => useUserProfile());
    await act(async () => {}); // Wait for mount

    await act(async () => {
      await result.current.updateProfile();
    });

    expect(userService.updateUserInfo).toHaveBeenCalled();
    expect(result.current.snackbar).toBe('snackbar.profileUpdated');
  });

  it('should handle error when updating profile', async () => {
    userService.fetchUserInfo.mockResolvedValueOnce({ data: {} });
    const error = new Error('Update failed');
    userService.updateUserInfo.mockRejectedValueOnce(error);

    const { result } = renderHook(() => useUserProfile());
    await act(async () => {}); // mount

    await act(async () => {
      await result.current.updateProfile();
    });

    expect(handleSessionErrorMock).toHaveBeenCalledWith(error);
  });

  it('should delete user profile successfully', async () => {
    userService.fetchUserInfo.mockResolvedValueOnce({ data: {} });
    userService.deleteUser.mockResolvedValueOnce({});

    const { result } = renderHook(() => useUserProfile());
    await act(async () => {}); // mount

    await act(async () => {
      await result.current.deleteProfile();
    });

    expect(userService.deleteUser).toHaveBeenCalled();
    expect(result.current.snackbar).toBe('snackbar.profileDeleted');
  });

  it('should handle error when deleting profile', async () => {
    userService.fetchUserInfo.mockResolvedValueOnce({ data: {} });
    const error = new Error('Delete failed');
    userService.deleteUser.mockRejectedValueOnce(error);

    const { result } = renderHook(() => useUserProfile());
    await act(async () => {}); // mount

    await act(async () => {
      await result.current.deleteProfile();
    });

    expect(handleSessionErrorMock).toHaveBeenCalledWith(error);
  });
});

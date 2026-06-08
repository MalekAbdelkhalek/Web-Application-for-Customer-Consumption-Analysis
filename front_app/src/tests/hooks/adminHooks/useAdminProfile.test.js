// src/tests/hooks/adminHooks/useAdminProfile.test.js
import { renderHook, act, waitFor } from '@testing-library/react';
import { useAdminProfile } from '../../../hooks/adminHooks/useAdminProfile';

jest.mock('../../../services/adminService', () => ({
  fetchAdminInfo: jest.fn(),
  fetchAdminPhoto: jest.fn(),
  updateAdminInfo: jest.fn(),
}));

jest.mock('../../../hooks/useExpired', () => jest.fn(() => ({
  handleSessionError: jest.fn(),
})));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

import { fetchAdminInfo, fetchAdminPhoto, updateAdminInfo } from '../../../services/adminService';
import useExpired from '../../../hooks/useExpired';

describe('useAdminProfile Hook', () => {
  let handleSessionErrorMock;

  beforeEach(() => {
    jest.clearAllMocks();
    handleSessionErrorMock = jest.fn();
    useExpired.mockReturnValue({ handleSessionError: handleSessionErrorMock });
    jest.useFakeTimers(); // for snackbar setTimeout
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('loads admin data successfully', async () => {
    const mockData = {
      first_name: 'John',
      last_name: 'Doe',
      phone_number: '123456',
      email: 'john@example.com',
      profession: 'Admin',
      photo: 'photo.jpg',
    };
    const mockPhotoUrl = 'http://photo.url/photo.jpg';

    fetchAdminInfo.mockResolvedValueOnce({ data: mockData });
    fetchAdminPhoto.mockResolvedValueOnce(mockPhotoUrl);

    const { result } = renderHook(() => useAdminProfile());

    await waitFor(() => expect(result.current.formData.email).toBe('john@example.com'));
    expect(result.current.tempData.first_name).toBe('John');
    expect(result.current.photoUrl).toBe(mockPhotoUrl);
  });

  it('handles fetch admin info error', async () => {
    const error = { response: { data: { detail: 'Session expired' } } };
    fetchAdminInfo.mockRejectedValueOnce(error);

    renderHook(() => useAdminProfile());

    await waitFor(() => expect(handleSessionErrorMock).toHaveBeenCalledWith(error));
  });

  it('updates admin profile successfully', async () => {
    const mockData = {
      first_name: 'John',
      last_name: 'Doe',
      phone_number: '123456',
      email: 'john@example.com',
      profession: 'Admin',
      photo: 'photo.jpg',
    };

    fetchAdminInfo.mockResolvedValueOnce({ data: mockData });
    updateAdminInfo.mockResolvedValueOnce({});

    const { result } = renderHook(() => useAdminProfile());

    // Wait for initial data load
    await waitFor(() => expect(result.current.formData.email).toBe('john@example.com'));

    // Update profile
    act(() => {
      result.current.setTempData({
        ...result.current.tempData,
        first_name: 'Jane',
      });
    });

    await act(async () => {
      await result.current.updateProfile();
    });

    expect(updateAdminInfo).toHaveBeenCalledWith({
      ...mockData,
      first_name: 'Jane',
    });

    expect(result.current.formData.first_name).toBe('Jane');
    expect(result.current.snackbar).toBe('snackbar.profileUpdated');

    // Fast-forward timers to clear snackbar
    act(() => {
      jest.runAllTimers();
    });
    expect(result.current.snackbar).toBe('');
  });

  it('handles update profile error', async () => {
    const error = { response: { data: { detail: 'Update failed' } } };
    updateAdminInfo.mockRejectedValueOnce(error);

    const { result } = renderHook(() => useAdminProfile());

    act(() => {
      result.current.setTempData({
        ...result.current.tempData,
        first_name: 'Jane',
      });
    });

    await act(async () => {
      await result.current.updateProfile();
    });

    expect(handleSessionErrorMock).toHaveBeenCalledWith(error);
  });
});

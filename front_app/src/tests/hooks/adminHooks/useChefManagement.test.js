// src/tests/hooks/adminHooks/useChefManagement.test.js
import { renderHook, act, waitFor } from '@testing-library/react';
import { useChefManagement } from '../../../hooks/adminHooks/useChefManagement';

jest.mock('../../../services/adminService', () => ({
  getAllUsers: jest.fn(),
  editUsers: jest.fn(),
  deleteUser: jest.fn(),
}));

jest.mock('../../../hooks/useExpired', () => jest.fn(() => ({
  handleSessionError: jest.fn(),
})));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

import { getAllUsers, editUsers, deleteUser } from '../../../services/adminService';
import useExpired from '../../../hooks/useExpired';

describe('useChefManagement Hook', () => {
  let handleSessionErrorMock;

  beforeEach(() => {
    jest.clearAllMocks();
    handleSessionErrorMock = jest.fn();
    useExpired.mockReturnValue({ handleSessionError: handleSessionErrorMock });
  });

  it('fetches users successfully', async () => {
    const mockUsers = [{ email: 'chef@example.com', role: 'chef' }];
    getAllUsers.mockResolvedValueOnce({ data: mockUsers });

    const { result } = renderHook(() => useChefManagement());

    await waitFor(() => expect(result.current.users.length).toBe(1));
    expect(result.current.users).toEqual(mockUsers);
    expect(getAllUsers).toHaveBeenCalledTimes(1);
  });

  it('handles fetch user failure gracefully', async () => {
    const error = { response: { data: { detail: 'Session expired' } } };
    getAllUsers.mockRejectedValueOnce(error);

    renderHook(() => useChefManagement());

    await waitFor(() => expect(handleSessionErrorMock).toHaveBeenCalledWith(error));
  });

  it('filters users correctly', async () => {
    const mockUsers = [
      { email: 'a@example.com', role: 'chef' },
      { email: 'b@example.com', role: 'manager' },
    ];
    getAllUsers.mockResolvedValueOnce({ data: mockUsers });

    const { result } = renderHook(() => useChefManagement());

    await waitFor(() => expect(result.current.users.length).toBe(2));

    act(() => {
      result.current.setSearch('manager');
    });

    expect(result.current.filteredUsers.length).toBe(1);
    expect(result.current.filteredUsers[0].role).toBe('manager');
  });

  it('deletes a user successfully', async () => {
    const mockUsers = [{ email: 'a@b.com' }];
    getAllUsers.mockResolvedValue({ data: mockUsers });
    deleteUser.mockResolvedValue({});

    const { result } = renderHook(() => useChefManagement());

    await waitFor(() => expect(result.current.users.length).toBe(1));

    act(() => {
      result.current.setConfirmDelete(0);
    });

    await act(async () => {
      await result.current.confirmDeleteUser();
    });

    expect(deleteUser).toHaveBeenCalledWith('a@b.com');
    expect(result.current.snackbar).toBe('snackbar.userDeleted');
  });

  it('edits a user successfully', async () => {
    const mockUsers = [{ email: 'a@b.com' }];
    getAllUsers.mockResolvedValue({ data: mockUsers });
    editUsers.mockResolvedValue({});

    const { result } = renderHook(() => useChefManagement());

    await waitFor(() => expect(result.current.users.length).toBe(1));

    act(() => {
      result.current.setEditUser({
        email: 'a@b.com',
        first_name: 'A',
        last_name: 'B',
        phone_number: '123',
        role: 'chef',
      });
    });

    await act(async () => {
      await result.current.handleSaveEdit();
    });

    expect(editUsers).toHaveBeenCalledWith('a@b.com', {
      first_name: 'A',
      last_name: 'B',
      phone_number: '123',
      role: 'chef',
    });
    expect(result.current.snackbar).toBe('snackbar.userUpdated');
  });
});

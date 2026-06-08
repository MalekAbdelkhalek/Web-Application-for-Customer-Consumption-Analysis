import { renderHook, act, waitFor } from '@testing-library/react';
import { useUserManagement } from '../../../hooks/chefHooks/useUserManagement';

jest.mock('../../../services/chefService', () => ({
  chefAllUsers: jest.fn(),
  editUsers: jest.fn(),
  deleteUser: jest.fn(),
}));

jest.mock('../../../services/inviteService', () => ({
  inviteUser: jest.fn(),
}));

jest.mock('../../../hooks/useExpired', () => jest.fn(() => ({
  handleSessionError: jest.fn(),
})));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

import { chefAllUsers, editUsers, deleteUser } from '../../../services/chefService';
import { inviteUser } from '../../../services/inviteService';
import useExpired from '../../../hooks/useExpired';

describe('useUserManagement Hook', () => {
  let handleSessionErrorMock;

  beforeEach(() => {
    jest.clearAllMocks();
    handleSessionErrorMock = jest.fn();
    useExpired.mockReturnValue({ handleSessionError: handleSessionErrorMock });
  });

  it('fetches users successfully', async () => {
    const mockUsers = [{ email: 'john@example.com', role: 'chef' }];
    chefAllUsers.mockResolvedValueOnce({ data: mockUsers });

    const { result } = renderHook(() => useUserManagement(true));

    await waitFor(() => expect(result.current.users.length).toBe(1));
    expect(result.current.users).toEqual(mockUsers);
    expect(chefAllUsers).toHaveBeenCalledTimes(1);
  });

  it('handles fetch user failure gracefully', async () => {
    const error = { response: { data: { detail: 'Session expired' } } };
    chefAllUsers.mockRejectedValueOnce(error);

    renderHook(() => useUserManagement(true));

    await waitFor(() => expect(handleSessionErrorMock).toHaveBeenCalledWith(error));
  });

  it('sends user invite successfully', async () => {
    inviteUser.mockResolvedValueOnce({});
    const { result } = renderHook(() => useUserManagement());

    const user = {
      role: 'chef',
      location_name: 'Tunis',
      email: 'test@example.com',
      store_name: 'StoreX'
    };

    await act(async () => {
      await result.current.sendUserInvite(user);
    });

    expect(inviteUser).toHaveBeenCalledWith(user);
    expect(result.current.snackbar).toBe('snackbar.invitationSent');
  });

  it('handles invite user error properly', async () => {
    const error = { response: { data: { detail: 'Session expired' } } };
    inviteUser.mockRejectedValueOnce(error);
    const { result } = renderHook(() => useUserManagement());

    const user = { role: 'chef', email: 'x@y.com' };

    await act(async () => {
      await result.current.sendUserInvite(user);
    });

    expect(handleSessionErrorMock).toHaveBeenCalledWith(error);
    expect(result.current.error).toBe('errors.somethingWentWrong');
  });

  it('deletes a user successfully', async () => {
  deleteUser.mockResolvedValue({});

  const { result } = renderHook(() => useUserManagement(false)); // disable fetch

  act(() => {
    result.current._setUsersForTest([{ email: 'a@b.com' }]); // set users via setter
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
    chefAllUsers.mockResolvedValue({ data: mockUsers });
    editUsers.mockResolvedValue({});

    const { result } = renderHook(() => useUserManagement());

    await waitFor(() => expect(result.current.users.length).toBe(1));

    await act(async () => {
      result.current.setEditUser({
        email: 'a@b.com',
        first_name: 'A',
        last_name: 'B',
        phone_number: '123',
        role: 'chef'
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

// src/tests/hooks/adminHooks/useAdminStores.test.js
import { renderHook, act, waitFor } from '@testing-library/react';
import useAdminStores from '../../../hooks/adminHooks/useAdminStores';

jest.mock('../../../services/storeService', () => ({
  fetchStores: jest.fn(),
  createStore: jest.fn(),
  updateStore: jest.fn(),
  removeStore: jest.fn(),
}));

jest.mock('../../../services/inviteService', () => ({
  inviteChef: jest.fn(),
}));

jest.mock('../../../hooks/useExpired', () => jest.fn(() => ({
  handleSessionError: jest.fn(),
})));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

import { fetchStores, createStore, updateStore, removeStore } from '../../../services/storeService';
import { inviteChef } from '../../../services/inviteService';
import useExpired from '../../../hooks/useExpired';

describe('useAdminStores Hook', () => {
  let handleSessionErrorMock;

  beforeEach(() => {
    jest.clearAllMocks();
    handleSessionErrorMock = jest.fn();
    useExpired.mockReturnValue({ handleSessionError: handleSessionErrorMock });
  });

  it('loads stores successfully', async () => {
    const mockStores = [
      { id: 1, store_name: 'Store A', location_name: 'Tunis', head: 'John', head_email: 'john@example.com' }
    ];
    fetchStores.mockResolvedValueOnce({ data: mockStores });

    const { result } = renderHook(() => useAdminStores());

    await waitFor(() => expect(result.current.stores.length).toBe(1));
    expect(result.current.stores[0]).toEqual({
      id: 1,
      name: 'Store A',
      location: 'Tunis',
      head: 'John',
      head_email: 'john@example.com'
    });
  });

  it('handles load store failure', async () => {
    const error = { response: { data: { detail: 'Session expired' } } };
    fetchStores.mockRejectedValueOnce(error);

    renderHook(() => useAdminStores());

    await waitFor(() => expect(handleSessionErrorMock).toHaveBeenCalledWith(error));
  });

  it('adds a store successfully', async () => {
    createStore.mockResolvedValueOnce({});
    fetchStores.mockResolvedValueOnce({ data: [] });

    const { result } = renderHook(() => useAdminStores());

    await act(async () => {
      const res = await result.current.addStore({
        name: 'Store A',
        location: 'Tunis',
        head: 'John',
        head_email: 'john@example.com'
      });
      expect(res).toBe(true);
    });

    expect(createStore).toHaveBeenCalledWith({
      store_name: 'Store A',
      location_name: 'Tunis',
      head: 'John',
      head_email: 'john@example.com'
    });
    expect(result.current.snackbar).toBe('snackbar.storeAdded');
  });

  it('handles add store failure with existing store error', async () => {
    const error = { response: { data: { message: 'This store is already added' } } };
    createStore.mockRejectedValueOnce(error);

    const { result } = renderHook(() => useAdminStores());

    await act(async () => {
      const res = await result.current.addStore({
        name: 'Store A',
        location: 'Tunis',
        head: 'John',
        head_email: 'john@example.com'
      });
      expect(res).toBe(false);
    });

    expect(result.current.error).toBe('errors.storeAlreadyExists');
  });

  it('edits a store successfully', async () => {
    updateStore.mockResolvedValueOnce({});
    fetchStores.mockResolvedValueOnce({ data: [] });

    const { result } = renderHook(() => useAdminStores());

    await act(async () => {
      const res = await result.current.editStore(1, {
        name: 'Store A',
        location: 'Tunis',
        head: 'John',
        head_email: 'john@example.com'
      });
      expect(res).toBe(true);
    });

    expect(updateStore).toHaveBeenCalledWith(1, {
      store_name: 'Store A',
      location_name: 'Tunis',
      head: 'John',
      head_email: 'john@example.com'
    });
    expect(result.current.snackbar).toBe('snackbar.storeUpdated');
  });

  it('deletes a store successfully', async () => {
    removeStore.mockResolvedValueOnce({});
    fetchStores.mockResolvedValueOnce({ data: [] });

    const { result } = renderHook(() => useAdminStores());

    await act(async () => {
      await result.current.deleteStore(1);
    });

    expect(removeStore).toHaveBeenCalledWith(1);
    expect(result.current.snackbar).toBe('snackbar.storeDeleted');
  });

  it('sends invite successfully', async () => {
    inviteChef.mockResolvedValueOnce({});
    const { result } = renderHook(() => useAdminStores());

    await act(async () => {
      await result.current.sendInvite({
        name: 'Store A',
        location: 'Tunis',
        head_email: 'john@example.com'
      });
    });

    expect(inviteChef).toHaveBeenCalledWith({
      store_name: 'Store A',
      location_name: 'Tunis',
      email: 'john@example.com'
    });
    expect(result.current.snackbar).toBe('snackbar.invitationSent');
  });
});

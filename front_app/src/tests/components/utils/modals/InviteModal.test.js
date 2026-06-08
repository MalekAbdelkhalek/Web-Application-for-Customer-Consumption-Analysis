// src/tests/components/utils/modals/InviteModal.test.js
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import InviteModal from '../../../../components/utils/modals/InviteModal';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import useAdminStores from '../../../../hooks/adminHooks/useAdminStores';
import { useUserManagement } from '../../../../hooks/chefHooks/useUserManagement';

// Mock translations
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

// Mock hooks
jest.mock('react-router-dom', () => ({
  useLocation: jest.fn(),
}));
jest.mock('../../../../hooks/adminHooks/useAdminStores');
jest.mock('../../../../hooks/chefHooks/useUserManagement');

describe('InviteModal Component', () => {
  const mockSendInvite = jest.fn();
  const mockSendUserInvite = jest.fn();
  const mockOnCancel = jest.fn();
  const mockOnSuccess = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers(); // <-- control async timers
    useAdminStores.mockReturnValue({ sendInvite: mockSendInvite });
    useUserManagement.mockReturnValue({ sendUserInvite: mockSendUserInvite });
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers(); // flush leftover timeouts
    });
    jest.useRealTimers();
  });

  const inviteData = {
    first_name: 'John',
    last_name: 'Doe',
    email: 'john@example.com',
    role: 'Manager',
    head: 'Jane',
    head_email: 'jane@example.com',
    location_name: 'Store 1',
    store_name: 'Main Store',
  };

  test('renders modal with correct texts for non-admin path', () => {
    useLocation.mockReturnValue({ pathname: '/chef' });

    render(
      <InviteModal
        inviteData={inviteData}
        onCancel={mockOnCancel}
        onSuccess={mockOnSuccess}
      />
    );

    expect(screen.getByText('users.confirmInvitation')).toBeInTheDocument();
    expect(screen.getByText(/John Doe/)).toBeInTheDocument();
    expect(screen.getByText(/john@example.com/)).toBeInTheDocument();
    expect(screen.getByText('buttons.confirm')).toBeInTheDocument();
    expect(screen.getByText('buttons.cancel')).toBeInTheDocument();
  });

  test('renders modal with correct texts for admin path', () => {
    useLocation.mockReturnValue({ pathname: '/admin' });

    render(
      <InviteModal
        inviteData={inviteData}
        onCancel={mockOnCancel}
        onSuccess={mockOnSuccess}
      />
    );

    expect(screen.getByText(/Jane/)).toBeInTheDocument();
    expect(screen.getByText(/jane@example.com/)).toBeInTheDocument();
  });

  test('clicking confirm calls sendUserInvite on non-admin path', async () => {
    useLocation.mockReturnValue({ pathname: '/chef' });
    mockSendUserInvite.mockResolvedValue();

    render(
      <InviteModal
        inviteData={inviteData}
        onCancel={mockOnCancel}
        onSuccess={mockOnSuccess}
      />
    );

    const confirmBtn = screen.getByText('buttons.confirm');

    await act(async () => {
      fireEvent.click(confirmBtn);
      await Promise.resolve(); // wait for async inside component
    });

    expect(mockSendUserInvite).toHaveBeenCalledWith({
      email: 'john@example.com',
      role: 'Manager',
      location_name: 'Store 1',
      store_name: 'Main Store',
    });
    expect(mockOnSuccess).toHaveBeenCalled();
    expect(mockOnCancel).toHaveBeenCalled();

    // advance fake timers to flush snackbar setTimeout
    act(() => {
      jest.advanceTimersByTime(2000);
    });
  });

  test('clicking confirm calls sendInvite on admin path', async () => {
    useLocation.mockReturnValue({ pathname: '/admin' });
    mockSendInvite.mockResolvedValue();

    render(
      <InviteModal
        inviteData={inviteData}
        onCancel={mockOnCancel}
        onSuccess={mockOnSuccess}
      />
    );

    const confirmBtn = screen.getByText('buttons.confirm');

    await act(async () => {
      fireEvent.click(confirmBtn);
      await Promise.resolve();
    });

    expect(mockSendInvite).toHaveBeenCalledWith(inviteData);
    expect(mockOnSuccess).toHaveBeenCalled();
    expect(mockOnCancel).toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(2000);
    });
  });

  test('clicking cancel calls onCancel', () => {
    useLocation.mockReturnValue({ pathname: '/chef' });

    render(
      <InviteModal
        inviteData={inviteData}
        onCancel={mockOnCancel}
        onSuccess={mockOnSuccess}
      />
    );

    const cancelBtn = screen.getByText('buttons.cancel');
    fireEvent.click(cancelBtn);

    expect(mockOnCancel).toHaveBeenCalled();
  });
});

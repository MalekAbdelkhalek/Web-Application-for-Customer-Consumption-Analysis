import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import SessionExpired from '../../../../components/utils/expired/SessionExpired';
import InviteExpired from '../../../../components/utils/expired/InviteExpired';
import { useNavigate, useLocation } from 'react-router-dom';

// Mock i18next
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

// Mock react-router-dom navigation
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useLocation: jest.fn(),
}));

describe('SessionExpired Component', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  test('renders session expired texts', () => {
    require('react-router-dom').useLocation.mockReturnValue({ pathname: '/user' });
    render(<SessionExpired />);
    expect(screen.getByText('expired.sessionExpired')).toBeInTheDocument();
    expect(screen.getByText('expired.yourSessionHasExpired')).toBeInTheDocument();
    expect(screen.getByText('expired.goToLogin')).toBeInTheDocument();
  });

  test('navigates to /login for admin path and clears invite_token', () => {
    localStorage.setItem('invite_token', '12345');
    require('react-router-dom').useLocation.mockReturnValue({ pathname: '/admin/dashboard' });

    render(<SessionExpired />);
    fireEvent.click(screen.getByText('expired.goToLogin'));

    expect(mockNavigate).toHaveBeenCalledWith('/login');
    expect(localStorage.getItem('invite_token')).toBeNull();
  });

  test('navigates to /login/?token=TOKEN for non-admin path and clears invite_token', () => {
    localStorage.setItem('invite_token', 'abc123');
    require('react-router-dom').useLocation.mockReturnValue({ pathname: '/user/profile' });

    render(<SessionExpired />);
    fireEvent.click(screen.getByText('expired.goToLogin'));

    expect(mockNavigate).toHaveBeenCalledWith('/login/?token=abc123');
    expect(localStorage.getItem('invite_token')).toBeNull();
  });
});

describe('InviteExpired Component', () => {
  test('renders invite expired texts', () => {
    render(<InviteExpired />);
    expect(screen.getByText('expired.invitationExpired')).toBeInTheDocument();
    expect(screen.getByText('expired.TheInvitationHasExpired')).toBeInTheDocument();
  });
});

// src/tests/components/utils/modals/LogoutModal.test.js
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import LogoutModal from '../../../../components/utils/modals/LogoutModal';
import { useTranslation } from 'react-i18next';

// Mock translations
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

describe('LogoutModal Component', () => {
  const mockOnConfirm = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders the correct confirmation message', () => {
    render(<LogoutModal onConfirm={mockOnConfirm} onCancel={mockOnCancel} />);
    expect(screen.getByText('signOut.signOutConfirm')).toBeInTheDocument();
  });

  test('calls onConfirm when Yes button is clicked', () => {
    render(<LogoutModal onConfirm={mockOnConfirm} onCancel={mockOnCancel} />);
    const yesBtn = screen.getByText('buttons.signOutYes');
    fireEvent.click(yesBtn);
    expect(mockOnConfirm).toHaveBeenCalled();
  });

  test('calls onCancel when Cancel button is clicked', () => {
    render(<LogoutModal onConfirm={mockOnConfirm} onCancel={mockOnCancel} />);
    const cancelBtn = screen.getByText('buttons.cancel');
    fireEvent.click(cancelBtn);
    expect(mockOnCancel).toHaveBeenCalled();
  });
});

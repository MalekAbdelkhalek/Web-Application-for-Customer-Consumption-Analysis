// src/tests/components/utils/modals/DeleteConfirmationModal.test.js
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import DeleteConfirmationModal from '../../../../components/utils/modals/DeleteConfirmationModal';
import { useTranslation } from 'react-i18next';

// Mock translations
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

describe('DeleteConfirmationModal Component', () => {
  const mockSetConfirmDelete = jest.fn();
  const mockConfirmDeleteUser = jest.fn();

  const users = [
    { email: 'user1@example.com' },
    { email: 'user2@example.com' },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders correct confirmation message', () => {
    render(
      <DeleteConfirmationModal
        users={users}
        confirmDelete={1}
        setConfirmDelete={mockSetConfirmDelete}
        confirmDeleteUser={mockConfirmDeleteUser}
      />
    );

    expect(screen.getByText(/users.deleteUser/)).toBeInTheDocument();
    expect(screen.getByText('user2@example.com')).toBeInTheDocument();
  });

  test('calls confirmDeleteUser when Confirm button is clicked', () => {
    render(
      <DeleteConfirmationModal
        users={users}
        confirmDelete={0}
        setConfirmDelete={mockSetConfirmDelete}
        confirmDeleteUser={mockConfirmDeleteUser}
      />
    );

    const confirmBtn = screen.getByText('buttons.confirm');
    fireEvent.click(confirmBtn);

    expect(mockConfirmDeleteUser).toHaveBeenCalled();
  });

  test('calls setConfirmDelete(null) when Cancel button is clicked', () => {
    render(
      <DeleteConfirmationModal
        users={users}
        confirmDelete={0}
        setConfirmDelete={mockSetConfirmDelete}
        confirmDeleteUser={mockConfirmDeleteUser}
      />
    );

    const cancelBtn = screen.getByText('buttons.cancel');
    fireEvent.click(cancelBtn);

    expect(mockSetConfirmDelete).toHaveBeenCalledWith(null);
  });
});

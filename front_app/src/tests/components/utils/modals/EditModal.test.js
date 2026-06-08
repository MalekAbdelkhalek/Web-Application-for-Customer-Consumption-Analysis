// src/tests/components/utils/modals/EditModal.test.js
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import EditModal from '../../../../components/utils/modals/EditModal';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

// Mock translations
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

// Mock useLocation
jest.mock('react-router-dom', () => ({
  useLocation: jest.fn(),
}));

describe('EditModal Component', () => {
  const mockSetEditUser = jest.fn();
  const mockHandleSaveEdit = jest.fn();

  const editUser = {
    first_name: 'John',
    last_name: 'Doe',
    email: 'john@example.com',
    phone_number: '1234567890',
    role: 'Data Consultant',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderModal = (pathname) => {
    useLocation.mockReturnValue({ pathname });
    render(
      <EditModal
        editUser={editUser}
        setEditUser={mockSetEditUser}
        handleSaveEdit={mockHandleSaveEdit}
      />
    );
  };

  test('renders modal inputs with initial values', () => {
    renderModal('/admin');

    expect(screen.getByPlaceholderText('users.firstNameLabel').value).toBe('John');
    expect(screen.getByPlaceholderText('users.lastNameLabel').value).toBe('Doe');
    expect(screen.getByPlaceholderText('users.emailLabel').value).toBe('john@example.com');
    expect(screen.getByPlaceholderText('users.phoneLabel').value).toBe('1234567890');
    expect(screen.getByDisplayValue('Data Consultant')).toBeInTheDocument();
  });

  test('updates input values when typing', () => {
    renderModal('/admin');

    const firstNameInput = screen.getByPlaceholderText('users.firstNameLabel');
    fireEvent.change(firstNameInput, { target: { value: 'Jane' } });
    expect(mockSetEditUser).toHaveBeenCalledWith({ ...editUser, first_name: 'Jane' });

    const lastNameInput = screen.getByPlaceholderText('users.lastNameLabel');
    fireEvent.change(lastNameInput, { target: { value: 'Smith' } });
    expect(mockSetEditUser).toHaveBeenCalledWith({ ...editUser, last_name: 'Smith' });

    const phoneInput = screen.getByPlaceholderText('users.phoneLabel');
    fireEvent.change(phoneInput, { target: { value: '9876543210' } });
    expect(mockSetEditUser).toHaveBeenCalledWith({ ...editUser, phone_number: '9876543210' });
  });

  test('calls handleSaveEdit when clicking Save button', () => {
    renderModal('/admin');

    const saveBtn = screen.getByText('buttons.save');
    fireEvent.click(saveBtn);

    expect(mockHandleSaveEdit).toHaveBeenCalled();
  });

  test('calls setEditUser(null) when clicking Cancel button', () => {
    renderModal('/admin');

    const cancelBtn = screen.getByText('buttons.cancel');
    fireEvent.click(cancelBtn);

    expect(mockSetEditUser).toHaveBeenCalledWith(null);
  });

  test('filters roles correctly for non-admin path', () => {
    renderModal('/chef');

    const select = screen.getByRole('combobox');
    const options = Array.from(select.options).map(o => o.value);

    expect(options).not.toContain('Store Manager');
    expect(options).toContain('Data Consultant');
    expect(options).toContain('Technical Manager');
    expect(options).toContain('Marketing Manager');
  });

  test('includes all roles for admin path', () => {
    renderModal('/admin');

    const select = screen.getByRole('combobox');
    const options = Array.from(select.options).map(o => o.value);

    expect(options).toEqual(
      expect.arrayContaining([
        'Store Manager',
        'Data Consultant',
        'Technical Manager',
        'Marketing Manager',
      ])
    );
  });
});

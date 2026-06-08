import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import StoreCard from '../../../../components/admin/adminStores/StoreCard';
import '@testing-library/jest-dom';

// Mock i18n
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

describe('StoreCard Component', () => {
  const mockStore = {
    name: 'Tech Store',
    location: 'Tunis',
    head: 'John Doe',
    head_email: 'john@store.com',
  };

  const mockOnEdit = jest.fn();
  const mockOnDelete = jest.fn();
  const mockOnInvite = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders store information correctly', () => {
    render(
      <StoreCard
        store={mockStore}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onInvite={mockOnInvite}
      />
    );

    expect(screen.getByText('Tech Store')).toBeInTheDocument();
    expect(screen.getByText('Tunis')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('john@store.com')).toBeInTheDocument();
  });

  test('renders translation text for invitation button', () => {
    render(
      <StoreCard
        store={mockStore}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onInvite={mockOnInvite}
      />
    );

    expect(screen.getByText('buttons.sendInvitation')).toBeInTheDocument();
  });

  test('calls onInvite when invitation text is clicked', () => {
    render(
      <StoreCard
        store={mockStore}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onInvite={mockOnInvite}
      />
    );

    fireEvent.click(screen.getByText('buttons.sendInvitation'));
    expect(mockOnInvite).toHaveBeenCalledTimes(1);
  });

  test('calls onEdit when edit icon is clicked', () => {
    render(
      <StoreCard
        store={mockStore}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onInvite={mockOnInvite}
      />
    );

    const icons = screen.getAllByClassName
      ? screen.getAllByClassName('icon') // fallback
      : document.querySelectorAll('.icon'); // select manually if not supported
    const editIcon = icons[0];
    fireEvent.click(editIcon);
    expect(mockOnEdit).toHaveBeenCalledTimes(1);
  });

  test('calls onDelete when delete icon is clicked', () => {
    render(
      <StoreCard
        store={mockStore}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onInvite={mockOnInvite}
      />
    );

    const icons = document.querySelectorAll('.icon');
    const deleteIcon = icons[1];
    fireEvent.click(deleteIcon);
    expect(mockOnDelete).toHaveBeenCalledTimes(1);
  });
});

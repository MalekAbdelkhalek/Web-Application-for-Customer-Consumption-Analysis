import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Snackbar from '../../../../components/utils/bars/Snackbar';
import Search from '../../../../components/utils/bars/Search';

// Mock translation for i18next
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

describe('Snackbar Component', () => {
  test('renders message when provided', () => {
    render(<Snackbar message="Operation successful" />);
    expect(screen.getByText('Operation successful')).toBeInTheDocument();
  });

  test('renders nothing when message is empty', () => {
    const { container } = render(<Snackbar message="" />);
    expect(container.firstChild).toBeNull();
  });
});

describe('Search Component', () => {
  test('renders search input with placeholder', () => {
    const mockSetSearch = jest.fn();
    render(<Search search="" setSearch={mockSetSearch} />);
    
    const input = screen.getByPlaceholderText('search.searchPlaceholder');
    expect(input).toBeInTheDocument();
  });

  test('renders the search icon', () => {
    const mockSetSearch = jest.fn();
    render(<Search search="" setSearch={mockSetSearch} />);
    
    const icon = document.querySelector('.search-icon');
    expect(icon).toBeInTheDocument();
  });

  test('calls setSearch when typing', () => {
    const mockSetSearch = jest.fn();
    render(<Search search="" setSearch={mockSetSearch} />);
    
    const input = screen.getByPlaceholderText('search.searchPlaceholder');
    fireEvent.change(input, { target: { value: 'camera' } });
    
    expect(mockSetSearch).toHaveBeenCalledWith('camera');
  });
});

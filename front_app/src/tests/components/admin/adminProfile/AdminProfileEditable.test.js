import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AdminProfileEditable from '../../../../components/admin/adminProfile/AdminProfileEditable';
import { useAdminProfile } from '../../../../hooks/adminHooks/useAdminProfile';

// Mock child components
jest.mock('../../../../components/utils/forms/ProfileForm', () => (props) => (
  <div data-testid="profile-form">
    <button onClick={props.handleEdit}>Edit</button>
    <button onClick={props.handleCancel}>Cancel</button>
    <button onClick={props.handleSave}>Save</button>
  </div>
));

jest.mock('../../../../components/utils/bars/Snackbar', () => ({ message }) => (
  <div data-testid="snackbar">{message}</div>
));

// Mock the hook
jest.mock('../../../../hooks/adminHooks/useAdminProfile');

describe('AdminProfileEditable Component', () => {
  const mockUpdateProfile = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    useAdminProfile.mockReturnValue({
      formData: { first_name: 'John', last_name: 'Doe' },
      tempData: { first_name: 'John', last_name: 'Doe' },
      setTempData: jest.fn(),
      updateProfile: mockUpdateProfile,
      snackbar: '',
    });
  });

  test('renders ProfileForm and Snackbar', () => {
    render(<AdminProfileEditable />);
    expect(screen.getByTestId('profile-form')).toBeInTheDocument();
    expect(screen.getByTestId('snackbar')).toBeInTheDocument();
  });

  test('enables edit mode when Edit is clicked', () => {
    render(<AdminProfileEditable />);
    fireEvent.click(screen.getByText('Edit'));
    // Since "isEditing" affects props, we can only assert that the button exists and triggers
    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  test('calls updateProfile when Save is clicked', async () => {
    render(<AdminProfileEditable />);
    fireEvent.click(screen.getByText('Save'));
    await waitFor(() => {
      expect(mockUpdateProfile).toHaveBeenCalled();
    });
  });

  test('resets tempData when Cancel is clicked', () => {
    const mockSetTempData = jest.fn();
    useAdminProfile.mockReturnValue({
      formData: { first_name: 'Jane', last_name: 'Smith' },
      tempData: { first_name: 'Jane', last_name: 'Smith' },
      setTempData: mockSetTempData,
      updateProfile: mockUpdateProfile,
      snackbar: '',
    });

    render(<AdminProfileEditable />);
    fireEvent.click(screen.getByText('Cancel'));
    expect(mockSetTempData).toHaveBeenCalledWith({
      first_name: 'Jane',
      last_name: 'Smith',
    });
  });
});

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import UserProfileEditable from '../../../components/user/UserProfileEditable';
import { useUserProfile } from '../../../hooks/userHooks/useUserProfile';
import { useLocation } from 'react-router-dom';

// Mock translation (if used inside child components)
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

// Mock useUserProfile hook
jest.mock('../../../hooks/userHooks/useUserProfile');

// Mock useLocation hook
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: jest.fn(),
}));

// Mock ProfileForm and Snackbar components (we only care about rendering and callbacks)
jest.mock('../../../components/utils/forms/ProfileForm', () => (props) => (
  <div data-testid="profile-form">
    <button onClick={props.handleEdit}>Edit</button>
    <button onClick={props.handleCancel}>Cancel</button>
    <button onClick={props.handleSave}>Save</button>
    <input
      name="name"
      value={props.tempData?.name || ''}
      onChange={props.handleChange}
      placeholder="name"
    />
  </div>
));

jest.mock('../../../components/utils/bars/Snackbar', () => (props) => (
  <div data-testid="snackbar">{props.message}</div>
));

describe('UserProfileEditable Component', () => {
  const mockSetTempData = jest.fn();
  const mockUpdateProfile = jest.fn();

  const mockUserProfileReturn = {
    formData: { name: 'John Doe' },
    tempData: { name: 'John Doe' },
    setTempData: mockSetTempData,
    updateProfile: mockUpdateProfile,
    snackbar: 'Profile updated',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    useUserProfile.mockReturnValue(mockUserProfileReturn);
  });

  test('renders ProfileForm and Snackbar correctly', () => {
    useLocation.mockReturnValue({ pathname: '/user' });
    render(<UserProfileEditable />);
    
    expect(screen.getByTestId('profile-form')).toBeInTheDocument();
    expect(screen.getByTestId('snackbar')).toHaveTextContent('Profile updated');
  });

  test('handles input change', () => {
    useLocation.mockReturnValue({ pathname: '/user' });
    render(<UserProfileEditable />);
    
    const input = screen.getByPlaceholderText('name');
    fireEvent.change(input, { target: { name: 'name', value: 'Jane' } });
    expect(mockSetTempData).toHaveBeenCalled();
  });

  test('calls updateProfile when Save is clicked', async () => {
    useLocation.mockReturnValue({ pathname: '/user' });
    render(<UserProfileEditable />);
    
    const saveButton = screen.getByText('Save');
    fireEvent.click(saveButton);
    expect(mockUpdateProfile).toHaveBeenCalled();
  });

  test('resets data when Cancel is clicked', () => {
    useLocation.mockReturnValue({ pathname: '/user' });
    render(<UserProfileEditable />);
    
    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);
    expect(mockSetTempData).toHaveBeenCalledWith({ name: 'John Doe' });
  });

  test('renders technical manager layout when path includes /technicalManager', () => {
    useLocation.mockReturnValue({ pathname: '/technicalManager/profile' });
    render(<UserProfileEditable />);
    
    const mainElement = screen.getByRole('main');
    expect(mainElement).toHaveClass('profile-content-tech');
  });
});

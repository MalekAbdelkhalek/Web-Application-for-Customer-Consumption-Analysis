import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SignupPage from '../../pages/signupPage';
import { useAuthSignup } from '../../hooks/useAuthSignup';
import useExpired from '../../hooks/useExpired';

// Shared mock i18n instance
let mockI18n;

// Mock dependencies
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(),
  useLocation: jest.fn(),
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => {
      const translations = {
        'signUpPage.signUp': 'Sign Up',
        'signUpPage.adminSignup': 'Admin Sign Up',
        'signUpPage.CodeSenTo': 'Code sent to',
        'signUpPage.DidntReceiveCode': 'Didn’t receive code?',
        'signUpPage.ResendCodeButton': 'Resend Code',
        'signUpPage.VerifyCreateAccount': 'Verify and Create Account',
        'signUpPage.emailPlaceholder': 'Email',
        'signUpPage.passwordPlaceholder': 'Password',
        'signUpPage.confirmPassword': 'Confirm Password',
        'signUpPage.firstName': 'First Name',
        'signUpPage.lastName': 'Last Name',
        'signUpPage.phoneNumber': 'Phone Number',
        'signUpPage.profession': 'Profession',
        'signUpPage.SendVerificationCode': 'Send Verification Code',
        'signUpPage.iploadImage': 'Upload Image',
        'signUpPage.noImageSelected': 'No Image Selected',
        'signUpPage.AlreadyHaveAnAccount': 'Already have an account?',
        'signUpPage.Login': 'Login',
      };
      return translations[key] || key;
    },
    i18n: mockI18n,
  }),
}));

jest.mock('../../hooks/useAuthSignup', () => ({
  useAuthSignup: jest.fn(),
}));

jest.mock('../../hooks/useExpired', () => {
  const mockExpired = {
    isExpired: false,
    setExpired: jest.fn((expired) => {
      mockExpired.isExpired = expired;
    }),
    resetExpired: jest.fn(() => {
      mockExpired.isExpired = false;
    }),
    handleSessionError: jest.fn((error) => {
      if (error.response?.data?.detail === 'Session expired') {
        mockExpired.isExpired = true;
      }
    }),
  };
  return () => mockExpired;
});

// Mock image imports
jest.mock('../../assets/images/PDG de Magasin.png', () => 'pdg-magasin.png');
jest.mock('../../assets/images/magasin.jpg', () => 'magasin.jpg');
jest.mock('../../assets/images/Logo.png', () => 'logo.png');

describe('SignupPage', () => {
  let mockNavigate;
  let mockLocation;
  let startTime;

  // Default mock values
  const mockAuthSignup = {
    signupState: {
      formData: { email: '', password: '', confirmPassword: '', first_name: '', last_name: '', phone_number: '', profession: '', photo: null },
      code: '',
      error: '',
      loading: false,
      step: 1,
      showPassword: false,
      showConfirmPassword: false,
      passwordStrength: '',
    },
    snackbar: '',
    isExpired: false,
    handleChange: jest.fn(),
    checkPasswordStrength: jest.fn(),
    requestCode: jest.fn(),
    verifySignupCode: jest.fn(),
    handleCodeChange: jest.fn(),
    handleCodeKeyDown: jest.fn(),
    togglePasswordVisibility: jest.fn(),
    toggleConfirmPasswordVisibility: jest.fn(),
    updateSignupState: jest.fn(),
  };

  beforeEach(() => {
    mockI18n = { changeLanguage: jest.fn(), language: 'en' };
    mockNavigate = jest.fn();
    mockLocation = { search: '' };
    useNavigate.mockReturnValue(mockNavigate);
    useLocation.mockReturnValue(mockLocation);
    useAuthSignup.mockReturnValue(mockAuthSignup);
    jest.clearAllMocks();
    startTime = performance.now();
  });

  // afterEach(() => {
  //   const duration = performance.now() - startTime;
  //   console.log(`✅ Test "${expect.getState().currentTestName}" completed in ${duration.toFixed(2)}ms`);
  // });

  describe('Rendering Tests', () => {
    it('renders signup form by default', async () => {
      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <SignupPage />
        </MemoryRouter>
      ));

      await waitFor(() => {
        expect(screen.getByText(/Admin Sign Up/i)).toBeInTheDocument();
        expect(screen.getByAltText('Logo')).toBeInTheDocument();
        expect(screen.getByText('Français')).toBeInTheDocument();
        expect(screen.getByAltText('PDG de Magasin').src).toContain('pdg-magasin.png');
      });
    });

    it('displays sign up title and magasin image when token is present', async () => {
      mockLocation.search = '?token=abc123';
      useLocation.mockReturnValue(mockLocation);

      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <SignupPage />
        </MemoryRouter>
      ));

      await waitFor(() => {
        expect(screen.getByText(/Sign Up/i)).toBeInTheDocument();
        expect(screen.getByAltText('Magasin').src).toContain('magasin.jpg');
      });
    });

    it('renders InviteExpired component when isExpired is true', async () => {
      useAuthSignup.mockReturnValue({ ...mockAuthSignup, isExpired: true });

      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <SignupPage />
        </MemoryRouter>
      ));

      await waitFor(() => {
        expect(screen.queryByText(/Sign Up/i)).not.toBeInTheDocument();
        expect(screen.queryByText(/Admin Sign Up/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('Interaction Tests', () => {
    it('handles language change', async () => {
      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <SignupPage />
        </MemoryRouter>
      ));

      const langButton = await screen.findByRole('button', { name: /Français/i });
      await act(async () => {
        fireEvent.click(langButton);
      });

      await waitFor(() => {
        expect(mockI18n.changeLanguage).toHaveBeenCalledWith('fr');
      });
    });

    it('handles email, password, and confirm password input changes', async () => {
      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <SignupPage />
        </MemoryRouter>
      ));

      const emailInput = await screen.findByPlaceholderText('Email');
      const passwordInput = await screen.findByPlaceholderText('Password');
      const confirmPasswordInput = await screen.findByPlaceholderText('Confirm Password');

      await act(async () => {
        fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
        fireEvent.change(passwordInput, { target: { value: 'password123' } });
        fireEvent.change(confirmPasswordInput, { target: { value: 'password123' } });
      });

      await waitFor(() => {
        expect(mockAuthSignup.handleChange).toHaveBeenCalled();
        expect(mockAuthSignup.checkPasswordStrength).toHaveBeenCalledWith('password123');
      });
    });

    it('handles request code submission', async () => {
      mockAuthSignup.requestCode.mockResolvedValue(true);

      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <SignupPage />
        </MemoryRouter>
      ));

      const submitButton = await screen.findByRole('button', { name: /Send Verification Code/i });
      await act(async () => {
        fireEvent.click(submitButton);
      });

      await waitFor(() => {
        expect(mockAuthSignup.requestCode).toHaveBeenCalled();
      });
    });

    it('handles verification code input and submission', async () => {
      mockAuthSignup.requestCode.mockResolvedValue(true);
      useAuthSignup.mockReturnValue({
        ...mockAuthSignup,
        signupState: { ...mockAuthSignup.signupState, step: 2, formData: { email: 'test@example.com' } },
      });

      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <SignupPage />
        </MemoryRouter>
      ));

      await waitFor(() => {
        expect(screen.getByText(/Code sent to/i)).toBeInTheDocument();
        expect(container.querySelector('#signup-code-input-0')).toBeInTheDocument();
      });

      const codeInput = container.querySelector('#signup-code-input-0');
      await act(async () => {
        fireEvent.change(codeInput, { target: { value: '1' } }, { bubbles: true });
        fireEvent.input(codeInput, { target: { value: '1' } }); // Simulate input event
      });

      await waitFor(() => {
        expect(mockAuthSignup.updateSignupState).toHaveBeenCalledWith({ code: expect.any(String) });
      });

      mockAuthSignup.verifySignupCode.mockResolvedValue(true);
      const verifyButton = await screen.findByRole('button', { name: /Verify and Create Account/i });
      await act(async () => {
        fireEvent.click(verifyButton);
      });

      await waitFor(() => {
        expect(mockAuthSignup.verifySignupCode).toHaveBeenCalled();
      });
    });

    it('handles resend code action', async () => {
      mockAuthSignup.requestCode.mockResolvedValue(true);
      useAuthSignup.mockReturnValue({
        ...mockAuthSignup,
        signupState: { ...mockAuthSignup.signupState, step: 2, formData: { email: 'test@example.com' } },
      });

      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <SignupPage />
        </MemoryRouter>
      ));

      const resendLink = await screen.findByText(/Resend Code/i);
      await act(async () => {
        fireEvent.click(resendLink);
      });

      await waitFor(() => {
        expect(mockAuthSignup.requestCode).toHaveBeenCalled();
      });
    });
  });

  describe('State and Effect Tests', () => {
    it('displays error message when present', async () => {
      useAuthSignup.mockReturnValue({
        ...mockAuthSignup,
        signupState: { ...mockAuthSignup.signupState, error: 'Invalid input' },
      });

      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <SignupPage />
        </MemoryRouter>
      ));

      await waitFor(() => {
        expect(screen.getByText('Invalid input')).toBeInTheDocument();
      });
    });

    it('displays loading overlay when loading', async () => {
      useAuthSignup.mockReturnValue({
        ...mockAuthSignup,
        signupState: { ...mockAuthSignup.signupState, loading: true },
      });

      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <SignupPage />
        </MemoryRouter>
      ));

      await waitFor(() => {
        expect(container.querySelector('.loading-overlay')).toBeInTheDocument();
      });
    });

    it('toggles password visibility', async () => {
      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <SignupPage />
        </MemoryRouter>
      ));

      const toggleEye = container.querySelector('.eye-icon');
      await act(async () => {
        fireEvent.click(toggleEye);
      });
      expect(mockAuthSignup.togglePasswordVisibility).toHaveBeenCalled();
    });
  }); 
});
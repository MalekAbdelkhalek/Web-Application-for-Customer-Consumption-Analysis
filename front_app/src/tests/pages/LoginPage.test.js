import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LoginPage from '../../pages/loginPage';
import { useAuthLogin } from '../../hooks/useAuthLogin';
import { useAuthPassword } from '../../hooks/useAuthPassword';
import useExpired from '../../hooks/useExpired';

// Shared mock i18n instance
let mockI18n;
let startTime;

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
        'loginPage.Login': 'Login',
        'loginPage.AdminLogin': 'Admin Login',
        'loginPage.ForgotPassword': 'Forgot Password',
        'loginPage.ForgotYourPassword': 'Forgot your password?',
        'loginPage.GoBackToLogin': 'Go Back to Login',
        'loginPage.CodeSenTo': 'Code sent to',
        'loginPage.DidntReceiveCode': 'Didn’t receive code?',
        'loginPage.ResendCodeButton': 'Resend Code',
        'loginPage.VerifyCode': 'Verify Code',
        'loginPage.VerifyCodeLogin': 'Verify Code',
        'loginPage.emailPlaceholder': 'Email',
        'loginPage.passwordPlaceholder': 'Password',
        'loginPage.sendCodebutton': 'Send Code',
        'loginPage.DontHaveAnAccount': 'Don’t have an account?',
        'loginPage.CreateYourAdminAccount': 'Create your admin account',
        'loginPage.newPassword': 'New Password',
        'loginPage.confirmPassword': 'Confirm Password',
        'loginPage.changePassword': 'Change Password',
      };
      return translations[key] || key;
    },
    i18n: mockI18n,
  }),
}));

jest.mock('../../hooks/useAuthLogin', () => ({
  useAuthLogin: jest.fn(),
}));

jest.mock('../../hooks/useAuthPassword', () => ({
  useAuthPassword: jest.fn(),
}));

// Mock useExpired to simulate Zustand store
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
jest.mock('../../assets/images/PDG Login.png', () => 'pdg-login.png');
jest.mock('../../assets/images/magasin logo.jpg', () => 'magasin-logo.jpg');
jest.mock('../../assets/images/Logo.png', () => 'logo.png');

describe('LoginPage', () => {
  let mockNavigate;
  let mockLocation;

  // Default mock values
  const mockAuthLogin = {
    loginState: { email: '', password: '', code: '', error: '', loading: false },
    snackbar: '',
    isExpired: false,
    updateLoginState: jest.fn(),
    requestCode: jest.fn(),
    verifyCode: jest.fn(),
    resetLoginState: jest.fn(),
  };

  const mockAuthPassword = {
    passwordState: {
      forgotEmail: '',
      forgotCode: '',
      newPassword: '',
      confirmPassword: '',
      error: '',
      loading: false,
      passwordStrength: '',
    },
    snackbar: '',
    updatePasswordState: jest.fn(),
    checkNewPasswordStrength: jest.fn(),
    sendForgotPasswordCode: jest.fn(),
    verifyForgotPasswordCode: jest.fn(),
    resetPassword: jest.fn(),
    resetPasswordState: jest.fn(),
  };

  beforeEach(() => {
    mockI18n = { changeLanguage: jest.fn(), language: 'en' };
    mockNavigate = jest.fn();
    mockLocation = { search: '' };
    useNavigate.mockReturnValue(mockNavigate);
    useLocation.mockReturnValue(mockLocation);
    useAuthLogin.mockReturnValue(mockAuthLogin);
    useAuthPassword.mockReturnValue(mockAuthPassword); 
    jest.clearAllMocks();
    startTime = performance.now();
  });

  // afterEach(() => {
  //   const duration = performance.now() - startTime;
  //   console.log(`✅ Test "${expect.getState().currentTestName}" completed in ${duration.toFixed(2)}ms`);
  // });

  describe('Rendering Tests', () => {
    it('renders login form by default', async () => {
      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <LoginPage />
        </MemoryRouter>
      ));

      await waitFor(() => {
        expect(screen.getByText(/Admin Login/i)).toBeInTheDocument();
        expect(screen.getByAltText('Logo')).toBeInTheDocument();
        expect(screen.getByText('Français')).toBeInTheDocument();
      });
    });

    it('displays admin login title when no token is present', async () => {
      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <LoginPage />
        </MemoryRouter>
      ));

      await waitFor(() => {
        expect(screen.getByText(/Admin Login/i)).toBeInTheDocument();
        expect(screen.getByAltText('Header').src).toContain('pdg-login.png');
      });
    });

    it('displays login title and magasin logo when token is present', async () => {
      mockLocation.search = '?token=abc123';
      useLocation.mockReturnValue(mockLocation);

      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <LoginPage />
        </MemoryRouter>
      ));

      await waitFor(() => {
        expect(screen.getByText(/Login/i)).toBeInTheDocument();
        expect(screen.getByAltText('Header').src).toContain('magasin-logo.jpg');
      });
    });

    it('renders InviteExpired component when isExpired is true', async () => {
      useAuthLogin.mockReturnValue({ ...mockAuthLogin, isExpired: true });

      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <LoginPage />
        </MemoryRouter>
      ));

      await waitFor(() => {
        expect(screen.queryByText(/Login/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('Interaction Tests', () => {
    it('handles language change', async () => {
      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <LoginPage />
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

    it('handles email and password input changes', async () => {
      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <LoginPage />
        </MemoryRouter>
      ));

      const emailInput = await screen.findByPlaceholderText('Email');
      const passwordInput = await screen.findByPlaceholderText('Password');

      await act(async () => {
        fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
        fireEvent.change(passwordInput, { target: { value: 'password123' } });
      });

      await waitFor(() => {
        expect(mockAuthLogin.updateLoginState).toHaveBeenCalledWith({ email: 'test@example.com' });
        expect(mockAuthLogin.updateLoginState).toHaveBeenCalledWith({ password: 'password123' });
      });
    });

    it('handles request code submission', async () => {
      mockAuthLogin.requestCode.mockResolvedValue(true);

      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <LoginPage />
        </MemoryRouter>
      ));

      const submitButton = await screen.findByRole('button', { name: /Send Code/i });
      await act(async () => {
        fireEvent.click(submitButton);
      });

      await waitFor(() => {
        expect(mockAuthLogin.requestCode).toHaveBeenCalled();
      });
    });

    it('handles forgot password flow', async () => {
      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <LoginPage />
        </MemoryRouter>
      ));

      const forgotPasswordLink = await screen.findByText(/Forgot your password\?/i);
      await act(async () => {
        fireEvent.click(forgotPasswordLink);
      });

      await waitFor(() => {
        expect(screen.getByText(/Go Back to Login/i)).toBeInTheDocument();
      });

      const emailInput = await screen.findByPlaceholderText('Email');
      await act(async () => {
        fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      });

      expect(mockAuthPassword.updatePasswordState).toHaveBeenCalledWith({ forgotEmail: 'test@example.com' });

      mockAuthPassword.sendForgotPasswordCode.mockResolvedValue(true);
      const sendCodeButton = await screen.findByRole('button', { name: /Send Code/i });
      await act(async () => {
        fireEvent.click(sendCodeButton);
      });

      await waitFor(() => {
        expect(mockAuthPassword.sendForgotPasswordCode).toHaveBeenCalled();
      });
    });

    it('handles verification code input and submission', async () => {
      mockAuthLogin.requestCode.mockResolvedValue(true);

      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <LoginPage />
        </MemoryRouter>
      ));

      const submitButton = await screen.findByRole('button', { name: /Send Code/i });
      await act(async () => {
        fireEvent.click(submitButton);
      });

      await waitFor(() => {
        expect(screen.getByText(/Code sent to/i)).toBeInTheDocument();
        expect(container.querySelector('#login-code-input-0')).toBeInTheDocument();
      });

      const codeInput = container.querySelector('#login-code-input-0');
      await act(async () => {
        fireEvent.change(codeInput, { target: { value: '1' } });
      });

      expect(mockAuthLogin.updateLoginState).toHaveBeenCalled();

      mockAuthLogin.verifyCode.mockResolvedValue('admin');
      const verifyButton = await screen.findByRole('button', { name: /Verify Code/i });
      await act(async () => {
        fireEvent.click(verifyButton);
      });

      await waitFor(() => {
        expect(mockAuthLogin.verifyCode).toHaveBeenCalled();
        expect(mockNavigate).toHaveBeenCalledWith('/admin/home');
      });
    });

    it('handles password reset flow', async () => {
      mockAuthPassword.sendForgotPasswordCode.mockResolvedValue(true);
      mockAuthPassword.verifyForgotPasswordCode.mockResolvedValue(true);

      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <LoginPage />
        </MemoryRouter>
      ));

      await act(async () => {
        fireEvent.click(screen.getByText(/Forgot your password\?/i));
      });

      const sendCodeButton = await screen.findByRole('button', { name: /Send Code/i });
      await act(async () => {
        fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'test@example.com' } });
        fireEvent.click(sendCodeButton);
      });

      await waitFor(() => {
        expect(screen.getByText(/Code sent to/i)).toBeInTheDocument();
      });

      const verifyButton = await screen.findByRole('button', { name: /Verify Code/i });
      await act(async () => {
        fireEvent.click(verifyButton);
      });

      await waitFor(() => {
        expect(screen.getByPlaceholderText('New Password')).toBeInTheDocument();
      });

      const newPasswordInput = screen.getByPlaceholderText('New Password');
      await act(async () => {
        fireEvent.change(newPasswordInput, { target: { value: 'newPassword123' } });
      });

      expect(mockAuthPassword.updatePasswordState).toHaveBeenCalledWith({ newPassword: 'newPassword123' });
      expect(mockAuthPassword.checkNewPasswordStrength).toHaveBeenCalledWith('newPassword123');
    });
  });

  describe('State and Effect Tests', () => {
    it('displays error message when present', async () => {
      useAuthLogin.mockReturnValue({
        ...mockAuthLogin,
        loginState: { ...mockAuthLogin.loginState, error: 'Invalid credentials' },
      });

      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <LoginPage />
        </MemoryRouter>
      ));

      await waitFor(() => {
        expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
      });
    });

    it('displays loading overlay when loading', async () => {
      useAuthLogin.mockReturnValue({
        ...mockAuthLogin,
        loginState: { ...mockAuthLogin.loginState, loading: true },
      });

      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <LoginPage />
        </MemoryRouter>
      ));

      await waitFor(() => {
        expect(container.querySelector('.loading-overlay')).toBeInTheDocument();
      });
    });

    it('calls resetExpired on mount', async () => {
      const { container } = await act(async () => render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <LoginPage />
        </MemoryRouter>
      ));

      expect(useExpired().resetExpired).toHaveBeenCalled();
    });
  });
});
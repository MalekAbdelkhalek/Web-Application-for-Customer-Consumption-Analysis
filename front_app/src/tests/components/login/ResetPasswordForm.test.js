import { render, screen, fireEvent } from "@testing-library/react";
import ResetPasswordForm from "../../../components/login/ResetPasswordForm";

// Mock i18n
jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

describe("ResetPasswordForm Component", () => {
  const defaultProps = {
    newPassword: "",
    confirmPassword: "",
    showNewPassword: false,
    showConfirmPassword: false,
    passwordStrength: null,
    onNewPasswordChange: jest.fn(),
    onConfirmPasswordChange: jest.fn(),
    onToggleNewPassword: jest.fn(),
    onToggleConfirmPassword: jest.fn(),
    onSubmit: jest.fn(),
    onBack: jest.fn(),
  };

  it("renders all input fields, toggles, button, and back link", () => {
    render(<ResetPasswordForm {...defaultProps} />);

    expect(screen.getByPlaceholderText("loginPage.newPassword")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("loginPage.confirmPassword")).toBeInTheDocument();
    expect(screen.getByText("← loginPage.GoBackToLogin")).toBeInTheDocument();
    expect(screen.getByText("loginPage.changePassword")).toBeInTheDocument();
  });

  it("calls callbacks on input change, toggle click, back and submit", () => {
    render(<ResetPasswordForm {...defaultProps} />);

    const newPasswordInput = screen.getByPlaceholderText("loginPage.newPassword");
    fireEvent.change(newPasswordInput, { target: { value: "NewPass123" } });
    expect(defaultProps.onNewPasswordChange).toHaveBeenCalled();

    const confirmPasswordInput = screen.getByPlaceholderText("loginPage.confirmPassword");
    fireEvent.change(confirmPasswordInput, { target: { value: "NewPass123" } });
    expect(defaultProps.onConfirmPasswordChange).toHaveBeenCalled();

    const toggleNew = newPasswordInput.parentNode.querySelector(".toggle-eye");
    fireEvent.click(toggleNew);
    expect(defaultProps.onToggleNewPassword).toHaveBeenCalled();

    const toggleConfirm = confirmPasswordInput.parentNode.querySelector(".toggle-eye");
    fireEvent.click(toggleConfirm);
    expect(defaultProps.onToggleConfirmPassword).toHaveBeenCalled();

    fireEvent.click(screen.getByText("← loginPage.GoBackToLogin"));
    expect(defaultProps.onBack).toHaveBeenCalled();

    fireEvent.click(screen.getByText("loginPage.changePassword"));
    expect(defaultProps.onSubmit).toHaveBeenCalled();
 });


  it("renders password strength if provided", () => {
    render(<ResetPasswordForm {...defaultProps} passwordStrength="strong" />);
    expect(screen.getByText("loginPage.passwordIs password.strong")).toBeInTheDocument();

    render(<ResetPasswordForm {...defaultProps} passwordStrength="medium" />);
    expect(screen.getByText("loginPage.passwordIs password.medium")).toBeInTheDocument();
  });
});

import { render, screen, fireEvent } from "@testing-library/react";
import LoginForm from "../../../components/login/LoginForm";
import ForgotPasswordForm from "../../../components/login/ForgotPasswordForm";

// Mock i18n
jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

describe("LoginForm Component", () => {
  const defaultProps = {
    email: "",
    password: "",
    showPassword: false,
    onEmailChange: jest.fn(),
    onPasswordChange: jest.fn(),
    onTogglePassword: jest.fn(),
    onSubmit: jest.fn(),
    onForgotPassword: jest.fn(),
    navigate: jest.fn(),
  };

  it("renders all input fields and buttons", () => {
    render(<LoginForm {...defaultProps} />);
    expect(screen.getByPlaceholderText("loginPage.emailPlaceholder")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("loginPage.passwordPlaceholder")).toBeInTheDocument();
    expect(screen.getByText("loginPage.sendCodebutton")).toBeInTheDocument();
    expect(screen.getByText("loginPage.ForgotYourPassword")).toBeInTheDocument();
    expect(screen.getByText("loginPage.CreateYourAdminAccount")).toBeInTheDocument();
  });

  it("calls callbacks on input change and button clicks", () => {
    render(<LoginForm {...defaultProps} />);

    const emailInput = screen.getByPlaceholderText("loginPage.emailPlaceholder");
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    expect(defaultProps.onEmailChange).toHaveBeenCalled();

    const passwordInput = screen.getByPlaceholderText("loginPage.passwordPlaceholder");
    fireEvent.change(passwordInput, { target: { value: "123456" } });
    expect(defaultProps.onPasswordChange).toHaveBeenCalled();

    const toggleButton = screen.getByRole("button", { hidden: true }) || screen.getByText(""); // FaEye / FaEyeSlash
    fireEvent.click(screen.getByText("loginPage.ForgotYourPassword"));
    expect(defaultProps.onForgotPassword).toHaveBeenCalled();

    fireEvent.click(screen.getByText("loginPage.CreateYourAdminAccount"));
    expect(defaultProps.navigate).toHaveBeenCalledWith("/signup");

    fireEvent.click(screen.getByText("loginPage.sendCodebutton"));
    expect(defaultProps.onSubmit).toHaveBeenCalled();
  });
});

describe("ForgotPasswordForm Component", () => {
  const defaultProps = {
    email: "",
    onEmailChange: jest.fn(),
    onSendCode: jest.fn(),
    onBack: jest.fn(),
  };

  it("renders input, button, and back link", () => {
    render(<ForgotPasswordForm {...defaultProps} />);
    expect(screen.getByPlaceholderText("loginPage.emailPlaceholder")).toBeInTheDocument();
    expect(screen.getByText("loginPage.sendCodebutton")).toBeInTheDocument();
    expect(screen.getByText("← loginPage.GoBackToLogin")).toBeInTheDocument();
  });

  it("calls callbacks on input change, send code, and back click", () => {
    render(<ForgotPasswordForm {...defaultProps} />);

    const emailInput = screen.getByPlaceholderText("loginPage.emailPlaceholder");
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    expect(defaultProps.onEmailChange).toHaveBeenCalled();

    fireEvent.click(screen.getByText("loginPage.sendCodebutton"));
    expect(defaultProps.onSendCode).toHaveBeenCalled();

    fireEvent.click(screen.getByText("← loginPage.GoBackToLogin"));
    expect(defaultProps.onBack).toHaveBeenCalled();
  });
});

// tests/components/signup/SignupForm.test.js
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import SignupForm from "../../../components/signup/SignupForm";
import { MemoryRouter } from "react-router-dom";

// Mock i18n
jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key,
    i18n: { changeLanguage: jest.fn() },
  }),
}));

describe("SignupForm Component", () => {
  const defaultProps = {
    formData: {
      email: "",
      first_name: "",
      last_name: "",
      phone_number: "",
      profession: "",
      password: "",
      confirmPassword: "",
    },
    showPassword: false,
    showConfirmPassword: false,
    passwordStrength: "",
    onChange: jest.fn(),
    onTogglePassword: jest.fn(),
    onToggleConfirmPassword: jest.fn(),
    onCheckStrength: jest.fn(),
    onSubmit: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders all input fields, buttons, and labels", () => {
    render(
      <MemoryRouter>
        <SignupForm {...defaultProps} />
      </MemoryRouter>
    );

    expect(screen.getByPlaceholderText("signUpPage.emailPlaceholder")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("signUpPage.firstName")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("signUpPage.lastName")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("signUpPage.phoneNumber")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("signUpPage.profession")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("signUpPage.passwordPlaceholder")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("signUpPage.confirmPassword")).toBeInTheDocument();
    expect(screen.getByText("signUpPage.SendVerificationCode")).toBeInTheDocument();
  });

  it("calls callbacks on input change", () => {
    render(
      <MemoryRouter>
        <SignupForm {...defaultProps} />
      </MemoryRouter>
    );

    const emailInput = screen.getByPlaceholderText("signUpPage.emailPlaceholder");
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    expect(defaultProps.onChange).toHaveBeenCalled();

    const passwordInput = screen.getByPlaceholderText("signUpPage.passwordPlaceholder");
    fireEvent.change(passwordInput, { target: { value: "Password123" } });
    expect(defaultProps.onChange).toHaveBeenCalled();
    expect(defaultProps.onCheckStrength).toHaveBeenCalledWith("Password123");
  });

  it("toggles password visibility on eye icon click", () => {
    render(
      <MemoryRouter>
        <SignupForm {...defaultProps} />
      </MemoryRouter>
    );

    const passwordToggle = screen.getByPlaceholderText("signUpPage.passwordPlaceholder").parentNode.querySelector(".eye-icon");
    fireEvent.click(passwordToggle);
    expect(defaultProps.onTogglePassword).toHaveBeenCalled();

    const confirmToggle = screen.getByPlaceholderText("signUpPage.confirmPassword").parentNode.querySelector(".eye-icon");
    fireEvent.click(confirmToggle);
    expect(defaultProps.onToggleConfirmPassword).toHaveBeenCalled();
  });

  it("calls onSubmit when button is clicked", () => {
    render(
      <MemoryRouter>
        <SignupForm {...defaultProps} />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("signUpPage.SendVerificationCode"));
    expect(defaultProps.onSubmit).toHaveBeenCalled();
  });

  it("handles file upload correctly", () => {
    render(
      <MemoryRouter>
        <SignupForm {...defaultProps} />
      </MemoryRouter>
    );

    const fileInput = screen.getByLabelText(/signUpPage.iploadImage/i);
    const file = new File(["hello"], "hello.png", { type: "image/png" });
    fireEvent.change(fileInput, { target: { files: [file] } });
    expect(defaultProps.onChange).toHaveBeenCalled();
    expect(screen.getByText("hello.png")).toBeInTheDocument();
  });
});

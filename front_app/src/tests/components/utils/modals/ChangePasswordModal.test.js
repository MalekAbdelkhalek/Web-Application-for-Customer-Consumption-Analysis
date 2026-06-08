// src/tests/components/utils/modals/ChangePasswordModal.test.js
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ChangePasswordModal from "../../../../components/utils/modals/ChangePasswordModal";
import { useAuthPassword } from "../../../../hooks/useAuthPassword";

jest.mock("../../../../hooks/useAuthPassword", () => ({
  useAuthPassword: jest.fn(),
}));

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

describe("ChangePasswordModal Component", () => {
  const mockOnClose = jest.fn();
  const mockOnChangePassword = jest.fn();

  beforeEach(() => {
    useAuthPassword.mockReturnValue({
      passwordState: { error: "" },
    });
    jest.clearAllMocks();
  });

  test("renders modal when isOpen is true", () => {
    render(
      <ChangePasswordModal
        isOpen={true}
        onClose={mockOnClose}
        onChangePassword={mockOnChangePassword}
        isLoading={false}
      />
    );

    expect(screen.getByText("changePassword.changePasswordTitle")).toBeInTheDocument();
    expect(screen.getByLabelText("changePassword.currentPassword")).toBeInTheDocument();
    expect(screen.getByLabelText("changePassword.newPassword")).toBeInTheDocument();
    expect(screen.getByLabelText("changePassword.confirmNewPassword")).toBeInTheDocument();
  });

  test("does not render modal when isOpen is false", () => {
    render(
      <ChangePasswordModal
        isOpen={false}
        onClose={mockOnClose}
        onChangePassword={mockOnChangePassword}
        isLoading={false}
      />
    );

    expect(screen.queryByText("changePassword.changePasswordTitle")).not.toBeInTheDocument();
  });

  test("calls onClose when close button or cancel button is clicked", () => {
    render(
      <ChangePasswordModal
        isOpen={true}
        onClose={mockOnClose}
        onChangePassword={mockOnChangePassword}
        isLoading={false}
      />
    );

    fireEvent.click(screen.getByTestId('close-btn'));
    fireEvent.click(screen.getByText("buttons.cancel"));

    expect(mockOnClose).toHaveBeenCalledTimes(2);
  });

  test("updates input fields correctly", () => {
    render(
      <ChangePasswordModal
        isOpen={true}
        onClose={mockOnClose}
        onChangePassword={mockOnChangePassword}
        isLoading={false}
      />
    );

    const currentInput = screen.getByLabelText("changePassword.currentPassword");
    const newInput = screen.getByLabelText("changePassword.newPassword");
    const confirmInput = screen.getByLabelText("changePassword.confirmNewPassword");

    fireEvent.change(currentInput, { target: { value: "Current123!" } });
    fireEvent.change(newInput, { target: { value: "NewPass123!" } });
    fireEvent.change(confirmInput, { target: { value: "NewPass123!" } });

    expect(currentInput.value).toBe("Current123!");
    expect(newInput.value).toBe("NewPass123!");
    expect(confirmInput.value).toBe("NewPass123!");
  });

  test("toggles password visibility", () => {
    render(
      <ChangePasswordModal
        isOpen={true}
        onClose={mockOnClose}
        onChangePassword={mockOnChangePassword}
        isLoading={false}
      />
    );

    const toggleButtons = screen.getAllByRole("button", { name: "" }).filter(btn => btn.className.includes("toggle-password"));

    const input = screen.getByLabelText("changePassword.currentPassword");
    expect(input.type).toBe("password");

    fireEvent.click(toggleButtons[0]);
    expect(input.type).toBe("text");

    fireEvent.click(toggleButtons[0]);
    expect(input.type).toBe("password");
  });

  test("shows error if new password and confirm password do not match", async () => {
    render(
      <ChangePasswordModal
        isOpen={true}
        onClose={mockOnClose}
        onChangePassword={mockOnChangePassword}
        isLoading={false}
      />
    );

    fireEvent.change(screen.getByLabelText("changePassword.newPassword"), { target: { value: "NewPass123!" } });
    fireEvent.change(screen.getByLabelText("changePassword.confirmNewPassword"), { target: { value: "Mismatch123!" } });
    fireEvent.click(screen.getByText("buttons.changePassword"));

    await waitFor(() => {
      expect(screen.getByText("errors.passwordsDontMatch")).toBeInTheDocument();
    });
    expect(mockOnChangePassword).not.toHaveBeenCalled();
  });

  test("calls onChangePassword if passwords match and strong", async () => {
    mockOnChangePassword.mockResolvedValue(true);

    render(
      <ChangePasswordModal
        isOpen={true}
        onClose={mockOnClose}
        onChangePassword={mockOnChangePassword}
        isLoading={false}
      />
    );

    fireEvent.change(screen.getByLabelText("changePassword.currentPassword"), { target: { value: "Current123!" } });
    fireEvent.change(screen.getByLabelText("changePassword.newPassword"), { target: { value: "NewPass123!" } });
    fireEvent.change(screen.getByLabelText("changePassword.confirmNewPassword"), { target: { value: "NewPass123!" } });

    fireEvent.click(screen.getByText("buttons.changePassword"));

    await waitFor(() => {
      expect(mockOnChangePassword).toHaveBeenCalledWith(
        "Current123!",
        "NewPass123!",
        "NewPass123!"
      );
    });
    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  test("submit button is disabled when isLoading is true", () => {
    render(
      <ChangePasswordModal
        isOpen={true}
        onClose={mockOnClose}
        onChangePassword={mockOnChangePassword}
        isLoading={true}
      />
    );

    const submitButton = screen.getByText("", { selector: ".submit-button" });
    expect(submitButton).toBeDisabled();
  });
});

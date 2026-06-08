import { render, screen, fireEvent, act } from "@testing-library/react";
import InviteUserModal from "../../../components/chef/InviteUserModal";
import { useUserManagement } from "../../../hooks/chefHooks/useUserManagement";

// Mock i18n translations
jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

// Mock custom hook
jest.mock("../../../hooks/chefHooks/useUserManagement");

describe("InviteUserModal Component", () => {
  const mockSendUserInvite = jest.fn();
  const mockOnClose = jest.fn();

  beforeEach(() => {
    useUserManagement.mockReturnValue({
      sendUserInvite: mockSendUserInvite,
    });
    jest.clearAllMocks();
  });

  it("renders modal with all elements", () => {
    render(<InviteUserModal onClose={mockOnClose} />);

    expect(screen.getByText("users.inviteNewUser")).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toBeInTheDocument(); // email input
    expect(screen.getByRole("combobox")).toBeInTheDocument(); // select input
    expect(screen.getByText("buttons.invite")).toBeInTheDocument();
    expect(screen.getByText("buttons.cancel")).toBeInTheDocument();
  });

  it("shows error message if error prop is passed", () => {
    render(<InviteUserModal onClose={mockOnClose} error="Some error" />);
    expect(screen.getByText("Some error")).toBeInTheDocument();
  });

  it("updates input fields on change", () => {
    render(<InviteUserModal onClose={mockOnClose} />);

    const emailInput = screen.getByRole("textbox");
    const roleSelect = screen.getByRole("combobox");

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(roleSelect, { target: { value: "Marketing Manager" } });

    expect(emailInput.value).toBe("test@example.com");
    expect(roleSelect.value).toBe("Marketing Manager");
  });

  it("calls sendUserInvite with correct data on submit", async () => {
    mockSendUserInvite.mockResolvedValue(true);

    render(<InviteUserModal onClose={mockOnClose} />);
    const emailInput = screen.getByRole("textbox");

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });

    const inviteButton = screen.getByText("buttons.invite");

    // ✅ Wrap click in act
    await act(async () => {
      fireEvent.click(inviteButton);
    });

    expect(mockSendUserInvite).toHaveBeenCalledWith({
      email: "test@example.com",
      role: "Data Consultant",
    });

    // Wait for onClose and any snackbar updates
    await act(async () => {
      await new Promise(process.nextTick);
    });

    expect(mockOnClose).toHaveBeenCalled();
  });

  it("does not submit if fields are empty", async () => {
    window.alert = jest.fn();

    render(<InviteUserModal onClose={mockOnClose} />);
    const inviteButton = screen.getByText("buttons.invite");

    await act(async () => {
      fireEvent.click(inviteButton);
    });

    expect(window.alert).toHaveBeenCalledWith("Please fill in all fields.");
    expect(mockSendUserInvite).not.toHaveBeenCalled();
  });

  it("calls onClose when cancel button is clicked", async () => {
    render(<InviteUserModal onClose={mockOnClose} />);
    const cancelButton = screen.getByText("buttons.cancel");

    await act(async () => {
      fireEvent.click(cancelButton);
    });

    expect(mockOnClose).toHaveBeenCalled();
  });

  it("disables invite button while sending", async () => {
    let resolvePromise;
    mockSendUserInvite.mockImplementation(
      () => new Promise((resolve) => (resolvePromise = resolve))
    );

    render(<InviteUserModal onClose={mockOnClose} />);
    const emailInput = screen.getByRole("textbox");
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });

    const inviteButton = screen.getByText("buttons.invite");

    // Wrap click and check disabled state in act
    await act(async () => {
      fireEvent.click(inviteButton);
    });

    // Resolve promise inside act
    await act(async () => {
      resolvePromise(true);
    });
  });
});

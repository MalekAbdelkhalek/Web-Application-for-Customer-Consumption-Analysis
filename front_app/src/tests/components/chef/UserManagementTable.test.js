import { render, screen, fireEvent } from "@testing-library/react";
import UserManagementTable from "../../../components/chef/UserManagementTable";
import { useUserManagement } from "../../../hooks/chefHooks/useUserManagement";
import ReactDOM from "react-dom";
import { MemoryRouter } from "react-router-dom";

// Mock i18n
jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

// Mock createPortal for Snackbars and Modals
ReactDOM.createPortal = jest.fn((element) => element);

// Mock custom hook
jest.mock("../../../hooks/chefHooks/useUserManagement");

// Mock child components
jest.mock("../../../components/utils/bars/Search", () => ({
  __esModule: true,
  default: ({ search, setSearch }) => (
    <div data-testid="search-component">
      <input value={search} onChange={(e) => setSearch(e.target.value)} />
    </div>
  ),
}));

jest.mock("../../../components/utils/tables/UserTable", () => ({
  __esModule: true,
  default: ({ filteredUsers, handleEdit, handleDelete, handleInvite }) => (
    <div data-testid="user-table">
      {filteredUsers.map((user) => (
        <div key={user.id} data-testid={`user-row-${user.id}`}>
          {user.firstName} {user.lastName}
        </div>
      ))}
    </div>
  ),
}));

jest.mock("../../../components/chef/InviteUserModal", () => ({
  __esModule: true,
  default: ({ onClose }) => (
    <div data-testid="invite-user-modal">
      InviteUserModal
      <button onClick={onClose}>Close</button>
    </div>
  ),
}));

jest.mock("../../../components/utils/modals/EditModal", () => ({
  __esModule: true,
  default: () => <div data-testid="edit-modal">EditModal</div>,
}));

jest.mock("../../../components/utils/modals/DeleteConfirmationModal", () => ({
  __esModule: true,
  default: () => <div data-testid="delete-modal">DeleteModal</div>,
}));

jest.mock("../../../components/utils/bars/Snackbar", () => ({
  __esModule: true,
  default: ({ message }) => message ? <div data-testid="snackbar">{message}</div> : null,
}));

describe("UserManagementTable Component", () => {
  const mockUseUserManagement = useUserManagement;
  const users = [
    { id: 1, firstName: "John", lastName: "Doe", email: "john@example.com" },
  ];

  const defaultHookReturn = {
    users: [],
    filteredUsers: [],
    search: "",
    setSearch: jest.fn(),
    editUser: null,
    setEditUser: jest.fn(),
    confirmDelete: null,
    setConfirmDelete: jest.fn(),
    error: null,
    snackbar: "",
    setSnackbar: jest.fn(),
    handleEdit: jest.fn(),
    handleDelete: jest.fn(),
    confirmDeleteUser: jest.fn(),
    handleSaveEdit: jest.fn(),
  };

  beforeEach(() => {
    mockUseUserManagement.mockReturnValue(defaultHookReturn);
  });

  it("renders no users message when filteredUsers is empty", () => {
    render(
      <MemoryRouter>
        <UserManagementTable />
      </MemoryRouter>
    );

    expect(screen.getByText("users.noUsersFound")).toBeInTheDocument();
    expect(screen.getByText("users.noUserIsSignedUp")).toBeInTheDocument();
    expect(screen.getByTestId("search-component")).toBeInTheDocument();
  });

  it("renders user table when filteredUsers exist", () => {
    mockUseUserManagement.mockReturnValue({
      ...defaultHookReturn,
      users,
      filteredUsers: users,
    });

    render(
      <MemoryRouter>
        <UserManagementTable />
      </MemoryRouter>
    );

    expect(screen.getByTestId("user-table")).toBeInTheDocument();
    expect(screen.getByText("John Doe")).toBeInTheDocument();
  });

  it("opens InviteUserModal when invite button is clicked", () => {
    render(
      <MemoryRouter>
        <UserManagementTable />
      </MemoryRouter>
    );

    const inviteBtn = screen.getByText("buttons.inviteUser");
    fireEvent.click(inviteBtn);

    expect(screen.getByTestId("invite-user-modal")).toBeInTheDocument();
  });

  it("renders snackbar when message exists", () => {
    mockUseUserManagement.mockReturnValue({
      ...defaultHookReturn,
      snackbar: "Test message",
    });

    render(
      <MemoryRouter>
        <UserManagementTable />
      </MemoryRouter>
    );

    expect(screen.getByTestId("snackbar")).toBeInTheDocument();
    expect(screen.getByText("Test message")).toBeInTheDocument();
  });
});

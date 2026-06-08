import { render, screen } from "@testing-library/react";
import ChefManagementTable from "../../../../components/admin/adminUsers/ChefManagementTable";
import ReactDOM from "react-dom";
import { useChefManagement } from "../../../../hooks/adminHooks/useChefManagement";
import { MemoryRouter } from "react-router-dom";

// Mock i18n translations
jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

// Mock createPortal for snackbars
ReactDOM.createPortal = jest.fn((element) => element);

// Mock the custom hook
jest.mock("../../../../hooks/adminHooks/useChefManagement");

// Mock child components
jest.mock("../../../../components/utils/bars/Search", () => ({
  __esModule: true,
  default: ({ search, setSearch }) => (
    <div data-testid="search-component">
      <input 
        type="text" 
        value={search} 
        onChange={(e) => setSearch(e.target.value)} 
        placeholder="Search"
      />
    </div>
  ),
}));

jest.mock("../../../../components/utils/tables/UserTable", () => ({
  __esModule: true,
  default: ({ filteredUsers, handleEdit, handleDelete }) => (
    <div data-testid="user-table">
      <table>
        <tbody>
          {filteredUsers.map((user) => (
            <tr key={user.id} data-testid={`user-row-${user.id}`}>
              <td>{user.firstName}</td>
              <td>{user.lastName}</td>
              <td>{user.email}</td>
              <td>{user.phone}</td>
              <td>{user.role}</td>
              <td>
                <button onClick={() => handleEdit(user)}>Edit</button>
                <button onClick={() => handleDelete(user.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ),
}));

jest.mock("../../../../components/utils/modals/EditModal", () => ({
  __esModule: true,
  default: ({ editUser, setEditUser, handleSaveEdit }) => (
    <div data-testid="edit-modal">
      Edit Modal for {editUser?.firstName}
    </div>
  ),
}));

jest.mock("../../../../components/utils/modals/DeleteConfirmationModal", () => ({
  __esModule: true,
  default: ({ confirmDelete, setConfirmDelete, confirmDeleteUser }) => (
    <div data-testid="delete-modal">
      Delete Modal for user ID: {confirmDelete}
    </div>
  ),
}));

jest.mock("../../../../components/utils/bars/Snackbar", () => ({
  __esModule: true,
  default: ({ message }) => (
    message ? <div data-testid="snackbar">{message}</div> : null
  ),
}));

const mockUseChefManagement = useChefManagement;

describe("ChefManagementTable Component", () => {
  const users = [
    {
      id: 1,
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
      phone: "12345",
      role: "chef",
    },
  ];

  const defaultHookReturn = {
    users: [],
    search: "",
    setSearch: jest.fn(),
    editUser: null,
    setEditUser: jest.fn(),
    confirmDelete: null,
    setConfirmDelete: jest.fn(),
    filteredUsers: [],
    snackbar: null,
    handleEdit: jest.fn(),
    handleDelete: jest.fn(),
    confirmDeleteUser: jest.fn(),
    handleSaveEdit: jest.fn(),
  };

  beforeEach(() => {
    mockUseChefManagement.mockReturnValue(defaultHookReturn);
  });

  it("renders user table when users exist", () => {
    mockUseChefManagement.mockReturnValue({
      ...defaultHookReturn,
      users,
      filteredUsers: users,
    });

    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <ChefManagementTable />
      </MemoryRouter>
    );

    // Check if user data is rendered
    expect(screen.getByText("John")).toBeInTheDocument();
    expect(screen.getByText("Doe")).toBeInTheDocument();
    expect(screen.getByText("john@example.com")).toBeInTheDocument();
    expect(screen.getByText("12345")).toBeInTheDocument();
    expect(screen.getByText("chef")).toBeInTheDocument();
    
    // Check if the table is rendered
    expect(screen.getByTestId("user-table")).toBeInTheDocument();
  });

  it("renders no users message when filteredUsers is empty", () => {
    mockUseChefManagement.mockReturnValue({
      ...defaultHookReturn,
      users: [],
      filteredUsers: [],
    });

    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <ChefManagementTable />
      </MemoryRouter>
    );

    expect(screen.getByText("users.noUsersFound")).toBeInTheDocument();
    expect(screen.getByText("users.noUserIsSignedUp")).toBeInTheDocument();
  });

  it("renders snackbar if message exists", () => {
    mockUseChefManagement.mockReturnValue({
      ...defaultHookReturn,
      users,
      filteredUsers: users,
      snackbar: "Test snackbar",
    });

    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <ChefManagementTable />
      </MemoryRouter>
    );

    expect(screen.getByText("Test snackbar")).toBeInTheDocument();
    expect(screen.getByTestId("snackbar")).toBeInTheDocument();
  });

  it("renders search component", () => {
    mockUseChefManagement.mockReturnValue({
      ...defaultHookReturn,
      users,
      filteredUsers: users,
    });

    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <ChefManagementTable />
      </MemoryRouter>
    );

    expect(screen.getByTestId("search-component")).toBeInTheDocument();
  });
});
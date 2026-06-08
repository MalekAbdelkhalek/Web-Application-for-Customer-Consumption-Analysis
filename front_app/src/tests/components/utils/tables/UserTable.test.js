import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import UserTable from "../../../../components/utils/tables/UserTable";
import { MemoryRouter } from "react-router-dom";

// Mock i18n
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

describe("UserTable Component", () => {
  const mockHandleEdit = jest.fn();
  const mockHandleDelete = jest.fn();
  const mockHandleInvite = jest.fn();

  const users = [
    { id: 1, first_name: "John", last_name: "Doe", email: "john@example.com", phone_number: "123456789", role: "User" },
    { id: 2, first_name: "Jane", last_name: "Smith", email: "jane@example.com", phone_number: "987654321", role: "Admin" },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders user table with all users", () => {
    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <UserTable
          filteredUsers={users}
          handleEdit={mockHandleEdit}
          handleDelete={mockHandleDelete}
          handleInvite={mockHandleInvite}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("jane@example.com")).toBeInTheDocument();
    expect(screen.queryByText("buttons.sendInvitation")).not.toBeInTheDocument(); // admin path → no invite
  });

  test("renders invite column for non-admin path", () => {
    render(
      <MemoryRouter initialEntries={["/user"]}>
        <UserTable
          filteredUsers={users}
          handleEdit={mockHandleEdit}
          handleDelete={mockHandleDelete}
          handleInvite={mockHandleInvite}
        />
      </MemoryRouter>
    );

    expect(screen.getAllByText("buttons.sendInvitation").length).toBe(2);
  });

  test("calls handleEdit when edit icon is clicked", () => {
    const { container } = render(
        <MemoryRouter initialEntries={["/admin"]}>
        <UserTable
            filteredUsers={users}
            handleEdit={mockHandleEdit}
            handleDelete={mockHandleDelete}
            handleInvite={mockHandleInvite}
        />
        </MemoryRouter>
    );

    const editIcon = container.querySelector(".edit-icon-UM");
    fireEvent.click(editIcon);
    expect(mockHandleEdit).toHaveBeenCalledWith(0);
});

test("calls handleDelete when delete icon is clicked", () => {
  const { container } = render(
    <MemoryRouter initialEntries={["/admin"]}>
      <UserTable
        filteredUsers={users}
        handleEdit={mockHandleEdit}
        handleDelete={mockHandleDelete}
        handleInvite={mockHandleInvite}
      />
    </MemoryRouter>
  );

  const deleteIcon = container.querySelector(".delete-icon");
  fireEvent.click(deleteIcon);
  expect(mockHandleDelete).toHaveBeenCalledWith(0);
});


  test("calls handleInvite when invite text is clicked (non-admin path)", () => {
    render(
      <MemoryRouter initialEntries={["/user"]}>
        <UserTable
          filteredUsers={users}
          handleEdit={mockHandleEdit}
          handleDelete={mockHandleDelete}
          handleInvite={mockHandleInvite}
        />
      </MemoryRouter>
    );

    const inviteTexts = screen.getAllByText("buttons.sendInvitation");
    fireEvent.click(inviteTexts[0]);
    expect(mockHandleInvite).toHaveBeenCalledWith(users[0]);
  });
});

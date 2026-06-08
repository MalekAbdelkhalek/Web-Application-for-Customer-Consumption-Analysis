import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import ProfileForm from "../../../../components/utils/forms/ProfileForm";
import { MemoryRouter } from "react-router-dom";

// Mock i18next translation
jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

// Mock react-router-dom hooks
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useLocation: jest.fn(),
}));

const { useLocation } = jest.requireMock("react-router-dom");

describe("ProfileForm Component", () => {
  const baseProps = {
    tempData: {
      first_name: "John",
      last_name: "Doe",
      phone_number: "123456789",
      email: "john@example.com",
      profession: "Engineer",
    },
    isEditing: false,
    handleChange: jest.fn(),
    handleEdit: jest.fn(),
    handleSave: jest.fn(),
    handleCancel: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders all profile fields without profession (non-admin path)", () => {
    useLocation.mockReturnValue({ pathname: "/user/profile" });

    render(
      <MemoryRouter>
        <ProfileForm {...baseProps} />
      </MemoryRouter>
    );

    expect(screen.getByText("profileForm.personalInformation")).toBeInTheDocument();
    expect(screen.getByDisplayValue("John")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Doe")).toBeInTheDocument();
    expect(screen.getByDisplayValue("123456789")).toBeInTheDocument();
    expect(screen.getByDisplayValue("john@example.com")).toBeInTheDocument();
    expect(screen.queryByDisplayValue("Engineer")).not.toBeInTheDocument();
  });

  test("renders profession field for admin path", () => {
    useLocation.mockReturnValue({ pathname: "/admin/profile" });

    render(
      <MemoryRouter>
        <ProfileForm {...baseProps} />
      </MemoryRouter>
    );

    expect(screen.getByDisplayValue("Engineer")).toBeInTheDocument();
  });

  test("renders save and cancel buttons when editing", () => {
    useLocation.mockReturnValue({ pathname: "/user/profile" });

    render(
      <MemoryRouter>
        <ProfileForm {...baseProps} isEditing={true} />
      </MemoryRouter>
    );

    expect(screen.getByRole("button", { name: "buttons.save" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "buttons.cancel" })).toBeInTheDocument();
  });

  test("calls handleEdit when edit icon div is clicked", () => {
    useLocation.mockReturnValue({ pathname: "/user/profile" });

    const { container } = render(
      <MemoryRouter>
        <ProfileForm {...baseProps} />
      </MemoryRouter>
    );

    const editDiv = container.querySelector(".edit-icon");
    expect(editDiv).toBeInTheDocument();

    fireEvent.click(editDiv);
    expect(baseProps.handleEdit).toHaveBeenCalled();
  });

  test("calls handleChange on input modification", () => {
    useLocation.mockReturnValue({ pathname: "/user/profile" });

    render(
      <MemoryRouter>
        <ProfileForm {...baseProps} isEditing={true} />
      </MemoryRouter>
    );

    const firstNameInput = screen.getByDisplayValue("John");
    fireEvent.change(firstNameInput, { target: { value: "Jane" } });
    expect(baseProps.handleChange).toHaveBeenCalled();
  });

  test("calls handleSave and handleCancel when buttons clicked", () => {
    useLocation.mockReturnValue({ pathname: "/user/profile" });

    render(
      <MemoryRouter>
        <ProfileForm {...baseProps} isEditing={true} />
      </MemoryRouter>
    );

    const saveBtn = screen.getByRole("button", { name: "buttons.save" });
    const cancelBtn = screen.getByRole("button", { name: "buttons.cancel" });

    fireEvent.click(saveBtn);
    fireEvent.click(cancelBtn);

    expect(baseProps.handleSave).toHaveBeenCalled();
    expect(baseProps.handleCancel).toHaveBeenCalled();
  });
});

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import EditStoreModal from "../../../../components/admin/adminStores/EditStoreModal";

// Mock i18next translation
jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key) => {
      const translations = {
        "stores.editStoreTitle": "Edit Store",
        "stores.storeNameLabel": "Store Name",
        "stores.locationLabel": "Location",
        "stores.headLabel": "Head",
        "stores.headEmailLabel": "Head Email",
        "buttons.save": "Save",
        "buttons.cancel": "Cancel",
      };
      return translations[key] || key;
    },
  }),
}));

describe("EditStoreModal Component", () => {
  const mockOnSave = jest.fn();
  const mockOnClose = jest.fn();

  const mockEditData = {
    name: "Store A",
    location: "Tunis",
    head: "John Doe",
    head_email: "john@example.com",
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders modal with store data", () => {
    render(
      <EditStoreModal
        editData={mockEditData}
        onSave={mockOnSave}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText("Edit Store")).toBeInTheDocument();
    expect(screen.getByText("Store Name")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Store A")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Tunis")).toBeInTheDocument();
    expect(screen.getByDisplayValue("John Doe")).toBeInTheDocument();
    expect(screen.getByDisplayValue("john@example.com")).toBeInTheDocument();
  });

  test("updates input values correctly", () => {
    render(
      <EditStoreModal
        editData={mockEditData}
        onSave={mockOnSave}
        onClose={mockOnClose}
      />
    );

    const nameInput = screen.getByDisplayValue("Store A");
    fireEvent.change(nameInput, { target: { name: "name", value: "Store B" } });
    expect(nameInput.value).toBe("Store B");
  });

  test("calls onSave with updated data when Save button is clicked", () => {
    render(
      <EditStoreModal
        editData={mockEditData}
        onSave={mockOnSave}
        onClose={mockOnClose}
      />
    );

    const nameInput = screen.getByDisplayValue("Store A");
    fireEvent.change(nameInput, { target: { name: "name", value: "Updated Store" } });

    fireEvent.click(screen.getByText("Save"));

    expect(mockOnSave).toHaveBeenCalledTimes(1);
    expect(mockOnSave).toHaveBeenCalledWith({
      ...mockEditData,
      name: "Updated Store",
    });
  });

  test("calls onClose when Cancel button is clicked", () => {
    render(
      <EditStoreModal
        editData={mockEditData}
        onSave={mockOnSave}
        onClose={mockOnClose}
      />
    );

    fireEvent.click(screen.getByText("Cancel"));
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  test("displays error message when error prop is passed", () => {
    const errorMsg = "Failed to update store";

    render(
      <EditStoreModal
        editData={mockEditData}
        onSave={mockOnSave}
        onClose={mockOnClose}
        error={errorMsg}
      />
    );

    expect(screen.getByText(errorMsg)).toBeInTheDocument();
  });
});

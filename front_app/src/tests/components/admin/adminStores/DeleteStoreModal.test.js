import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import DeleteStoreModal from "../../../../components/admin/adminStores/DeleteStoreModal";
import { useTranslation } from "react-i18next";

// Mock translation hook
jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key) => {
      const translations = {
        "stores.deleteStorePart1": "Are you sure you want to delete",
        "stores.deleteStorePart2": "managed by",
        "buttons.confirm": "Confirm",
        "buttons.cancel": "Cancel",
      };
      return translations[key] || key;
    },
  }),
}));

describe("DeleteStoreModal Component", () => {
  const mockOnSave = jest.fn();
  const mockOnCancel = jest.fn();

  const mockStore = {
    name: "Test Store",
    head_email: "manager@test.com",
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders modal text with store details", () => {
    render(<DeleteStoreModal store={mockStore} onSave={mockOnSave} onCancel={mockOnCancel} />);

    // Check for translated text and dynamic store info
    expect(screen.getByText(/Are you sure you want to delete/i)).toBeInTheDocument();
    expect(screen.getByText(/managed by/i)).toBeInTheDocument();
    expect(screen.getByText("Test Store")).toBeInTheDocument();
    expect(screen.getByText("manager@test.com")).toBeInTheDocument();
  });

  test("calls onSave when Confirm button is clicked", () => {
    render(<DeleteStoreModal store={mockStore} onSave={mockOnSave} onCancel={mockOnCancel} />);

    fireEvent.click(screen.getByText("Confirm"));
    expect(mockOnSave).toHaveBeenCalledTimes(1);
  });

  test("calls onCancel when Cancel button is clicked", () => {
    render(<DeleteStoreModal store={mockStore} onSave={mockOnSave} onCancel={mockOnCancel} />);

    fireEvent.click(screen.getByText("Cancel"));
    expect(mockOnCancel).toHaveBeenCalledTimes(1);
  });
});

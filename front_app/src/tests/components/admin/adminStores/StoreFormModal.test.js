import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import StoreFormModal from "../../../../components/admin/adminStores/StoreFormModal";

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

describe("StoreFormModal Component", () => {
  test("renders form fields and triggers add with valid data", () => {
    const onAdd = jest.fn();
    const onClose = jest.fn();

    render(<StoreFormModal onAdd={onAdd} onClose={onClose} />);

    const inputs = screen.getAllByRole("textbox");
    expect(inputs).toHaveLength(4);

    fireEvent.change(inputs[0], { target: { value: "Store X" } });
    fireEvent.change(inputs[1], { target: { value: "Tunis" } });
    fireEvent.change(inputs[2], { target: { value: "Ali" } });
    fireEvent.change(inputs[3], { target: { value: "ali@example.com" } });

    fireEvent.click(screen.getByText("buttons.add"));

    expect(onAdd).toHaveBeenCalledWith({
      name: "Store X",
      location: "Tunis",
      head_email: "ali@example.com",
      head: "Ali",
    });
  });

  test("calls onClose when cancel is clicked", () => {
    const onAdd = jest.fn();
    const onClose = jest.fn();

    render(<StoreFormModal onAdd={onAdd} onClose={onClose} />);

    fireEvent.click(screen.getByText("buttons.cancel"));
    expect(onClose).toHaveBeenCalled();
  });

  test("shows error message when provided", () => {
    render(<StoreFormModal error="Error adding store" />);
    expect(screen.getByText("Error adding store")).toBeInTheDocument();
  });
});

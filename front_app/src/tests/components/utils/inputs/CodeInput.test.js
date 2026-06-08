import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import CodeInput from "../../../../components/utils/inputs/CodeInput";

describe("CodeInput Component", () => {
  let mockSetCode;

  beforeEach(() => {
    mockSetCode = jest.fn();
    render(<CodeInput code="" setCode={mockSetCode} idPrefix="test-code" />);
  });

  test("renders six input fields", () => {
    const inputs = screen.getAllByRole("textbox");
    expect(inputs).toHaveLength(6);
  });

  test("allows typing a single digit per input", () => {
    const inputs = screen.getAllByRole("textbox");

    fireEvent.change(inputs[0], { target: { value: "5" } });
    expect(mockSetCode).toHaveBeenCalledWith("5");

    // Typing a non-digit should not trigger setCode
    fireEvent.change(inputs[1], { target: { value: "a" } });
    expect(mockSetCode).toHaveBeenCalledTimes(1);
  });

  test("auto-focuses next input after typing a digit", () => {
    const inputs = screen.getAllByRole("textbox");

    fireEvent.change(inputs[0], { target: { value: "2" } });

    // The focus should move to the next input
    expect(document.activeElement).toBe(inputs[1]);
  });

  test("focuses previous input when pressing backspace on empty input", () => {
    const inputs = screen.getAllByRole("textbox");

    // Start by focusing on the second input
    inputs[1].focus();
    fireEvent.keyDown(inputs[1], { key: "Backspace" });

    expect(document.activeElement).toBe(inputs[0]);
  });

  test("does not focus previous input on first input backspace", () => {
    const inputs = screen.getAllByRole("textbox");

    inputs[0].focus();
    fireEvent.keyDown(inputs[0], { key: "Backspace" });

    expect(document.activeElement).toBe(inputs[0]); // stays the same
  });

  test("updates code correctly across multiple inputs", () => {
    const inputs = screen.getAllByRole("textbox");

    fireEvent.change(inputs[0], { target: { value: "1" } });
    fireEvent.change(inputs[1], { target: { value: "2" } });
    fireEvent.change(inputs[2], { target: { value: "3" } });

    expect(mockSetCode).toHaveBeenCalledTimes(3);
    expect(mockSetCode).toHaveBeenNthCalledWith(1, "1");
    expect(mockSetCode).toHaveBeenNthCalledWith(2, "2");
    expect(mockSetCode).toHaveBeenNthCalledWith(3, "3");
});

});

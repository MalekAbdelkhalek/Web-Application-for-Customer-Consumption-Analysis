import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import CameraFormModal from "../../../../components/techincalMan/cameras/CameraFormModal";

// Mock i18n translations
jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

describe("CameraFormModal Component", () => {
  const onAddMock = jest.fn();
  const onCloseMock = jest.fn();

  beforeEach(() => {
    onAddMock.mockClear();
    onCloseMock.mockClear();
  });

  it("renders modal with all elements", () => {
    render(<CameraFormModal onAdd={onAddMock} onClose={onCloseMock} error={null} />);

    // Buttons
    expect(screen.getByText("buttons.add")).toBeInTheDocument();
    expect(screen.getByText("buttons.cancel")).toBeInTheDocument();

    // Select options
    const select = screen.getByRole("combobox");
    expect(select).toBeInTheDocument();
    expect(screen.getByText("IP")).toBeInTheDocument();
    expect(screen.getByText("RTSP")).toBeInTheDocument();
    expect(screen.getByText("HTTP")).toBeInTheDocument();

    // Inputs
    expect(screen.getAllByRole('textbox')[0]).toBeInTheDocument();
    expect(screen.getAllByRole('textbox')[1]).toBeInTheDocument(); 
    expect(screen.getAllByRole('textbox')[2]).toBeInTheDocument();
  });

  it("calls onAdd with correct data when submitted", () => {
    render(<CameraFormModal onAdd={onAddMock} onClose={onCloseMock} error={null} />);

    // Fill inputs by placeholder
    fireEvent.change(screen.getAllByRole('textbox')[0], {
      target: { value: "Camera 1" },
    });
    fireEvent.change(screen.getAllByRole('textbox')[1], {
      target: { value: "Lobby" },
    });
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "RTSP" } });
    fireEvent.change(screen.getAllByRole('textbox')[2], {
      target: { value: "192.168.0.1" },
    });

    fireEvent.click(screen.getByText("buttons.add"));

    expect(onAddMock).toHaveBeenCalledWith({
      name: "Camera 1",
      location: "Lobby",
      camera_type: "RTSP",
      ip_address: "192.168.0.1",
    });
  });

  it("calls onClose when cancel button is clicked", () => {
    render(<CameraFormModal onAdd={onAddMock} onClose={onCloseMock} error={null} />);
    fireEvent.click(screen.getByText("buttons.cancel"));
    expect(onCloseMock).toHaveBeenCalled();
  });

  it("displays error message if error prop exists", () => {
    render(<CameraFormModal onAdd={onAddMock} onClose={onCloseMock} error="Test error" />);
    expect(screen.getByText("Test error")).toBeInTheDocument();
  });

  it("alerts if inputs are empty on submit", () => {
    window.alert = jest.fn();
    render(<CameraFormModal onAdd={onAddMock} onClose={onCloseMock} error={null} />);
    fireEvent.click(screen.getByText("buttons.add"));
    expect(window.alert).toHaveBeenCalledWith("Please fill in all fields.");
    expect(onAddMock).not.toHaveBeenCalled();
  });
});

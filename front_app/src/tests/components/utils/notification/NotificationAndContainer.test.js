import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import NotificationsContainer from "../../../../components/utils/notification/NotificationsContainer";
import Notification from "../../../../components/utils/notification/Notification";

// ✅ Mock Notification component if needed (optional)
// But we’ll actually test both directly in integration manner, so no mock needed.

describe("NotificationsContainer + Notification Components", () => {
  const mockRemoveNotification = jest.fn();

  const sampleNotifications = [
    { id: 1, message: "Success! Operation completed." },
    { id: 2, message: "Error occurred, please retry." },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders all notifications correctly", () => {
    render(
      <NotificationsContainer
        notifications={sampleNotifications}
        removeNotification={mockRemoveNotification}
      />
    );

    expect(screen.getByText("Success! Operation completed.")).toBeInTheDocument();
    expect(screen.getByText("Error occurred, please retry.")).toBeInTheDocument();

    const buttons = screen.getAllByRole("button");
    expect(buttons.length).toBe(2);
  });

  test("calls removeNotification when close button is clicked", () => {
    render(
      <NotificationsContainer
        notifications={sampleNotifications}
        removeNotification={mockRemoveNotification}
      />
    );

    const buttons = screen.getAllByRole("button");
    fireEvent.click(buttons[0]);

    expect(mockRemoveNotification).toHaveBeenCalledTimes(1);
    expect(mockRemoveNotification).toHaveBeenCalledWith(1);
  });

  test("Notification does not render when message is empty", () => {
    const { container } = render(
      <Notification id={3} message="" removeNotification={mockRemoveNotification} />
    );

    expect(container.firstChild).toBeNull();
  });

  test("Notification renders message and button", () => {
    render(<Notification id={4} message="Hello World" removeNotification={mockRemoveNotification} />);

    expect(screen.getByText("Hello World")).toBeInTheDocument();
    expect(screen.getByRole("button")).toBeInTheDocument();
  });
});

import { render, screen } from "@testing-library/react";

function Hello({ name }) {
  return <h1>Hello, {name}!</h1>;
}

test("renders the correct greeting", () => {
  render(<Hello name="Malek" />);
  expect(screen.getByText("Hello, Malek!")).toBeInTheDocument();
});
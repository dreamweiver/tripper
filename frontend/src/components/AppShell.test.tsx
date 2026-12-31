import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AppHeader } from "./AppHeader";
import { AppFooter } from "./AppFooter";

test("header home link points to the dashboard", () => {
  render(
    <MemoryRouter initialEntries={["/trips/1"]}>
      <AppHeader />
    </MemoryRouter>,
  );
  expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
  expect(screen.getByRole("link", { name: /tripper home/i })).toHaveAttribute("href", "/");
});

test("footer links to the GitHub repo and shows OSM attribution", () => {
  render(<AppFooter />);
  expect(screen.getByRole("link", { name: /^dreamweiver/ })).toHaveAttribute(
    "href",
    "https://github.com/dreamweiver/tripper",
  );
  expect(screen.getByRole("link", { name: /openstreetmap contributors/i })).toBeInTheDocument();
});

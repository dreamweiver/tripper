import { render, screen } from "@testing-library/react";
import { LoginScreen, TAGLINE } from "./LoginScreen";

jest.mock("@clerk/react", () => ({
  SignInButton: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  SignUpButton: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

test("shows the brand, tagline, feature carousel and sign-in actions", () => {
  render(<LoginScreen />);
  expect(screen.getByRole("heading", { name: "Tripper" })).toBeInTheDocument();
  expect(screen.getByText(TAGLINE)).toBeInTheDocument();
  expect(screen.getByRole("region", { name: "Key features" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Create an account" })).toBeInTheDocument();
});

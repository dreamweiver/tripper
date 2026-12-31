import { render, screen } from "@testing-library/react";
import App from "./App";

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ thumbnail: { source: "https://img/x.jpg" } }),
  }) as unknown as typeof fetch;
});
afterEach(() => jest.restoreAllMocks());

test("renders the trip list at the root route", () => {
  window.history.pushState({}, "", "/");
  render(<App />);
  expect(screen.getByText(/no trips yet/i)).toBeInTheDocument();
});

const mockClerk = { signedIn: false };
jest.mock("@clerk/react", () => ({
  ClerkProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  Show: ({ when, children }: { when: string; children: React.ReactNode }) =>
    (when === "signed-in") === mockClerk.signedIn ? <>{children}</> : null,
  useAuth: () => ({ userId: "user_1", getToken: async () => null }),
  UserButton: () => <div data-testid="user-button" />,
  SignInButton: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  SignUpButton: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

describe("with Clerk configured", () => {
  test("signed-out users see the login screen", () => {
    mockClerk.signedIn = false;
    window.history.pushState({}, "", "/");
    render(<App clerkPublishableKey="pk_test_x" />);
    expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.queryByText(/no trips yet/i)).not.toBeInTheDocument();
  });

  test("signed-in users see the app with a user menu", () => {
    mockClerk.signedIn = true;
    window.history.pushState({}, "", "/");
    render(<App clerkPublishableKey="pk_test_x" />);
    expect(screen.getByText(/no trips yet/i)).toBeInTheDocument();
    expect(screen.getByTestId("user-button")).toBeInTheDocument();
  });
});

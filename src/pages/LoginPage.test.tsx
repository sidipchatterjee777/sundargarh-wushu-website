import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../context/AuthContext";
import { RouterProvider } from "../router";
import { LoginPage } from "./LoginPage";

function mockUnauthenticatedFetch() {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url =
      typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    if (url.includes("/api/auth/me")) {
      return new Response(JSON.stringify({ status: "error", message: "Authentication required" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response(JSON.stringify({ status: "error", message: "Invalid email or password" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  });
}

describe("LoginPage field-level validation and error isolation", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows empty email and password errors under their respective fields and clears them independently", async () => {
    const user = userEvent.setup();
    mockUnauthenticatedFetch();

    render(
      <RouterProvider>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </RouterProvider>,
    );

    const submitBtn = await screen.findByRole("button", { name: /Sign In to Admin Portal/i });
    await waitFor(() => expect(submitBtn).toBeEnabled());

    await user.click(submitBtn);

    const emailInput = screen.getByLabelText(/Email Address/i);
    const passwordInput = screen.getByLabelText(/^Password$/i);

    expect(emailInput).toHaveAttribute("aria-invalid", "true");
    expect(passwordInput).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Email address is required.")).toBeInTheDocument();
    expect(screen.getByText("Password is required.")).toBeInTheDocument();

    // Typing an invalid email updates/clears only email error when valid, keeping password error visible
    await user.type(emailInput, "admin@sundargarhwushu.org");
    expect(screen.queryByText("Email address is required.")).not.toBeInTheDocument();
    expect(screen.getByText("Password is required.")).toBeInTheDocument();

    // Toggling password visibility preserves input value and clears password error on typing
    await user.click(screen.getByRole("button", { name: /^Show$/i }));
    expect(passwordInput).toHaveAttribute("type", "text");
    await user.type(passwordInput, "WrongPassword123!");
    expect(screen.queryByText("Password is required.")).not.toBeInTheDocument();
  });

  it("displays invalid email format under email and 401 invalid credentials under password without enumeration", async () => {
    const user = userEvent.setup();
    mockUnauthenticatedFetch();

    render(
      <RouterProvider>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </RouterProvider>,
    );

    const emailInput = await screen.findByLabelText(/Email Address/i);
    const passwordInput = screen.getByLabelText(/^Password$/i);
    const submitBtn = screen.getByRole("button", { name: /Sign In to Admin Portal/i });
    await waitFor(() => expect(submitBtn).toBeEnabled());

    await user.type(emailInput, "not-an-email");
    await user.type(passwordInput, "SomePassword123!");
    await user.click(submitBtn);

    expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();
    expect(emailInput).toHaveAttribute("aria-invalid", "true");
    expect(passwordInput).toHaveAttribute("aria-invalid", "false");

    await user.clear(emailInput);
    await user.type(emailInput, "unknown@sundargarhwushu.org");
    await user.click(submitBtn);

    expect(
      await screen.findByText(/Invalid credentials\. Please verify your email and password\./i),
    ).toBeInTheDocument();
    expect(passwordInput).toHaveAttribute("aria-invalid", "true");
    expect(emailInput).toHaveAttribute("aria-invalid", "false");
  });
});

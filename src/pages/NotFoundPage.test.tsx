import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "../App";
import { SiteFooter } from "../components/SiteFooter";
import { RouterProvider } from "../router";

describe("Admin separation and 404 routing", () => {
  afterEach(() => {
    window.history.pushState(null, "", "/");
  });

  it("renders Page Not Found and a link back to the homepage for unknown routes like /abc", () => {
    window.history.pushState(null, "", "/abc");
    render(<App />);

    expect(screen.getByRole("heading", { name: /Page\s+Not Found/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Back to Homepage/i })).toHaveAttribute("href", "/");
  });

  it("omits Staff Sign-In and Admin Portal links and shows Admin Login -> /login in the public footer", () => {
    render(
      <RouterProvider>
        <SiteFooter pathname="/" shellData={null} />
      </RouterProvider>,
    );

    expect(screen.queryByRole("link", { name: /Staff Sign-In/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Admin Portal/i })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Admin Login/i })).toHaveAttribute("href", "/login");
  });
});

import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { SiteFooter } from "../components/SiteFooter";
import { RouterProvider } from "../router";
import cmsSeed from "../../server/scripts/data/defaultCmsSeed.json";
import { resetPublicCmsCache } from "../services/cmsMapper";
import * as cmsService from "../services/cmsService";

describe("Admin separation and 404 routing", () => {
  beforeEach(() => {
    resetPublicCmsCache();
    vi.spyOn(cmsService, "fetchPublicCms").mockResolvedValue({
      status: "ok",
      one: cmsSeed.one as Record<string, Record<string, unknown>>,
      many: cmsSeed.many as Record<string, Array<Record<string, unknown>>>,
    });
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ status: "error", message: "Not authenticated" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      }),
    );
  });

  afterEach(() => {
    resetPublicCmsCache();
    window.history.pushState(null, "", "/");
    vi.restoreAllMocks();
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

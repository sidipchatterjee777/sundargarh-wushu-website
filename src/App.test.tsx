import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { NAV_ITEMS } from "./router";
import cmsSeed from "../server/scripts/data/defaultCmsSeed.json";
import { resetPublicCmsCache } from "./services/cmsMapper";
import * as cmsService from "./services/cmsService";

describe("App visitor routes, theme toggle, metadata, and auth guard", () => {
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
    window.localStorage.clear();
    document.documentElement.dataset.theme = "";
    vi.restoreAllMocks();
  });

  it("renders all 9 visitor routes with SampleContentBanner and synced page metadata", async () => {
    for (const item of NAV_ITEMS) {
      window.history.pushState(null, "", item.path);
      const { unmount } = render(<App />);

      expect(await screen.findByLabelText("Sample content notice")).toBeInTheDocument();
      expect(screen.getByText(/This site is showing sample content/i)).toBeInTheDocument();
      expect(document.title).toBe(item.title);
      const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      expect(meta?.content).toBe(item.description);

      unmount();
    }
  });

  it("toggles between dark and light themes via the header theme button", async () => {
    const user = userEvent.setup();
    render(<App />);

    const toggleBtn = await screen.findByRole("button", { name: /Switch to light mode/i });
    expect(document.documentElement.dataset.theme).toBe("dark");

    await user.click(toggleBtn);
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(window.localStorage.getItem("sdwa-theme")).toBe("light");

    await user.click(screen.getByRole("button", { name: /Switch to dark mode/i }));
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("redirects unauthenticated /admin visits to the Staff Sign-In page", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ status: "error", message: "Not authenticated" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      }),
    );

    window.history.pushState(null, "", "/admin");
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /Staff & Admin Sign-In/i })).toBeInTheDocument();
    });
  });
});

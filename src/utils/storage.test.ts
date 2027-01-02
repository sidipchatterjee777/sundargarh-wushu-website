import { render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import cmsSeed from "../../server/scripts/data/defaultCmsSeed.json";
import { resetPublicCmsCache } from "../services/cmsMapper";
import * as cmsService from "../services/cmsService";
import { readSetting, saveSetting } from "./storage";

describe("browser storage helpers", () => {
  const originalLocalStorageDescriptor = Object.getOwnPropertyDescriptor(window, "localStorage");

  afterEach(() => {
    if (originalLocalStorageDescriptor) {
      Object.defineProperty(window, "localStorage", originalLocalStorageDescriptor);
    }
    window.history.pushState(null, "", "/");
    document.documentElement.dataset.theme = "";
    vi.restoreAllMocks();
  });

  it("reads and writes settings when localStorage is available", () => {
    expect(saveSetting("sdwa-test-key", "light")).toBe(true);
    expect(readSetting("sdwa-test-key")).toBe("light");
  });

  it("returns safe fallbacks when localStorage is unavailable", () => {
    Object.defineProperty(window, "localStorage", {
      value: undefined,
      configurable: true,
    });

    expect(readSetting("sdwa-theme")).toBeNull();
    expect(saveSetting("sdwa-theme", "light")).toBe(false);
  });

  it("returns safe fallbacks when localStorage throws", () => {
    Object.defineProperty(window, "localStorage", {
      value: {
        getItem: () => {
          throw new Error("SecurityError: storage denied");
        },
        setItem: () => {
          throw new Error("QuotaExceededError");
        },
      },
      configurable: true,
    });

    expect(readSetting("sdwa-theme")).toBeNull();
    expect(saveSetting("sdwa-theme", "light")).toBe(false);
  });

  it("renders the application cleanly when localStorage throws", async () => {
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
    Object.defineProperty(window, "localStorage", {
      get: () => {
        throw new Error("Storage blocked");
      },
      configurable: true,
    });

    render(createElement(App));
    expect(await screen.findByLabelText("Sample content notice")).toBeInTheDocument();
  });
});

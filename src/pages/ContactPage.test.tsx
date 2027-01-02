import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import cmsSeed from "../../server/scripts/data/defaultCmsSeed.json";
import { RouterProvider } from "../router";
import { resetPublicCmsCache } from "../services/cmsMapper";
import * as cmsService from "../services/cmsService";
import { ContactPage } from "./ContactPage";

describe("ContactPage enquiry submission error handling", () => {
  beforeEach(() => {
    resetPublicCmsCache();
    vi.spyOn(cmsService, "fetchPublicCms").mockResolvedValue({
      status: "ok",
      one: cmsSeed.one as Record<string, Record<string, unknown>>,
      many: cmsSeed.many as Record<string, Array<Record<string, unknown>>>,
    });
  });

  afterEach(() => {
    resetPublicCmsCache();
    vi.restoreAllMocks();
  });

  it("displays an alert message and preserves user input when the server returns an error", async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ status: "error", message: "Enquiry service unavailable" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }),
    );

    render(
      <RouterProvider>
        <ContactPage />
      </RouterProvider>,
    );

    const nameInput = await screen.findByLabelText(/Full Name/i);
    const messageInput = screen.getByLabelText(/Message \*/i);

    await user.type(nameInput, "Aarav Pradhan");
    await user.type(messageInput, "Requesting Sector-7 selection trial schedule.");
    await user.click(screen.getByRole("button", { name: /Submit Enquiry/i }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Enquiry service unavailable");
    expect(nameInput).toHaveValue("Aarav Pradhan");
    expect(messageInput).toHaveValue("Requesting Sector-7 selection trial schedule.");
    expect(screen.getByRole("button", { name: /Submit Enquiry/i })).toBeEnabled();
  });

  it("shows a fallback error alert when the network request rejects", async () => {
    const user = userEvent.setup();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("Network down"));

    render(
      <RouterProvider>
        <ContactPage />
      </RouterProvider>,
    );

    await user.type(await screen.findByLabelText(/Full Name/i), "Meera Patel");
    await user.type(screen.getByLabelText(/Message \*/i), "Interested in Taolu.");
    await user.click(screen.getByRole("button", { name: /Submit Enquiry/i }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/We couldn't send your message right now/i);
    expect(alert).not.toHaveTextContent(/4000|Express/i);
  });
});

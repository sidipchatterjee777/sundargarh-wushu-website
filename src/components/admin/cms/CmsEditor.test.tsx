import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CmsWorkspacePanel } from "./CmsWorkspacePanel";

const mockHasPermission = vi.fn<(p: string) => boolean>();
const mockFetchMany = vi.fn();
const mockFetchOne = vi.fn();
const mockCreateItem = vi.fn();
const mockUpdateItem = vi.fn();
const mockDeleteItem = vi.fn();
const mockSaveOne = vi.fn();
const mockFetchUploadStatus = vi.fn();

vi.mock("../../../context/AuthContext", () => ({
  useAuth: () => ({
    hasPermission: mockHasPermission,
  }),
}));

vi.mock("../../../services/cmsService", () => ({
  fetchAdminCmsMany: (k: string) => mockFetchMany(k),
  fetchAdminCmsOne: (k: string) => mockFetchOne(k),
  createAdminCmsItem: (k: string, p: unknown) => mockCreateItem(k, p),
  updateAdminCmsItem: (k: string, id: string, p: unknown) => mockUpdateItem(k, id, p),
  deleteAdminCmsItem: (k: string, id: string) => mockDeleteItem(k, id),
  saveAdminCmsOne: (k: string, d: unknown) => mockSaveOne(k, d),
  fetchUploadStatus: () => mockFetchUploadStatus(),
}));

describe("CmsWorkspacePanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchUploadStatus.mockResolvedValue({
      status: "ok",
      provider: "cloudinary",
      configured: false,
      allowedTypes: ["image/jpeg", "image/png", "image/webp"],
      maxBytes: 5242880,
      message: "Not configured",
    });
  });

  it("lets permitted editors edit, hide, and delete news items with inline confirmation", async () => {
    const user = userEvent.setup();
    mockHasPermission.mockImplementation((p) =>
      ["news.view", "news.create", "news.edit", "news.hide", "news.delete"].includes(p),
    );
    mockFetchMany.mockResolvedValue({
      status: "ok",
      resource: "news",
      kind: "many",
      items: [
        {
          itemId: "news-1",
          order: 0,
          isHidden: false,
          data: {
            id: "news-1",
            title: "District Trials Circular",
            date: "02 Oct 2026",
            category: "circulars",
            tag: "Official",
            excerpt: "Summary line",
            body: ["Paragraph one"],
            sourceNote: "SDWA",
            image: "asset:wushuHero",
            verified: false,
          },
        },
      ],
    });
    mockUpdateItem.mockResolvedValue({ status: "ok", resource: "news", item: {} });
    mockDeleteItem.mockResolvedValue({ status: "ok", message: "Deleted" });

    render(<CmsWorkspacePanel initialSectionKey="news" />);

    expect(await screen.findByText("District Trials Circular")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Hide" }));
    await waitFor(() =>
      expect(mockUpdateItem).toHaveBeenCalledWith("news", "news-1", { isHidden: true }),
    );

    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(mockDeleteItem).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Confirm Delete" }));
    await waitFor(() => expect(mockDeleteItem).toHaveBeenCalledWith("news", "news-1"));
  });

  it("omits protected member role and verified fields when editing without field permissions", async () => {
    const user = userEvent.setup();
    mockHasPermission.mockImplementation((p) =>
      ["members.view", "members.edit"].includes(p),
    );
    mockFetchMany.mockResolvedValue({
      status: "ok",
      resource: "members",
      kind: "many",
      items: [
        {
          itemId: "member-1",
          order: 0,
          isHidden: false,
          data: {
            id: "member-1",
            category: "Executive",
            name: "District President",
            role: "President",
            verified: true,
            note: "Initial note",
          },
        },
      ],
    });
    mockUpdateItem.mockResolvedValue({ status: "ok", resource: "members", item: {} });

    render(<CmsWorkspacePanel initialSectionKey="members" />);
    await user.click(await screen.findByRole("button", { name: "Edit" }));

    expect(screen.getByLabelText(/Official Designation/i)).toBeDisabled();
    expect(screen.getByLabelText(/Verified Official Record/i)).toBeDisabled();

    const noteInput = screen.getByLabelText(/^Note/i);
    await user.clear(noteInput);
    await user.type(noteInput, "Updated note");
    await user.click(screen.getByRole("button", { name: "Save Changes" }));

    await waitFor(() => expect(mockUpdateItem).toHaveBeenCalled());
    const savedPayload = mockUpdateItem.mock.calls[0][2] as { data: Record<string, unknown> };
    expect(savedPayload.data.note).toBe("Updated note");
    expect("role" in savedPayload.data).toBe(false);
    expect("verified" in savedPayload.data).toBe(false);
  });

  it("edits singleton ticker configuration", async () => {
    const user = userEvent.setup();
    mockHasPermission.mockImplementation((p) => ["ticker.view", "ticker.edit"].includes(p));
    mockFetchOne.mockResolvedValue({
      status: "ok",
      resource: "ticker",
      kind: "one",
      data: { enabled: true, badge: "SDWA Bulletins", extraAnnouncements: ["Notice 1"] },
    });
    mockSaveOne.mockResolvedValue({ status: "ok", resource: "ticker", kind: "one", data: {} });

    render(<CmsWorkspacePanel initialSectionKey="ticker" />);
    const badgeInput = await screen.findByLabelText(/Badge Label/i);
    await user.clear(badgeInput);
    await user.type(badgeInput, "Live Notices");
    await user.click(screen.getByRole("button", { name: "Save Changes" }));

    await waitFor(() =>
      expect(mockSaveOne).toHaveBeenCalledWith("ticker", {
        enabled: true,
        badge: "Live Notices",
        extraAnnouncements: ["Notice 1"],
      }),
    );
  });
});

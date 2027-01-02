import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EnquiryInboxPanel } from "./EnquiryInboxPanel";

const mockHasPermission = vi.fn<(p: string) => boolean>();
const mockFetchMessages = vi.fn();
const mockDeleteMessage = vi.fn();

vi.mock("../../../context/AuthContext", () => ({
  useAuth: () => ({
    hasPermission: mockHasPermission,
  }),
}));

vi.mock("../../../services/contactService", () => ({
  fetchContactMessages: () => mockFetchMessages(),
  deleteContactMessageRequest: (id: string) => mockDeleteMessage(id),
}));

const sampleMessages = [
  {
    id: "msg-old",
    name: "Older Parent",
    phone: "+91-90000-00001",
    email: "old@example.com",
    block: "Panposh",
    topic: "Training & Dojo Admission",
    message: "Asking about timings.",
    createdAt: "2026-12-10T10:00:00.000Z",
  },
  {
    id: "msg-new",
    name: "Newest Athlete",
    phone: "+91-90000-00002",
    email: "new@example.com",
    block: "Rourkela",
    topic: "District Trials",
    message: "Need medical fitness form details.",
    createdAt: "2026-12-20T10:00:00.000Z",
  },
];

describe("EnquiryInboxPanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders newest-first, hides restricted contact fields, and hides delete without messages.delete", async () => {
    mockHasPermission.mockImplementation((perm) => perm === "messages.view");
    mockFetchMessages.mockResolvedValue({ status: "ok", messages: sampleMessages });

    render(<EnquiryInboxPanel />);

    expect(
      (await screen.findAllByText("Need medical fitness form details.")).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText("Phone restricted").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Email restricted").length).toBeGreaterThan(0);
    expect(screen.queryByText("+91-90000-00002")).not.toBeInTheDocument();
    expect(screen.queryByText("new@example.com")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete Enquiry" })).not.toBeInTheDocument();

    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Newest Athlete");
    expect(items[1]).toHaveTextContent("Older Parent");
  });

  it("reveals contact PII when permitted and deletes only after confirmation", async () => {
    const user = userEvent.setup();
    mockHasPermission.mockImplementation((perm) =>
      [
        "messages.view",
        "messages.delete",
        "messages.field.phone.view",
        "messages.field.email.view",
      ].includes(perm),
    );
    mockFetchMessages.mockResolvedValue({ status: "ok", messages: sampleMessages });
    mockDeleteMessage.mockResolvedValue({ status: "ok", message: "Enquiry deleted successfully" });

    render(<EnquiryInboxPanel />);

    expect(await screen.findByText("+91-90000-00002")).toBeInTheDocument();
    expect(screen.getByText("new@example.com")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Delete Enquiry" }));
    expect(mockDeleteMessage).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Confirm Delete" }));
    await waitFor(() => expect(mockDeleteMessage).toHaveBeenCalledWith("msg-new"));
    expect(await screen.findByText("Enquiry deleted.")).toBeInTheDocument();
  });

  it("renders error state with retry and empty state cleanly", async () => {
    mockHasPermission.mockImplementation((perm) => perm === "messages.view");
    mockFetchMessages.mockRejectedValueOnce(new Error("Network unavailable"));
    mockFetchMessages.mockResolvedValueOnce({ status: "ok", messages: [] });

    const user = userEvent.setup();
    render(<EnquiryInboxPanel />);

    expect(await screen.findByText("Network unavailable")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("No enquiries found")).toBeInTheDocument();
  });
});

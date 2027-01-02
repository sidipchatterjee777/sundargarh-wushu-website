import React, { useMemo, useState } from "react";
import { Icon } from "../../Icons";
import { useAuth } from "../../../context/AuthContext";
import { useAsyncData } from "../../../hooks/useAsyncData";
import {
  deleteContactMessageRequest,
  fetchContactMessages,
  type AdminContactMessage,
} from "../../../services/contactService";

function formatEnquiryDate(value?: string): string {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const EnquiryInboxPanel: React.FC = () => {
  const { hasPermission } = useAuth();
  const canDelete = hasPermission("messages.delete");
  const canViewPhone = hasPermission("messages.field.phone.view");
  const canViewEmail = hasPermission("messages.field.email.view");

  const { data, isLoading, error, retry } = useAsyncData(fetchContactMessages);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [removedIds, setRemovedIds] = useState<Set<string>>(() => new Set());

  const messages = useMemo<AdminContactMessage[]>(() => {
    const raw = data?.messages ?? [];
    const active = raw.filter((item) => !removedIds.has(item.id));
    const sorted = [...active].sort((a, b) => {
      const tA = new Date(a.createdAt).getTime();
      const tB = new Date(b.createdAt).getTime();
      return (Number.isFinite(tB) ? tB : 0) - (Number.isFinite(tA) ? tA : 0);
    });
    const q = search.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.block.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q),
    );
  }, [data, removedIds, search]);

  const selectedMessage = useMemo(
    () => messages.find((m) => m.id === selectedId) ?? messages[0] ?? null,
    [messages, selectedId],
  );

  const handleRefresh = () => {
    setActionError(null);
    setActionNotice(null);
    setConfirmDeleteId(null);
    setRemovedIds(new Set());
    retry();
  };

  const handleConfirmDelete = async (id: string) => {
    if (!canDelete || deletingId) return;
    setDeletingId(id);
    setActionError(null);
    setActionNotice(null);
    try {
      await deleteContactMessageRequest(id);
      setRemovedIds((prev) => new Set(prev).add(id));
      setConfirmDeleteId(null);
      if (selectedId === id) setSelectedId(null);
      setActionNotice("Enquiry deleted.");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not delete enquiry.");
    } finally {
      setDeletingId(null);
    }
  };

  const renderContactMeta = (item: AdminContactMessage) => {
    const phoneVisible = canViewPhone && !item.restrictedFields?.includes("phone") && item.phone;
    const emailVisible = canViewEmail && !item.restrictedFields?.includes("email") && item.email;
    const restrictedNote = !canViewPhone && !canViewEmail;

    return (
      <div className="flex flex-wrap gap-3 text-xs text-[var(--muted)]">
        {canViewPhone ? (
          <span className="inline-flex items-center gap-1.5">
            <Icon name="phone" size={13} />
            <span>{phoneVisible ? item.phone : "Not provided"}</span>
          </span>
        ) : (
          <span className="rounded-full border border-[var(--line)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
            Phone restricted
          </span>
        )}
        {canViewEmail ? (
          <span className="inline-flex items-center gap-1.5">
            <Icon name="mail" size={13} />
            <span>{emailVisible ? item.email : "Not provided"}</span>
          </span>
        ) : (
          <span className="rounded-full border border-[var(--line)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
            Email restricted
          </span>
        )}
        {restrictedNote && (
          <span className="sr-only">Contact details are restricted for your role.</span>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="sdwa-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Secretariat Enquiry Desk
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
              Review inbound visitor submissions newest-first. Contact details appear only when
              authorised for your role.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, block, or topic..."
              aria-label="Search enquiries"
              className="rounded-xl border border-[var(--line)] bg-[var(--ink-soft)] px-3.5 py-2 text-xs sm:text-sm text-[var(--text-main)] focus:outline-none focus:border-[var(--gold)]"
            />
            <button type="button" onClick={handleRefresh} className="btn-mini">
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {actionError && (
          <div
            role="alert"
            className="rounded-xl border border-[var(--red)]/50 bg-[var(--red)]/10 px-4 py-3 text-xs sm:text-sm font-semibold text-[var(--text-main)]"
          >
            {actionError}
          </div>
        )}
        {actionNotice && (
          <div
            role="status"
            className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[var(--text-main)]"
          >
            {actionNotice}
          </div>
        )}
      </div>

      {isLoading && !data && (
        <div className="sdwa-card p-8 text-center text-sm text-[var(--muted)]">
          Loading visitor enquiries...
        </div>
      )}

      {error && (
        <div className="sdwa-card p-6 space-y-3" role="alert">
          <p className="text-sm font-semibold text-[var(--text-main)]">{error}</p>
          <button type="button" onClick={handleRefresh} className="btn-mini">
            <span>Try again</span>
          </button>
        </div>
      )}

      {!isLoading && !error && messages.length === 0 && (
        <div className="sdwa-card p-8 text-center space-y-2">
          <p className="text-base font-bold text-[var(--text-main)]">No enquiries found</p>
          <p className="text-xs sm:text-sm text-[var(--muted)]">
            {search.trim()
              ? "Try clearing your search filter."
              : "New submissions from the public Contact page will appear here."}
          </p>
        </div>
      )}

      {!error && messages.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <ul className="lg:col-span-5 space-y-3" aria-label="Visitor enquiries">
            {messages.map((item) => {
              const isSelected = selectedMessage?.id === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(item.id);
                      setConfirmDeleteId(null);
                    }}
                    className={`sdwa-card w-full text-left p-4 space-y-2 transition ${
                      isSelected ? "border-[var(--gold)]" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-extrabold text-sm text-[var(--text-main)]">
                        {item.name}
                      </span>
                      <span className="text-[11px] text-[var(--muted)] whitespace-nowrap">
                        {formatEnquiryDate(item.createdAt)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-[var(--line)] px-2 py-0.5 text-[10px] font-bold text-[var(--text-soft)]">
                        {item.block}
                      </span>
                      <span className="rounded-full border border-[var(--gold)]/35 bg-[var(--gold)]/10 px-2 py-0.5 text-[10px] font-bold text-[var(--gold-text)]">
                        {item.topic}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--muted)] line-clamp-2">{item.message}</p>
                  </button>
                </li>
              );
            })}
          </ul>

          {selectedMessage && (
            <article className="lg:col-span-7 sdwa-card p-6 space-y-5 h-fit">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[var(--line)] pb-4">
                <div className="space-y-1.5">
                  <h3 className="text-xl font-extrabold text-[var(--text-main)]">
                    {selectedMessage.name}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full border border-[var(--line)] px-2.5 py-0.5 font-bold text-[var(--text-soft)]">
                      {selectedMessage.block}
                    </span>
                    <span className="rounded-full border border-[var(--gold)]/35 bg-[var(--gold)]/10 px-2.5 py-0.5 font-bold text-[var(--gold-text)]">
                      {selectedMessage.topic}
                    </span>
                    <span className="text-[var(--muted)]">
                      {formatEnquiryDate(selectedMessage.createdAt)}
                    </span>
                  </div>
                </div>
                <span className="text-[11px] font-mono text-[var(--muted)]">
                  Ref: {selectedMessage.id}
                </span>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                  Contact Information
                </h4>
                {renderContactMeta(selectedMessage)}
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                  Enquiry Message
                </h4>
                <p className="text-sm text-[var(--text-soft)] leading-relaxed whitespace-pre-wrap">
                  {selectedMessage.message}
                </p>
              </div>

              {canDelete && (
                <div className="pt-4 border-t border-[var(--line)] flex flex-wrap items-center justify-end gap-3">
                  {confirmDeleteId === selectedMessage.id ? (
                    <>
                      <span className="text-xs font-semibold text-[var(--text-soft)]">
                        Delete this visitor enquiry? This cannot be undone.
                      </span>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={deletingId === selectedMessage.id}
                        className="btn-mini"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleConfirmDelete(selectedMessage.id)}
                        disabled={deletingId === selectedMessage.id}
                        className="btn-primary"
                      >
                        {deletingId === selectedMessage.id ? "Deleting..." : "Confirm Delete"}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedMessage.id)}
                      className="btn-mini"
                    >
                      Delete Enquiry
                    </button>
                  )}
                </div>
              )}
            </article>
          )}
        </div>
      )}
    </div>
  );
};

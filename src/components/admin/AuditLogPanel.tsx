import React, { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { ApiError } from "../../lib/api";
import { fetchAuditLogs } from "../../services/rbacService";
import type { AuditLogRecord } from "../../types/rbac";
import { Icon } from "../Icons";

export const AuditLogPanel: React.FC = () => {
  const { hasPermission } = useAuth();
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [actionFilter, setActionFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const canExport = hasPermission("audit.export");

  const loadLogs = useCallback(async (actionVal = "", statusVal = "") => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetchAuditLogs({
        action: actionVal,
        status: statusVal,
        limit: 100,
      });
      setLogs(res.logs);
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : "Failed to load audit logs.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchAuditLogs({ limit: 100 })
      .then((res) => {
        if (!cancelled) setLogs(res.logs);
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMessage(err instanceof ApiError ? err.message : "Failed to load audit logs.");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleFilterSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void loadLogs(actionFilter, statusFilter);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(logs, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sdwa-audit-logs-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="sdwa-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight">Security &amp; RBAC Audit Logs</h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
            Scoped trail of role changes, permission grants/revocations, user provisioning, org
            updates, and denied authorization attempts.
          </p>
        </div>

        <form onSubmit={handleFilterSubmit} className="flex flex-wrap items-center gap-2">
          <input
            id="audit-action-filter"
            name="action"
            type="search"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            placeholder="Filter action (e.g. role.)"
            aria-label="Filter audit logs by action"
            className="sdwa-input sm:w-48"
          />
          <select
            id="audit-status-filter"
            name="status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter audit logs by status"
            className="sdwa-input sm:w-36"
          >
            <option value="">All Statuses</option>
            <option value="success">Success</option>
            <option value="denied">Denied</option>
            <option value="failure">Failure</option>
          </select>
          <button type="submit" disabled={isLoading} className="btn-ghost">
            <span>Apply</span>
          </button>
          {canExport && logs.length > 0 && (
            <button type="button" onClick={handleExportJson} className="btn-mini">
              <span>Export JSON</span>
            </button>
          )}
        </form>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="sdwa-alert-error rounded-xl border px-4 py-3 text-xs sm:text-sm font-semibold flex items-start gap-2.5"
        >
          <Icon name="info" size={16} className="shrink-0 mt-0.5 sdwa-alert-error-icon" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="sdwa-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-[var(--muted)]">Loading audit trail...</div>
        ) : logs.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--muted)]">
            No audit events recorded for the current filter and scope.
          </div>
        ) : (
          <div className="divide-y divide-[var(--line)]">
            {logs.map((entry) => (
              <div
                key={entry.id}
                className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="text-xs font-extrabold text-[var(--gold-text)]">
                      {entry.action}
                    </code>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                        entry.status === "success"
                          ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                          : "border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-text)]"
                      }`}
                    >
                      {entry.status}
                    </span>
                    <span className="text-xs font-bold text-[var(--text-main)]">
                      {entry.targetType}: {entry.targetLabel || entry.targetId || "—"}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--muted)] flex flex-wrap gap-x-4 gap-y-1">
                    <span>
                      Actor: <strong>{entry.actorName}</strong>
                      {entry.actorRole ? ` (${entry.actorRole})` : ""}
                    </span>
                    <span>{new Date(entry.createdAt).toLocaleString()}</span>
                  </div>
                </div>
                {Object.keys(entry.details ?? {}).length > 0 && (
                  <div className="space-y-1 max-w-lg text-[10px] text-[var(--text-soft)]">
                    {entry.details.previousValue !== undefined && (
                      <code className="block rounded-lg border border-[var(--line)] bg-white/[0.02] px-2.5 py-1 overflow-x-auto">
                        Prev: {JSON.stringify(entry.details.previousValue)}
                      </code>
                    )}
                    {entry.details.newValue !== undefined && (
                      <code className="block rounded-lg border border-[var(--gold)]/35 bg-[var(--gold)]/5 px-2.5 py-1 overflow-x-auto">
                        New: {JSON.stringify(entry.details.newValue)}
                      </code>
                    )}
                    {entry.details.previousValue === undefined &&
                      entry.details.newValue === undefined && (
                        <code className="block rounded-lg border border-[var(--line)] bg-white/[0.03] px-2.5 py-1.5 overflow-x-auto">
                          {JSON.stringify(entry.details)}
                        </code>
                      )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

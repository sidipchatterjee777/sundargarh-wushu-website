import React, { useCallback, useMemo, useState } from "react";
import type { CmsSectionSchema } from "../../../data/cmsSchemas";
import { useAuth } from "../../../context/AuthContext";
import { useAsyncData } from "../../../hooks/useAsyncData";
import {
  createAdminCmsItem,
  deleteAdminCmsItem,
  fetchAdminCmsMany,
  updateAdminCmsItem,
  type AdminCmsItem,
} from "../../../services/cmsService";
import { CmsItemForm } from "./CmsItemForm";

interface CmsListPanelProps {
  schema: CmsSectionSchema;
  uploadNotice?: string | null;
}

export const CmsListPanel: React.FC<CmsListPanelProps> = ({ schema, uploadNotice }) => {
  const { hasPermission } = useAuth();
  const canCreate = hasPermission(`${schema.key}.create`);
  const canEdit = hasPermission(`${schema.key}.edit`);
  const canHide = hasPermission(`${schema.key}.hide`);
  const canDelete = hasPermission(`${schema.key}.delete`);

  const loadItems = useCallback(() => fetchAdminCmsMany(schema.key), [schema.key]);
  const { data, isLoading, error, retry } = useAsyncData(loadItems);
  const [search, setSearch] = useState("");
  const [editingItem, setEditingItem] = useState<AdminCmsItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const items = useMemo(() => {
    const raw = data?.items ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return raw;
    return raw.filter((item) => {
      const p = String(item.data[schema.primaryField] ?? "").toLowerCase();
      const s = schema.secondaryField
        ? String(item.data[schema.secondaryField] ?? "").toLowerCase()
        : "";
      return p.includes(q) || s.includes(q) || item.itemId.toLowerCase().includes(q);
    });
  }, [data, schema.primaryField, schema.secondaryField, search]);

  const handleToggleHidden = async (item: AdminCmsItem) => {
    if (!canHide || busyId) return;
    setBusyId(item.itemId);
    setActionError(null);
    setNotice(null);
    try {
      await updateAdminCmsItem(schema.key, item.itemId, { isHidden: !item.isHidden });
      setNotice(item.isHidden ? "Item is now visible on the public website." : "Item hidden.");
      retry();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not update visibility.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (itemId: string) => {
    if (!canDelete || busyId) return;
    setBusyId(itemId);
    setActionError(null);
    setNotice(null);
    try {
      await deleteAdminCmsItem(schema.key, itemId);
      setConfirmDeleteId(null);
      if (editingItem?.itemId === itemId) setEditingItem(null);
      setNotice("Item deleted.");
      retry();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not delete item.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-[var(--text-main)]">{schema.label}</h3>
          <p className="text-xs text-[var(--muted)]">{schema.description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            id={`cms-search-${schema.key}`}
            name={`cmsSearch-${schema.key}`}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${schema.label.toLowerCase()}...`}
            aria-label={`Search ${schema.label}`}
            className="min-w-[220px] rounded-xl border border-[var(--line)] bg-[var(--ink-soft)] px-3 py-2 text-xs text-[var(--text-main)]"
          />
          {canCreate && !isCreating && (
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setIsCreating(true);
                setNotice(null);
                setActionError(null);
              }}
              className="btn-primary text-xs"
            >
              Add New
            </button>
          )}
        </div>
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--red)]/50 bg-[var(--red)]/10 px-4 py-2.5 text-xs font-semibold text-[var(--text-main)]"
        >
          {actionError}
        </div>
      )}
      {notice && (
        <div
          role="status"
          className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-[var(--text-main)]"
        >
          {notice}
        </div>
      )}

      {isCreating && (
        <div className="sdwa-card p-5 space-y-3 border-[var(--gold)]/60">
          <h4 className="text-sm font-extrabold text-[var(--gold-text)]">New {schema.label}</h4>
          <CmsItemForm
            schema={schema}
            initialData={{}}
            isNew
            canHide={canHide}
            canSave={canCreate}
            uploadNotice={uploadNotice}
            onCancel={() => setIsCreating(false)}
            onSave={async (payload) => {
              await createAdminCmsItem(schema.key, payload);
              setIsCreating(false);
              setNotice("Item created.");
              retry();
            }}
          />
        </div>
      )}

      {editingItem && (
        <div className="sdwa-card p-5 space-y-3 border-[var(--gold)]/60">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-extrabold text-[var(--gold-text)]">
              Editing: {String(editingItem.data[schema.primaryField] ?? editingItem.itemId)}
            </h4>
            <code className="text-[11px] text-[var(--muted)]">{editingItem.itemId}</code>
          </div>
          <CmsItemForm
            key={editingItem.itemId}
            schema={schema}
            initialData={editingItem.data}
            isHidden={editingItem.isHidden}
            canHide={canHide}
            canSave={canEdit}
            uploadNotice={uploadNotice}
            onCancel={() => setEditingItem(null)}
            onSave={async (payload) => {
              await updateAdminCmsItem(schema.key, editingItem.itemId, payload);
              setEditingItem(null);
              setNotice("Changes saved.");
              retry();
            }}
          />
        </div>
      )}

      {isLoading && !data && (
        <div className="sdwa-card p-6 text-center text-xs text-[var(--muted)]">
          Loading {schema.label.toLowerCase()}...
        </div>
      )}
      {error && (
        <div role="alert" className="sdwa-card p-5 space-y-2">
          <p className="text-xs font-semibold text-[var(--text-main)]">{error}</p>
          <button type="button" onClick={retry} className="btn-mini">
            Try again
          </button>
        </div>
      )}

      {!isLoading && !error && items.length === 0 && (
        <div className="sdwa-card p-6 text-center text-xs text-[var(--muted)]">
          No {schema.label.toLowerCase()} found.
        </div>
      )}

      {!error && items.length > 0 && (
        <div className="space-y-2.5">
          {items.map((item) => {
            const primary = String(item.data[schema.primaryField] ?? item.itemId);
            const secondary = schema.secondaryField
              ? String(item.data[schema.secondaryField] ?? "")
              : "";
            return (
              <div
                key={item.itemId}
                className="sdwa-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-[var(--text-main)] truncate">
                      {primary}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                        item.isHidden
                          ? "border-[var(--line)] text-[var(--muted)]"
                          : "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                      }`}
                    >
                      {item.isHidden ? "Hidden" : "Shown"}
                    </span>
                    {Boolean(item.data.verified) && (
                      <span className="verified-pill">Verified</span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--muted)]">
                    {secondary && <span>{secondary}</span>}
                    <code>{item.itemId}</code>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsCreating(false);
                        setEditingItem(item);
                        setConfirmDeleteId(null);
                      }}
                      className="btn-mini"
                    >
                      Edit
                    </button>
                  )}
                  {canHide && (
                    <button
                      type="button"
                      disabled={busyId === item.itemId}
                      onClick={() => handleToggleHidden(item)}
                      className="btn-mini"
                    >
                      {item.isHidden ? "Show" : "Hide"}
                    </button>
                  )}
                  {canDelete &&
                    (confirmDeleteId === item.itemId ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="btn-mini"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={busyId === item.itemId}
                          onClick={() => handleDelete(item.itemId)}
                          className="btn-primary text-xs"
                        >
                          Confirm Delete
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.itemId)}
                        className="btn-mini"
                      >
                        Delete
                      </button>
                    ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

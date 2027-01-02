import React, { useMemo, useState } from "react";
import { FormFieldError } from "../../FormFieldError";
import type { CmsFieldSchema, CmsSectionSchema } from "../../../data/cmsSchemas";
import { useAuth } from "../../../context/AuthContext";

interface CmsItemFormProps {
  schema: CmsSectionSchema;
  initialData: Record<string, unknown>;
  isNew?: boolean;
  isHidden?: boolean;
  canHide?: boolean;
  canSave: boolean;
  uploadNotice?: string | null;
  onSave: (payload: { data: Record<string, unknown>; isHidden?: boolean }) => Promise<void>;
  onCancel?: () => void;
}

function toInputString(field: CmsFieldSchema, raw: unknown): string {
  if (field.type === "list") {
    return Array.isArray(raw) ? raw.map((x) => String(x)).join("\n") : "";
  }
  if (raw === null || raw === undefined) return "";
  return String(raw);
}

export const CmsItemForm: React.FC<CmsItemFormProps> = ({
  schema,
  initialData,
  isNew = false,
  isHidden: initialHidden = false,
  canHide = false,
  canSave,
  uploadNotice,
  onSave,
  onCancel,
}) => {
  const { hasPermission } = useAuth();
  const [draft, setDraft] = useState<Record<string, unknown>>(() => {
    const seeded: Record<string, unknown> = {};
    for (const f of schema.fields) {
      if (f.type === "boolean") {
        seeded[f.name] = Boolean(initialData[f.name]);
      } else if (f.type === "number") {
        seeded[f.name] = initialData[f.name] ?? "";
      } else {
        seeded[f.name] = toInputString(f, initialData[f.name]);
      }
    }
    return seeded;
  });
  const [isHidden, setIsHidden] = useState<boolean>(initialHidden);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const lockedFieldNames = useMemo(() => {
    const locked = new Set<string>();
    for (const f of schema.fields) {
      if (f.editPermission && !hasPermission(f.editPermission)) {
        locked.add(f.name);
      }
      if (f.approvePermission && !hasPermission(f.approvePermission)) {
        locked.add(f.name);
      }
    }
    return locked;
  }, [hasPermission, schema.fields]);

  const setField = (name: string, value: unknown) => {
    setDraft((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave || isSaving) return;
    setFormError(null);

    const errors: Record<string, string> = {};
    const payloadData: Record<string, unknown> = {};

    for (const f of schema.fields) {
      // Omit locked fields so backend merge strictly preserves stored DB values.
      if (lockedFieldNames.has(f.name)) continue;

      const rawVal = draft[f.name];
      if (f.type === "boolean") {
        payloadData[f.name] = Boolean(rawVal);
        continue;
      }
      if (f.type === "number") {
        const str = String(rawVal ?? "").trim();
        if (f.required && !str) {
          errors[f.name] = `${f.label} is required.`;
          continue;
        }
        if (str) {
          const num = Number(str);
          if (!Number.isFinite(num)) {
            errors[f.name] = `Enter a valid number for ${f.label}.`;
            continue;
          }
          payloadData[f.name] = num;
        }
        continue;
      }
      if (f.type === "list") {
        const lines = String(rawVal ?? "")
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);
        if (f.required && lines.length === 0) {
          errors[f.name] = `Add at least one line for ${f.label}.`;
          continue;
        }
        if (f.maxLength && lines.join("\n").length > f.maxLength) {
          errors[f.name] = `${f.label} exceeds ${f.maxLength} characters.`;
          continue;
        }
        payloadData[f.name] = lines;
        continue;
      }

      const str = String(rawVal ?? "").trim();
      if (f.required && !str) {
        errors[f.name] = `${f.label} is required.`;
        continue;
      }
      if (f.maxLength && str.length > f.maxLength) {
        errors[f.name] = `${f.label} must be ${f.maxLength} characters or fewer.`;
        continue;
      }
      if (f.type === "url" && str && !/^https:\/\/\S+$/i.test(str)) {
        errors[f.name] = "URL must start with https://";
        continue;
      }
      if (f.type === "date" && str && !/^\d{4}-\d{2}-\d{2}$/.test(str)) {
        errors[f.name] = "Use YYYY-MM-DD format.";
        continue;
      }
      payloadData[f.name] = str;
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSaving(true);
    try {
      await onSave({
        data: payloadData,
        ...(schema.kind === "many" && canHide ? { isHidden } : {}),
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save changes.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--red)]/50 bg-[var(--red)]/10 px-4 py-3 text-xs sm:text-sm font-semibold text-[var(--text-main)]"
        >
          {formError}
        </div>
      )}

      {schema.fields.some((f) => f.type === "image") && uploadNotice && (
        <p className="rounded-xl border border-[var(--line)] bg-[var(--ink-soft)] px-3.5 py-2 text-xs text-[var(--muted)]">
          {uploadNotice}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {schema.fields.map((field) => {
          const isLocked = lockedFieldNames.has(field.name) || !canSave;
          const fieldId = `cms-${schema.key}-${field.name}`;
          const isWide = field.type === "textarea" || field.type === "list";

          if (field.type === "boolean") {
            return (
              <div
                key={field.name}
                className="flex flex-col justify-center gap-1 rounded-xl border border-[var(--line)] bg-[var(--ink-soft)] px-3.5 py-2.5"
              >
                <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-[var(--text-main)]">
                  <input
                    id={fieldId}
                    type="checkbox"
                    checked={Boolean(draft[field.name])}
                    disabled={isLocked}
                    onChange={(e) => setField(field.name, e.target.checked)}
                    className="h-4 w-4 accent-[var(--gold)]"
                  />
                  <span>{field.label}</span>
                  {isLocked && (
                    <span className="rounded-full border border-[var(--line)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--muted)]">
                      Protected
                    </span>
                  )}
                </label>
                {field.hint && (
                  <span className="text-[11px] text-[var(--muted)]">{field.hint}</span>
                )}
              </div>
            );
          }

          return (
            <div key={field.name} className={`space-y-1.5 ${isWide ? "md:col-span-2" : ""}`}>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={fieldId}
                  className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-soft)]"
                >
                  {field.label}
                  {field.required && <span className="text-[var(--gold-text)]"> *</span>}
                </label>
                {isLocked && (
                  <span className="rounded-full border border-[var(--line)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--muted)]">
                    Read-only
                  </span>
                )}
              </div>

              {field.type === "select" ? (
                <select
                  id={fieldId}
                  value={String(draft[field.name] ?? "")}
                  disabled={isLocked}
                  onChange={(e) => setField(field.name, e.target.value)}
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--ink-soft)] px-3.5 py-2.5 text-sm text-[var(--text-main)] disabled:opacity-60"
                >
                  <option value="">Select {field.label}...</option>
                  {(field.options ?? []).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : isWide ? (
                <textarea
                  id={fieldId}
                  rows={field.type === "list" ? 4 : 3}
                  value={String(draft[field.name] ?? "")}
                  disabled={isLocked}
                  placeholder={field.placeholder}
                  onChange={(e) => setField(field.name, e.target.value)}
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--ink-soft)] px-3.5 py-2.5 text-sm text-[var(--text-main)] disabled:opacity-60"
                />
              ) : (
                <input
                  id={fieldId}
                  type={
                    field.type === "number"
                      ? "number"
                      : field.type === "date"
                        ? "date"
                        : field.type === "url"
                          ? "url"
                          : "text"
                  }
                  value={String(draft[field.name] ?? "")}
                  disabled={isLocked}
                  placeholder={field.placeholder}
                  onChange={(e) => setField(field.name, e.target.value)}
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--ink-soft)] px-3.5 py-2.5 text-sm text-[var(--text-main)] disabled:opacity-60"
                />
              )}

              {field.hint && !fieldErrors[field.name] && (
                <p className="text-[11px] text-[var(--muted)]">{field.hint}</p>
              )}
              <FormFieldError id={`${fieldId}-error`} message={fieldErrors[field.name]} />
            </div>
          );
        })}

        {schema.kind === "many" && canHide && (
          <div className="md:col-span-2">
            <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-[var(--text-main)]">
              <input
                type="checkbox"
                checked={isHidden}
                onChange={(e) => setIsHidden(e.target.checked)}
                className="h-4 w-4 accent-[var(--gold)]"
              />
              <span>Keep hidden from public website (draft mode)</span>
            </label>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-[var(--line)]">
        {onCancel && (
          <button type="button" onClick={onCancel} disabled={isSaving} className="btn-mini">
            Cancel
          </button>
        )}
        {canSave && (
          <button type="submit" disabled={isSaving} className="btn-primary disabled:opacity-60">
            {isSaving ? "Saving..." : isNew ? `Add ${schema.label}` : "Save Changes"}
          </button>
        )}
      </div>
    </form>
  );
};

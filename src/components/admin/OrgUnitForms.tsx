import React, { useState } from "react";
import { ApiError } from "../../lib/api";
import { createOrgUnitRequest, updateOrgUnitRequest } from "../../services/rbacService";
import type { OrgUnitRecord, OrgUnitType } from "../../types/rbac";
import { FormFieldError } from "../FormFieldError";
import { Icon } from "../Icons";

interface CreateOrgUnitFormProps {
  units: OrgUnitRecord[];
  onCreated: (unit: OrgUnitRecord) => void;
  onError: (msg: string | null) => void;
}

export const CreateOrgUnitForm: React.FC<CreateOrgUnitFormProps> = ({
  units,
  onCreated,
  onError,
}) => {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [type, setType] = useState<OrgUnitType>("block");
  const [parentId, setParentId] = useState(() => units[0]?.id ?? "");
  const [description, setDescription] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const effectiveParentId =
    parentId && units.some((u) => u.id === parentId) ? parentId : (units[0]?.id ?? "");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;
    onError(null);

    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Organisation unit name is required.";
    if (!/^[A-Z0-9][A-Z0-9_-]{1,31}$/.test(code.trim().toUpperCase())) {
      errs.code = "Code must be 2–32 characters (A–Z, 0–9, - or _).";
    }
    if (!effectiveParentId) errs.parentId = "Please select a parent organisation unit.";
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      return;
    }

    setIsSaving(true);
    try {
      const res = await createOrgUnitRequest({
        name: name.trim(),
        code: code.trim().toUpperCase(),
        type,
        parentId: effectiveParentId,
        description: description.trim(),
      });
      setName("");
      setCode("");
      setDescription("");
      setFieldErrors({});
      onCreated(res.orgUnit);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
          setFieldErrors(err.fieldErrors);
        } else {
          onError(err.message);
        }
      } else {
        onError("Failed to create organisation unit.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="sdwa-card p-6 space-y-4">
      <h3 className="text-base font-extrabold">Create Organisation Unit</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="org-name"
            className="block text-xs font-extrabold uppercase text-[var(--gold-text)]"
          >
            Unit Name *
          </label>
          <input
            id="org-name"
            type="text"
            value={name}
            disabled={isSaving}
            onChange={(e) => {
              setName(e.target.value);
              setFieldErrors((p) => ({ ...p, name: "" }));
            }}
            placeholder="e.g. Sector-6 Club Unit"
            className={`sdwa-input ${fieldErrors.name ? "sdwa-input-error" : ""}`}
          />
          <FormFieldError id="org-name-err" message={fieldErrors.name} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="org-code"
            className="block text-xs font-extrabold uppercase text-[var(--gold-text)]"
          >
            Unit Code *
          </label>
          <input
            id="org-code"
            type="text"
            value={code}
            disabled={isSaving}
            onChange={(e) => {
              setCode(e.target.value);
              setFieldErrors((p) => ({ ...p, code: "" }));
            }}
            placeholder="e.g. SDWA-S6"
            className={`sdwa-input ${fieldErrors.code ? "sdwa-input-error" : ""}`}
          />
          <FormFieldError id="org-code-err" message={fieldErrors.code} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="org-type"
            className="block text-xs font-extrabold uppercase text-[var(--gold-text)]"
          >
            Type
          </label>
          <select
            id="org-type"
            value={type}
            disabled={isSaving}
            onChange={(e) => setType(e.target.value as OrgUnitType)}
            className="sdwa-input"
          >
            <option value="block">Block / Zone</option>
            <option value="club">Affiliated Club / Dojo</option>
            <option value="committee">Committee</option>
            <option value="district">District Wing</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="org-parent"
            className="block text-xs font-extrabold uppercase text-[var(--gold-text)]"
          >
            Parent Unit *
          </label>
          <select
            id="org-parent"
            value={effectiveParentId}
            disabled={isSaving}
            onChange={(e) => {
              setParentId(e.target.value);
              setFieldErrors((p) => ({ ...p, parentId: "" }));
            }}
            className={`sdwa-input ${fieldErrors.parentId ? "sdwa-input-error" : ""}`}
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.code})
              </option>
            ))}
          </select>
          <FormFieldError id="org-parent-err" message={fieldErrors.parentId} />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="org-desc"
          className="block text-xs font-extrabold uppercase text-[var(--gold-text)]"
        >
          Description
        </label>
        <input
          id="org-desc"
          type="text"
          value={description}
          disabled={isSaving}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional unit jurisdiction and notes"
          className="sdwa-input"
        />
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={isSaving} className="btn-primary disabled:opacity-60">
          <span>{isSaving ? "Creating..." : "Create Organisation Unit"}</span>
          <Icon name="check" size={16} />
        </button>
      </div>
    </form>
  );
};

interface EditOrgUnitFormProps {
  unit: OrgUnitRecord;
  onCancel: () => void;
  onSaved: (unit: OrgUnitRecord) => void;
  onError: (msg: string | null) => void;
}

export const EditOrgUnitForm: React.FC<EditOrgUnitFormProps> = ({
  unit,
  onCancel,
  onSaved,
  onError,
}) => {
  const [name, setName] = useState(unit.name);
  const [type, setType] = useState<OrgUnitType>(unit.type);
  const [description, setDescription] = useState(unit.description);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;
    onError(null);
    setFieldErrors({});
    if (!name.trim()) {
      setFieldErrors({ name: "Organisation unit name is required." });
      return;
    }

    setIsSaving(true);
    try {
      const res = await updateOrgUnitRequest(unit.id, {
        name: name.trim(),
        type,
        description: description.trim(),
      });
      onSaved(res.orgUnit);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
          setFieldErrors(err.fieldErrors);
        } else {
          onError(err.message);
        }
      } else {
        onError("Failed to update organisation unit.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="sdwa-card p-6 space-y-4 border-[var(--gold)]/45"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-extrabold">Edit Unit: {unit.name}</h3>
        <button type="button" onClick={onCancel} className="btn-mini">
          <span>Cancel</span>
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="edit-org-name"
            className="block text-xs font-extrabold uppercase text-[var(--gold-text)]"
          >
            Unit Name *
          </label>
          <input
            id="edit-org-name"
            type="text"
            value={name}
            disabled={isSaving}
            onChange={(e) => {
              setName(e.target.value);
              setFieldErrors((p) => ({ ...p, name: "" }));
            }}
            className={`sdwa-input ${fieldErrors.name ? "sdwa-input-error" : ""}`}
          />
          <FormFieldError id="edit-org-name-err" message={fieldErrors.name} />
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="edit-org-type"
            className="block text-xs font-extrabold uppercase text-[var(--gold-text)]"
          >
            Type
          </label>
          <select
            id="edit-org-type"
            value={type}
            disabled={isSaving}
            onChange={(e) => setType(e.target.value as OrgUnitType)}
            className="sdwa-input"
          >
            <option value="district">District</option>
            <option value="block">Block / Zone</option>
            <option value="club">Club / Dojo</option>
            <option value="committee">Committee</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="edit-org-desc"
            className="block text-xs font-extrabold uppercase text-[var(--gold-text)]"
          >
            Description
          </label>
          <input
            id="edit-org-desc"
            type="text"
            value={description}
            disabled={isSaving}
            onChange={(e) => setDescription(e.target.value)}
            className="sdwa-input"
          />
        </div>
      </div>
      <div className="flex justify-end">
        <button type="submit" disabled={isSaving} className="btn-primary disabled:opacity-60">
          <span>{isSaving ? "Saving..." : "Save Unit"}</span>
          <Icon name="check" size={16} />
        </button>
      </div>
    </form>
  );
};

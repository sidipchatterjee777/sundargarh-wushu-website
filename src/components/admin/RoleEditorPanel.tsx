import React, { useState } from "react";
import { ApiError } from "../../lib/api";
import type { AdminRoleRecord } from "../../services/adminService";
import { createCustomRoleRequest, updateRoleRequest } from "../../services/adminService";
import type { OrgScope, OrgUnitRecord, PermissionRegistryPayload } from "../../types/rbac";
import { FormFieldError } from "../FormFieldError";
import { Icon } from "../Icons";
import { PermissionCategoriesView } from "./PermissionCategoriesView";
import { PermissionMatrixView } from "./PermissionMatrixView";
import { RoleMetaFields } from "./RoleMetaFields";

interface RoleEditorPanelProps {
  mode: "create" | "edit" | "view";
  initialRole: AdminRoleRecord | null;
  registry: PermissionRegistryPayload;
  orgUnits: OrgUnitRecord[];
  callerRank: number;
  callerOrgScope: OrgScope;
  callerPermissions: string[];
  isCallerPlatformAdmin: boolean;
  onCancel: () => void;
  onSaved: (role: AdminRoleRecord, message: string) => void;
}

export const RoleEditorPanel: React.FC<RoleEditorPanelProps> = ({
  mode,
  initialRole,
  registry,
  orgUnits,
  callerRank,
  callerOrgScope,
  callerPermissions,
  isCallerPlatformAdmin,
  onCancel,
  onSaved,
}) => {
  const maxAllowedRank = isCallerPlatformAdmin ? 99 : Math.max(1, callerRank - 1);
  const isSystemEdit = Boolean(initialRole?.isSystemRole && mode === "edit");
  const isReadOnly = mode === "view" || isSystemEdit;

  const [name, setName] = useState(initialRole?.name ?? "");
  const [description, setDescription] = useState(initialRole?.description ?? "");
  const [authorityRank, setAuthorityRank] = useState<number>(
    initialRole ? initialRole.authorityRank : Math.min(30, maxAllowedRank),
  );
  const [orgScope, setOrgScope] = useState<OrgScope>(
    initialRole?.orgScope ?? (callerOrgScope === "all" ? "subtree" : "own"),
  );
  const [allowedOrgUnits, setAllowedOrgUnits] = useState<string[]>(
    initialRole?.allowedOrgUnits ?? [],
  );
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>(
    initialRole?.permissions ?? [],
  );
  const [viewMode, setViewMode] = useState<"categories" | "matrix">("categories");
  const [showReview, setShowReview] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const togglePermission = (key: string) => {
    if (isReadOnly) return;
    setSelectedPermissions((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
  };

  const selectKeys = (keys: string[], op: "add" | "remove") => {
    if (isReadOnly) return;
    setSelectedPermissions((prev) => {
      const set = new Set(prev);
      for (const k of keys) {
        if (op === "add") set.add(k);
        else set.delete(k);
      }
      return [...set];
    });
  };

  const toggleOrgUnit = (unitId: string) => {
    setAllowedOrgUnits((prev) =>
      prev.includes(unitId) ? prev.filter((id) => id !== unitId) : [...prev, unitId],
    );
  };

  const validateClient = (): boolean => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Please enter a role name.";
    if (!Number.isInteger(authorityRank) || authorityRank < 1 || authorityRank > maxAllowedRank) {
      errs.authorityRank = `Authority rank must be between 1 and ${maxAllowedRank}.`;
    }
    if (orgScope === "specific" && allowedOrgUnits.length === 0) {
      errs.allowedOrgUnits = "Select at least one organisation unit for Specific scope.";
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving || mode === "view") return;

    setErrorMessage(null);
    setFieldErrors({});
    if (!validateClient()) return;

    setIsSaving(true);
    try {
      if (mode === "create") {
        const res = await createCustomRoleRequest({
          name: name.trim(),
          description: description.trim(),
          authorityRank,
          orgScope,
          allowedOrgUnits: orgScope === "specific" ? allowedOrgUnits : [],
          permissions: selectedPermissions,
        });
        onSaved(
          res.role,
          `Created role "${res.role.name}" with ${res.role.permissions.length} permissions.`,
        );
      } else if (initialRole) {
        const payload = initialRole.isSystemRole
          ? { description: description.trim() }
          : {
              name: name.trim(),
              description: description.trim(),
              authorityRank,
              orgScope,
              allowedOrgUnits: orgScope === "specific" ? allowedOrgUnits : [],
              permissions: selectedPermissions,
            };
        const res = await updateRoleRequest(initialRole.id, payload);
        onSaved(res.role, `Saved changes for role "${res.role.name}".`);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
          setFieldErrors(err.fieldErrors);
        } else {
          setErrorMessage(err.message);
        }
      } else {
        setErrorMessage("Unable to save role right now. Please verify your inputs.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="sdwa-card p-6 space-y-5 border-[var(--gold)]/45"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
        <div>
          <h3 className="text-lg font-extrabold">
            {mode === "create"
              ? "Create New Custom Role"
              : mode === "view"
                ? `Role Details: ${initialRole?.name ?? ""}`
                : `Edit Role: ${initialRole?.name ?? ""}`}
          </h3>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            {isSystemEdit
              ? "System role permissions are policy-locked. Platform Admin may update its description."
              : "Sensitive and field-level permissions remain denied by default unless explicitly checked."}
          </p>
        </div>
        <button type="button" onClick={onCancel} className="btn-mini">
          <Icon name="close" size={14} />
          <span>Close</span>
        </button>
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

      <RoleMetaFields
        mode={mode}
        initialRole={initialRole}
        name={name}
        description={description}
        authorityRank={authorityRank}
        maxAllowedRank={maxAllowedRank}
        orgScope={orgScope}
        callerOrgScope={callerOrgScope}
        isCallerPlatformAdmin={isCallerPlatformAdmin}
        isSystemEdit={isSystemEdit}
        isReadOnly={isReadOnly}
        isSaving={isSaving}
        orgUnits={orgUnits}
        allowedOrgUnits={allowedOrgUnits}
        fieldErrors={fieldErrors}
        onNameChange={(v) => {
          setName(v);
          setFieldErrors((p) => ({ ...p, name: "" }));
        }}
        onDescriptionChange={setDescription}
        onRankChange={(v) => {
          setAuthorityRank(v);
          setFieldErrors((p) => ({ ...p, authorityRank: "" }));
        }}
        onOrgScopeChange={setOrgScope}
        onToggleOrgUnit={toggleOrgUnit}
      />

      <div className="space-y-3 pt-2 border-t border-[var(--line)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-extrabold">
              Permissions ({selectedPermissions.length} selected)
            </h4>
            <FormFieldError id="role-perms-err" message={fieldErrors.permissions} />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode("categories")}
              className={`filter-pill ${viewMode === "categories" ? "active" : ""}`}
            >
              Categories View
            </button>
            <button
              type="button"
              onClick={() => setViewMode("matrix")}
              className={`filter-pill ${viewMode === "matrix" ? "active" : ""}`}
            >
              Matrix View
            </button>
            <button
              type="button"
              onClick={() => setShowReview((prev) => !prev)}
              className="btn-mini"
            >
              <span>{showReview ? "Hide Summary" : "Review Summary"}</span>
            </button>
          </div>
        </div>

        {showReview && (
          <div className="sdwa-subcard p-3.5 text-xs space-y-2">
            <div className="font-bold text-[var(--gold-text)]">
              Role Summary: Rank {authorityRank} · Scope: {orgScope} · {selectedPermissions.length}{" "}
              Permissions
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
              {selectedPermissions.length === 0 ? (
                <span className="text-[var(--muted)]">
                  No permissions selected yet (default deny).
                </span>
              ) : (
                selectedPermissions.map((p) => (
                  <code
                    key={p}
                    className="rounded border border-[var(--line)] px-2 py-0.5 text-[10px]"
                  >
                    {p}
                  </code>
                ))
              )}
            </div>
          </div>
        )}

        {viewMode === "categories" ? (
          <PermissionCategoriesView
            categories={registry.categories}
            permissions={registry.permissions}
            selectedPermissions={selectedPermissions}
            callerPermissions={callerPermissions}
            isCallerPlatformAdmin={isCallerPlatformAdmin}
            readOnly={isReadOnly}
            onTogglePermission={togglePermission}
            onSelectKeys={selectKeys}
          />
        ) : (
          <PermissionMatrixView
            categories={registry.categories}
            actions={registry.actions}
            permissions={registry.permissions}
            matrixRows={registry.matrixRows}
            selectedPermissions={selectedPermissions}
            callerPermissions={callerPermissions}
            isCallerPlatformAdmin={isCallerPlatformAdmin}
            readOnly={isReadOnly}
            onTogglePermission={togglePermission}
            onSelectKeys={selectKeys}
          />
        )}
      </div>

      {mode !== "view" && (
        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-[var(--line)]">
          <button type="button" onClick={onCancel} className="btn-ghost" disabled={isSaving}>
            <span>Cancel</span>
          </button>
          <button type="submit" disabled={isSaving} className="btn-primary disabled:opacity-60">
            <span>
              {isSaving ? "Saving Role..." : mode === "create" ? "Create Role" : "Save Role"}
            </span>
            <Icon name="check" size={16} />
          </button>
        </div>
      )}
    </form>
  );
};

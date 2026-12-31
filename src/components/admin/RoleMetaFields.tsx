import React from "react";
import type { AdminRoleRecord } from "../../services/adminService";
import type { OrgScope, OrgUnitRecord } from "../../types/rbac";
import { FormFieldError } from "../FormFieldError";

interface RoleMetaFieldsProps {
  mode: "create" | "edit" | "view";
  initialRole: AdminRoleRecord | null;
  name: string;
  description: string;
  authorityRank: number;
  maxAllowedRank: number;
  orgScope: OrgScope;
  callerOrgScope: OrgScope;
  isCallerPlatformAdmin: boolean;
  isSystemEdit: boolean;
  isReadOnly: boolean;
  isSaving: boolean;
  orgUnits: OrgUnitRecord[];
  allowedOrgUnits: string[];
  fieldErrors: Record<string, string>;
  onNameChange: (val: string) => void;
  onDescriptionChange: (val: string) => void;
  onRankChange: (val: number) => void;
  onOrgScopeChange: (val: OrgScope) => void;
  onToggleOrgUnit: (id: string) => void;
}

export const RoleMetaFields: React.FC<RoleMetaFieldsProps> = ({
  mode,
  initialRole,
  name,
  description,
  authorityRank,
  maxAllowedRank,
  orgScope,
  callerOrgScope,
  isCallerPlatformAdmin,
  isSystemEdit,
  isReadOnly,
  isSaving,
  orgUnits,
  allowedOrgUnits,
  fieldErrors,
  onNameChange,
  onDescriptionChange,
  onRankChange,
  onOrgScopeChange,
  onToggleOrgUnit,
}) => (
  <>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div className="space-y-1.5">
        <label
          htmlFor="role-editor-name"
          className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
        >
          Role Name *
        </label>
        <input
          id="role-editor-name"
          type="text"
          value={name}
          disabled={mode === "view" || isSystemEdit || isSaving}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="e.g. Block Trials Reviewer"
          aria-invalid={Boolean(fieldErrors.name)}
          className={`sdwa-input ${fieldErrors.name ? "sdwa-input-error" : ""}`}
        />
        <FormFieldError id="role-name-err" message={fieldErrors.name} />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="role-editor-rank"
          className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
        >
          Authority Rank (1 – {initialRole?.slug === "platform-admin" ? 100 : maxAllowedRank})
        </label>
        <input
          id="role-editor-rank"
          type="number"
          min={1}
          max={initialRole?.slug === "platform-admin" ? 100 : maxAllowedRank}
          value={authorityRank}
          disabled={isReadOnly || isSaving}
          onChange={(e) => onRankChange(Number(e.target.value))}
          aria-invalid={Boolean(fieldErrors.authorityRank)}
          className={`sdwa-input ${fieldErrors.authorityRank ? "sdwa-input-error" : ""}`}
        />
        <FormFieldError id="role-rank-err" message={fieldErrors.authorityRank} />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="role-editor-orgscope"
          className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
        >
          Organisation Scope
        </label>
        <select
          id="role-editor-orgscope"
          value={orgScope}
          disabled={isReadOnly || isSaving}
          onChange={(e) => onOrgScopeChange(e.target.value as OrgScope)}
          className="sdwa-input"
        >
          <option value="own">Own Unit Only</option>
          <option value="subtree">Assigned Unit + Sub-units</option>
          <option value="specific">Specific Organisation Units</option>
          {(isCallerPlatformAdmin || callerOrgScope === "all") && (
            <option value="all">District-Wide (All Units)</option>
          )}
        </select>
      </div>
    </div>

    <div className="space-y-1.5">
      <label
        htmlFor="role-editor-description"
        className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
      >
        Description
      </label>
      <input
        id="role-editor-description"
        type="text"
        value={description}
        disabled={mode === "view" || isSaving}
        onChange={(e) => onDescriptionChange(e.target.value)}
        placeholder="Concise summary of operational responsibilities and unit scope"
        className="sdwa-input"
      />
    </div>

    {orgScope === "specific" && orgUnits.length > 0 && (
      <div className="sdwa-subcard p-4 space-y-2.5">
        <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
          Permitted Organisation Units ({allowedOrgUnits.length} selected)
        </div>
        <div className="flex flex-wrap gap-2">
          {orgUnits.map((unit) => {
            const checked = allowedOrgUnits.includes(unit.id);
            const isInactive = unit.isActive === false;
            const disabled = isReadOnly || (isInactive && !checked);
            return (
              <label
                key={unit.id}
                htmlFor={`role-org-${unit.id}`}
                className={`sdwa-perm-tile px-3 py-1.5 inline-flex items-center gap-2 text-xs ${
                  checked ? "sdwa-perm-tile-selected" : ""
                } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
              >
                <input
                  id={`role-org-${unit.id}`}
                  type="checkbox"
                  checked={checked}
                  disabled={disabled}
                  onChange={() => onToggleOrgUnit(unit.id)}
                  className="accent-[var(--gold)]"
                />
                <span>
                  {unit.name} ({unit.code}){isInactive ? " (Inactive)" : ""}
                </span>
              </label>
            );
          })}
        </div>
        <FormFieldError id="role-orgs-err" message={fieldErrors.allowedOrgUnits} />
      </div>
    )}
  </>
);

import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  ApiError,
  updateAdminUserRequest,
  type AdminRoleRecord,
  type AdminUserRecord,
} from "../../services/adminService";
import type { OrgUnitRecord } from "../../types/rbac";
import { FormFieldError } from "../FormFieldError";
import { Icon } from "../Icons";

interface EditUserFormProps {
  editingUser: AdminUserRecord;
  currentUserId: string;
  minPasswordLength: number;
  isPlatformAdmin: boolean;
  callerRank: number;
  roles: AdminRoleRecord[];
  orgUnits: OrgUnitRecord[];
  onCancel: () => void;
  onSaved: (user: AdminUserRecord) => void;
  onError: (message: string | null) => void;
}

export const EditUserForm: React.FC<EditUserFormProps> = ({
  editingUser,
  currentUserId,
  minPasswordLength,
  isPlatformAdmin,
  callerRank,
  roles,
  orgUnits,
  onCancel,
  onSaved,
  onError,
}) => {
  const { hasPermission } = useAuth();
  const canViewEmail = isPlatformAdmin || hasPermission("users.field.email.view");
  const canEditEmail = isPlatformAdmin || hasPermission("users.field.email.edit");
  const canAssignRole =
    isPlatformAdmin || hasPermission("users.field.role.assign") || hasPermission("roles.assign");
  const canAssignOrg =
    isPlatformAdmin || hasPermission("users.field.org.assign") || hasPermission("orgunits.assign");
  const canResetPassword = isPlatformAdmin || hasPermission("users.reset_password");
  const canEditStatus =
    isPlatformAdmin || hasPermission("users.hide") || hasPermission("users.field.status.edit");

  const [fullName, setFullName] = useState(editingUser.fullName);
  const [email, setEmail] = useState(
    !canViewEmail || editingUser.email === "[Restricted]" ? "[Restricted]" : editingUser.email,
  );
  const [roleId, setRoleId] = useState(editingUser.role?.id ?? "");
  const [orgUnitId, setOrgUnitId] = useState(editingUser.orgUnit?.id ?? "");
  const [password, setPassword] = useState("");
  const [isActive, setIsActive] = useState(editingUser.isActive);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const emailRestricted = !canViewEmail || editingUser.email === "[Restricted]";
  const assignableRoles = roles.filter(
    (role) =>
      role.isActive !== false && (isPlatformAdmin || (role.authorityRank ?? 0) < callerRank),
  );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSavingEdit) return;
    onError(null);

    const errs: Record<string, string> = {};
    if (!fullName.trim()) errs.fullName = "Full name is required.";
    if (
      canEditEmail &&
      !emailRestricted &&
      email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      errs.email = "Please enter a valid email address.";
    }
    if (canResetPassword && password && password.length < minPasswordLength) {
      errs.password = `New password must be at least ${minPasswordLength} characters long.`;
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      return;
    }

    setIsSavingEdit(true);
    try {
      const payload: Record<string, unknown> = {
        fullName: fullName.trim(),
      };
      if (canEditStatus) {
        payload.isActive = isActive;
      }
      if (canEditEmail && !emailRestricted && email.trim().toLowerCase() !== editingUser.email) {
        payload.email = email.trim().toLowerCase();
      }
      if (canAssignRole && roleId && roleId !== editingUser.role?.id) payload.roleId = roleId;
      if (canAssignOrg && orgUnitId !== (editingUser.orgUnit?.id ?? "")) {
        payload.orgUnitId = orgUnitId;
      }
      if (canResetPassword && password) payload.password = password;

      const res = await updateAdminUserRequest(editingUser.id, payload);
      onSaved(res.user);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
          setFieldErrors(err.fieldErrors);
        } else {
          onError(err.message);
        }
      } else {
        onError("Failed to update user.");
      }
    } finally {
      setIsSavingEdit(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="sdwa-card p-6 space-y-5 border-[var(--gold)]/45"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
        <h3 className="text-base font-extrabold">
          Edit User: <span className="text-[var(--gold-text)]">{editingUser.fullName}</span>
        </h3>
        <button
          type="button"
          onClick={onCancel}
          className="btn-mini"
          aria-label="Cancel editing user"
        >
          <span>Cancel</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="edit-user-name"
            className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
          >
            Full Name *
          </label>
          <input
            id="edit-user-name"
            type="text"
            value={fullName}
            disabled={isSavingEdit}
            onChange={(e) => {
              setFullName(e.target.value);
              setFieldErrors((p) => ({ ...p, fullName: "" }));
            }}
            aria-invalid={Boolean(fieldErrors.fullName)}
            className={`sdwa-input ${fieldErrors.fullName ? "sdwa-input-error" : ""}`}
          />
          <FormFieldError id="edit-user-name-err" message={fieldErrors.fullName} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="edit-user-email"
            className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
          >
            Email Address
          </label>
          <input
            id="edit-user-email"
            type={emailRestricted ? "text" : "email"}
            value={email}
            disabled={isSavingEdit || emailRestricted || !canEditEmail}
            onChange={(e) => {
              setEmail(e.target.value);
              setFieldErrors((p) => ({ ...p, email: "" }));
            }}
            aria-invalid={Boolean(fieldErrors.email)}
            className={`sdwa-input disabled:opacity-60 ${fieldErrors.email ? "sdwa-input-error" : ""}`}
          />
          {(emailRestricted || !canEditEmail) && (
            <p className="text-[11px] text-[var(--muted)]">
              {emailRestricted
                ? "Requires users.field.email.view permission to view or edit."
                : "Requires users.field.email.edit permission to change."}
            </p>
          )}
          <FormFieldError id="edit-user-email-err" message={fieldErrors.email} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="edit-user-role"
            className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
          >
            Assigned Role
          </label>
          <select
            id="edit-user-role"
            value={roleId}
            onChange={(e) => {
              setRoleId(e.target.value);
              setFieldErrors((p) => ({ ...p, roleId: "" }));
            }}
            disabled={editingUser.id === currentUserId || isSavingEdit || !canAssignRole}
            aria-invalid={Boolean(fieldErrors.roleId)}
            className={`sdwa-input disabled:opacity-60 ${fieldErrors.roleId ? "sdwa-input-error" : ""}`}
          >
            {assignableRoles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name} (Rank {role.authorityRank})
              </option>
            ))}
          </select>
          {!canAssignRole && (
            <p className="text-[11px] text-[var(--muted)]">
              Changing roles requires <code>users.field.role.assign</code> (or{" "}
              <code>roles.assign</code>).
            </p>
          )}
          <FormFieldError id="edit-user-role-err" message={fieldErrors.roleId} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="edit-user-org"
            className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
          >
            Organisation Unit
          </label>
          <select
            id="edit-user-org"
            value={orgUnitId}
            disabled={isSavingEdit || !canAssignOrg}
            onChange={(e) => {
              setOrgUnitId(e.target.value);
              setFieldErrors((p) => ({ ...p, orgUnitId: "" }));
            }}
            aria-invalid={Boolean(fieldErrors.orgUnitId)}
            className={`sdwa-input disabled:opacity-60 ${fieldErrors.orgUnitId ? "sdwa-input-error" : ""}`}
          >
            <option value="">District / Unassigned</option>
            {editingUser.orgUnit && !orgUnits.some((u) => u.id === editingUser.orgUnit?.id) && (
              <option value={editingUser.orgUnit.id}>
                {editingUser.orgUnit.name} ({editingUser.orgUnit.code})
                {editingUser.orgUnit.isActive === false ? " (Inactive)" : ""}
              </option>
            )}
            {orgUnits.map((unit) => {
              const isInactive = unit.isActive === false;
              const isCurrent = unit.id === editingUser.orgUnit?.id;
              return (
                <option key={unit.id} value={unit.id} disabled={isInactive && !isCurrent}>
                  {unit.name} ({unit.code}){isInactive ? " (Inactive)" : ""}
                </option>
              );
            })}
          </select>
          {editingUser.orgUnit?.isActive === false && (
            <p className="text-[11px] text-[var(--danger-text)] font-semibold">
              Current unit is inactive. You may keep it unchanged for other edits or reassign to an
              active unit.
            </p>
          )}
          {!canAssignOrg && (
            <p className="text-[11px] text-[var(--muted)]">
              Changing organisation unit requires <code>users.field.org.assign</code> (or{" "}
              <code>orgunits.assign</code>).
            </p>
          )}
          <FormFieldError id="edit-user-org-err" message={fieldErrors.orgUnitId} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="edit-user-password"
            className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
          >
            Reset Password (Optional)
          </label>
          <input
            id="edit-user-password"
            type="password"
            value={password}
            disabled={isSavingEdit || !canResetPassword}
            onChange={(e) => {
              setPassword(e.target.value);
              setFieldErrors((p) => ({ ...p, password: "" }));
            }}
            placeholder={
              canResetPassword
                ? `Leave blank to keep existing (min ${minPasswordLength} chars)`
                : "Restricted: requires users.reset_password"
            }
            aria-invalid={Boolean(fieldErrors.password)}
            className={`sdwa-input disabled:opacity-60 ${fieldErrors.password ? "sdwa-input-error" : ""}`}
          />
          {!canResetPassword && (
            <p className="text-[11px] text-[var(--muted)]">
              Password reset requires <code>users.reset_password</code>.
            </p>
          )}
          <FormFieldError id="edit-user-pw-err" message={fieldErrors.password} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold">
          <input
            type="checkbox"
            checked={isActive}
            disabled={editingUser.id === currentUserId || isSavingEdit || !canEditStatus}
            onChange={(e) => setIsActive(e.target.checked)}
            className="accent-[var(--gold)] w-4 h-4"
          />
          <span>Account active</span>
        </label>

        <button type="submit" disabled={isSavingEdit} className="btn-primary disabled:opacity-60">
          <span>{isSavingEdit ? "Saving Changes..." : "Save User Changes"}</span>
          <Icon name="check" size={16} />
        </button>
      </div>
    </form>
  );
};

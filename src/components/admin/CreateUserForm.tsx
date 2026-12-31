import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  ApiError,
  createAdminUserRequest,
  type AdminRoleRecord,
  type AdminUserRecord,
} from "../../services/adminService";
import type { OrgUnitRecord } from "../../types/rbac";
import { FormFieldError } from "../FormFieldError";
import { Icon } from "../Icons";

interface CreateUserFormProps {
  minPasswordLength: number;
  isPlatformAdmin: boolean;
  callerRank: number;
  roles: AdminRoleRecord[];
  orgUnits: OrgUnitRecord[];
  onCreated: (user: AdminUserRecord) => void;
  onError: (message: string | null) => void;
}

export const CreateUserForm: React.FC<CreateUserFormProps> = ({
  minPasswordLength,
  isPlatformAdmin,
  callerRank,
  roles,
  orgUnits,
  onCreated,
  onError,
}) => {
  const { hasPermission } = useAuth();
  const canAssignRole =
    isPlatformAdmin || hasPermission("users.field.role.assign") || hasPermission("roles.assign");
  const canAssignOrg =
    isPlatformAdmin || hasPermission("users.field.org.assign") || hasPermission("orgunits.assign");

  const assignableRoles = roles.filter(
    (role) => role.isActive !== false && (isPlatformAdmin || role.authorityRank < callerRank),
  );

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [roleId, setRoleId] = useState(() => assignableRoles[0]?.id ?? "");
  const [orgUnitId, setOrgUnitId] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isCreating, setIsCreating] = useState(false);

  const effectiveRoleId =
    roleId && assignableRoles.some((r) => r.id === roleId)
      ? roleId
      : (assignableRoles[0]?.id ?? "");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isCreating) return;
    onError(null);

    if (!canAssignRole) {
      return;
    }

    const errs: Record<string, string> = {};
    if (!fullName.trim()) errs.fullName = "Full name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = "Please enter a valid email address.";
    }
    if (password.length < minPasswordLength) {
      errs.password = `Password must be at least ${minPasswordLength} characters long.`;
    }
    if (!effectiveRoleId) errs.roleId = "Please select a role.";

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      return;
    }

    setIsCreating(true);
    try {
      const res = await createAdminUserRequest({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        roleId: effectiveRoleId,
        ...(canAssignOrg && orgUnitId ? { orgUnitId } : {}),
        isActive,
      });
      setFullName("");
      setEmail("");
      setPassword("");
      setOrgUnitId("");
      setIsActive(true);
      setFieldErrors({});
      onCreated(res.user);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
          setFieldErrors(err.fieldErrors);
        } else {
          onError(err.message);
        }
      } else {
        onError("Failed to create user.");
      }
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="sdwa-card p-6 space-y-5">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
        <h3 className="text-base font-extrabold">Create New SDWA User</h3>
        <span className="text-[11px] font-bold text-[var(--gold-text)]">
          Minimum {minPasswordLength}-character password
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="new-user-name"
            className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
          >
            Full Name *
          </label>
          <input
            id="new-user-name"
            type="text"
            value={fullName}
            disabled={isCreating}
            onChange={(e) => {
              setFullName(e.target.value);
              setFieldErrors((p) => ({ ...p, fullName: "" }));
            }}
            placeholder="e.g. Sempai Sujan Kumar Rath"
            aria-invalid={Boolean(fieldErrors.fullName)}
            className={`sdwa-input ${fieldErrors.fullName ? "sdwa-input-error" : ""}`}
          />
          <FormFieldError id="new-user-name-err" message={fieldErrors.fullName} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="new-user-email"
            className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
          >
            Email Address *
          </label>
          <input
            id="new-user-email"
            type="email"
            value={email}
            disabled={isCreating}
            onChange={(e) => {
              setEmail(e.target.value);
              setFieldErrors((p) => ({ ...p, email: "" }));
            }}
            placeholder="coordinator@sundargarhwushu.org"
            aria-invalid={Boolean(fieldErrors.email)}
            className={`sdwa-input ${fieldErrors.email ? "sdwa-input-error" : ""}`}
          />
          <FormFieldError id="new-user-email-err" message={fieldErrors.email} />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="new-user-password"
              className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
            >
              Initial Password *
            </label>
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="text-[11px] font-bold text-[var(--muted)] hover:text-[var(--gold-text)] cursor-pointer"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <input
            id="new-user-password"
            type={showPassword ? "text" : "password"}
            value={password}
            disabled={isCreating}
            onChange={(e) => {
              setPassword(e.target.value);
              setFieldErrors((p) => ({ ...p, password: "" }));
            }}
            placeholder={`At least ${minPasswordLength} characters`}
            aria-invalid={Boolean(fieldErrors.password)}
            className={`sdwa-input ${fieldErrors.password ? "sdwa-input-error" : ""}`}
          />
          <FormFieldError id="new-user-pw-err" message={fieldErrors.password} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="new-user-role"
            className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
          >
            Assigned Role *
          </label>
          <select
            id="new-user-role"
            value={effectiveRoleId}
            disabled={isCreating || !canAssignRole}
            onChange={(e) => {
              setRoleId(e.target.value);
              setFieldErrors((p) => ({ ...p, roleId: "" }));
            }}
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
              Role assignment requires <code>users.field.role.assign</code> (or{" "}
              <code>roles.assign</code>).
            </p>
          )}
          <FormFieldError id="new-user-role-err" message={fieldErrors.roleId} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="new-user-org"
            className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
          >
            Organisation Unit
          </label>
          <select
            id="new-user-org"
            value={canAssignOrg ? orgUnitId : ""}
            disabled={isCreating || !canAssignOrg}
            onChange={(e) => {
              setOrgUnitId(e.target.value);
              setFieldErrors((p) => ({ ...p, orgUnitId: "" }));
            }}
            aria-invalid={Boolean(fieldErrors.orgUnitId)}
            className={`sdwa-input disabled:opacity-60 ${fieldErrors.orgUnitId ? "sdwa-input-error" : ""}`}
          >
            <option value="">District / Unassigned</option>
            {orgUnits
              .filter((unit) => unit.isActive !== false)
              .map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {unit.name} ({unit.code})
                </option>
              ))}
          </select>
          {!canAssignOrg ? (
            <p className="text-[11px] text-[var(--muted)]">
              Organisation assignment requires <code>users.field.org.assign</code> (or{" "}
              <code>orgunits.assign</code>).
            </p>
          ) : (
            orgUnits.some((unit) => unit.isActive === false) && (
              <p className="text-[11px] text-[var(--muted)]">
                Inactive organisation units are excluded from new user assignment.
              </p>
            )
          )}
          <FormFieldError id="new-user-org-err" message={fieldErrors.orgUnitId} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            disabled={isCreating}
            onChange={(e) => setIsActive(e.target.checked)}
            className="accent-[var(--gold)] w-4 h-4"
          />
          <span>Account active immediately</span>
        </label>

        <button
          type="submit"
          disabled={isCreating || !canAssignRole}
          className="btn-primary disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span>{isCreating ? "Creating Account..." : "Create User Account"}</span>
          <Icon name="check" size={16} />
        </button>
      </div>
    </form>
  );
};

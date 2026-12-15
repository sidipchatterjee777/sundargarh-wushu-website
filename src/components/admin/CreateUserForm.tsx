import React from "react";
import type { AdminRoleRecord } from "../../services/adminService";
import { Icon } from "../Icons";

interface CreateUserFormProps {
  minPasswordLength: number;
  fullName: string;
  email: string;
  password: string;
  showPassword: boolean;
  roleId: string;
  isActive: boolean;
  isCreating: boolean;
  isPlatformAdmin: boolean;
  roles: AdminRoleRecord[];
  onFullNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onToggleShowPassword: () => void;
  onRoleIdChange: (value: string) => void;
  onIsActiveChange: (value: boolean) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}

export const CreateUserForm: React.FC<CreateUserFormProps> = ({
  minPasswordLength,
  fullName,
  email,
  password,
  showPassword,
  roleId,
  isActive,
  isCreating,
  isPlatformAdmin,
  roles,
  onFullNameChange,
  onEmailChange,
  onPasswordChange,
  onToggleShowPassword,
  onRoleIdChange,
  onIsActiveChange,
  onSubmit,
}) => (
  <form onSubmit={onSubmit} className="sdwa-card p-6 space-y-5">
    <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
      <h3 className="text-base font-extrabold">Create New SDWA User</h3>
      <span className="text-[11px] font-bold text-[var(--gold-text)]">
        Minimum {minPasswordLength}-character password
      </span>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-1.5">
        <label
          htmlFor="new-user-name"
          className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
        >
          Full Name
        </label>
        <input
          id="new-user-name"
          type="text"
          required
          value={fullName}
          onChange={(e) => onFullNameChange(e.target.value)}
          placeholder="e.g. Sempai Sujan Kumar Rath"
          className="sdwa-input"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="new-user-email"
          className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
        >
          Email Address
        </label>
        <input
          id="new-user-email"
          type="email"
          required
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          placeholder="coordinator@sundargarhwushu.org"
          className="sdwa-input"
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="new-user-password"
            className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
          >
            Initial Password
          </label>
          <button
            type="button"
            onClick={onToggleShowPassword}
            className="text-[11px] font-bold text-[var(--muted)] hover:text-[var(--gold-text)] cursor-pointer"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        <input
          id="new-user-password"
          type={showPassword ? "text" : "password"}
          required
          minLength={minPasswordLength}
          value={password}
          onChange={(e) => onPasswordChange(e.target.value)}
          placeholder={`At least ${minPasswordLength} characters`}
          className="sdwa-input"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="new-user-role"
          className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
        >
          Assigned Role
        </label>
        <select
          id="new-user-role"
          value={roleId}
          onChange={(e) => onRoleIdChange(e.target.value)}
          className="sdwa-input"
          required
        >
          {roles
            .filter((role) => isPlatformAdmin || role.slug !== "platform-admin")
            .map((role) => (
              <option key={role.id} value={role.id}>
                {role.name} ({role.permissions.length} permissions)
              </option>
            ))}
        </select>
      </div>
    </div>

    <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
      <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold cursor-pointer">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => onIsActiveChange(e.target.checked)}
          className="accent-[var(--gold)] w-4 h-4"
        />
        <span>Account active immediately</span>
      </label>

      <button type="submit" disabled={isCreating} className="btn-primary disabled:opacity-60">
        <span>{isCreating ? "Creating Account..." : "Create User Account"}</span>
        <Icon name="check" size={16} />
      </button>
    </div>
  </form>
);

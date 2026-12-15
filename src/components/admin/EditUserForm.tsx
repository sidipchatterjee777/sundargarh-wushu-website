import React from "react";
import type { AdminRoleRecord, AdminUserRecord } from "../../services/adminService";
import { Icon } from "../Icons";

interface EditUserFormProps {
  editingUser: AdminUserRecord;
  currentUserId: string;
  minPasswordLength: number;
  fullName: string;
  email: string;
  roleId: string;
  password: string;
  isActive: boolean;
  isSavingEdit: boolean;
  isPlatformAdmin: boolean;
  roles: AdminRoleRecord[];
  onFullNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onRoleIdChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onIsActiveChange: (value: boolean) => void;
  onCancel: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}

export const EditUserForm: React.FC<EditUserFormProps> = ({
  editingUser,
  currentUserId,
  minPasswordLength,
  fullName,
  email,
  roleId,
  password,
  isActive,
  isSavingEdit,
  isPlatformAdmin,
  roles,
  onFullNameChange,
  onEmailChange,
  onRoleIdChange,
  onPasswordChange,
  onIsActiveChange,
  onCancel,
  onSubmit,
}) => (
  <form onSubmit={onSubmit} className="sdwa-card p-6 space-y-5 border-[var(--gold)]/45">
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

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-1.5">
        <label
          htmlFor="edit-user-name"
          className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
        >
          Full Name
        </label>
        <input
          id="edit-user-name"
          type="text"
          required
          value={fullName}
          onChange={(e) => onFullNameChange(e.target.value)}
          className="sdwa-input"
        />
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
          type="email"
          required
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          className="sdwa-input"
        />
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
          onChange={(e) => onRoleIdChange(e.target.value)}
          disabled={editingUser.id === currentUserId}
          className="sdwa-input disabled:opacity-60"
        >
          {roles
            .filter((role) => isPlatformAdmin || role.slug !== "platform-admin")
            .map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
        </select>
        {editingUser.id === currentUserId && (
          <p className="text-[11px] text-[var(--muted)]">
            Self-role changes are locked to prevent accidental admin lockout.
          </p>
        )}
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
          onChange={(e) => onPasswordChange(e.target.value)}
          placeholder={`Leave blank to keep existing (min ${minPasswordLength} chars)`}
          className="sdwa-input"
        />
      </div>
    </div>

    <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
      <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold">
        <input
          type="checkbox"
          checked={isActive}
          disabled={editingUser.id === currentUserId}
          onChange={(e) => onIsActiveChange(e.target.checked)}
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

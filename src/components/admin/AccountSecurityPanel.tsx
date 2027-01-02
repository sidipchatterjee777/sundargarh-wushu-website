import React, { useState } from "react";
import { ApiError, changePasswordRequest } from "../../services/authService";
import { FormFieldError } from "../FormFieldError";
import { Icon } from "../Icons";

interface AccountSecurityPanelProps {
  permissions: string[];
}

export const AccountSecurityPanel: React.FC<AccountSecurityPanelProps> = ({ permissions }) => {
  const [permQuery, setPermQuery] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});

  const normalizedQuery = permQuery.trim().toLowerCase();
  const filteredOwnPermissions = permissions.filter((p) =>
    p.toLowerCase().includes(normalizedQuery),
  );

  const handleChangePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isChangingPassword) return;
    setPasswordError(null);
    setPasswordSuccess(null);

    const errs: { currentPassword?: string; newPassword?: string; confirmPassword?: string } = {};
    if (!currentPassword) errs.currentPassword = "Enter your current password.";
    if (!newPassword || newPassword.length < 12) {
      errs.newPassword = "New password must be at least 12 characters long.";
    }
    if (newPassword !== confirmPassword) {
      errs.confirmPassword = "Password confirmation does not match.";
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      return;
    }

    setIsChangingPassword(true);
    try {
      const response = await changePasswordRequest(currentPassword, newPassword);
      setPasswordSuccess(response.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFieldErrors({});
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
          setFieldErrors(err.fieldErrors);
        } else if (err.status === 401) {
          setFieldErrors({ currentPassword: err.message });
        } else {
          setPasswordError(err.message);
        }
      } else {
        setPasswordError("Failed to update password.");
      }
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleChangePassword}
        noValidate
        className="sdwa-card p-6 space-y-4 max-w-2xl"
      >
        <div>
          <h2 className="text-lg font-extrabold">Change My Password</h2>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            New passwords must be at least 12 characters long and different from your current
            password.
          </p>
        </div>

        {passwordError && (
          <div
            role="alert"
            className="sdwa-alert-error rounded-xl border px-4 py-3 text-xs sm:text-sm font-semibold"
          >
            {passwordError}
          </div>
        )}

        {passwordSuccess && (
          <div
            role="status"
            className="sdwa-alert-success rounded-xl border px-4 py-3 text-xs sm:text-sm font-semibold"
          >
            {passwordSuccess}
          </div>
        )}

        <div className="space-y-3">
          <label className="block space-y-1.5 text-xs font-bold text-[var(--text-soft)]">
            <span>Current Password</span>
            <input
              id="acct-current-password"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => {
                setCurrentPassword(e.target.value);
                setFieldErrors((p) => ({ ...p, currentPassword: undefined }));
              }}
              aria-invalid={Boolean(fieldErrors.currentPassword)}
              aria-describedby={fieldErrors.currentPassword ? "acct-cur-pw-err" : undefined}
              className={`sdwa-input ${fieldErrors.currentPassword ? "sdwa-input-error" : ""}`}
            />
            <FormFieldError id="acct-cur-pw-err" message={fieldErrors.currentPassword} />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1.5 text-xs font-bold text-[var(--text-soft)]">
              <span>New Password (min 12 chars)</span>
              <input
                id="acct-new-password"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setFieldErrors((p) => ({ ...p, newPassword: undefined }));
                }}
                aria-invalid={Boolean(fieldErrors.newPassword)}
                aria-describedby={fieldErrors.newPassword ? "acct-new-pw-err" : undefined}
                className={`sdwa-input ${fieldErrors.newPassword ? "sdwa-input-error" : ""}`}
              />
              <FormFieldError id="acct-new-pw-err" message={fieldErrors.newPassword} />
            </label>
            <label className="block space-y-1.5 text-xs font-bold text-[var(--text-soft)]">
              <span>Confirm New Password</span>
              <input
                id="acct-confirm-password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setFieldErrors((p) => ({ ...p, confirmPassword: undefined }));
                }}
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                aria-describedby={fieldErrors.confirmPassword ? "acct-conf-pw-err" : undefined}
                className={`sdwa-input ${fieldErrors.confirmPassword ? "sdwa-input-error" : ""}`}
              />
              <FormFieldError id="acct-conf-pw-err" message={fieldErrors.confirmPassword} />
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={isChangingPassword}
          className="btn-primary disabled:opacity-60"
        >
          <span>{isChangingPassword ? "Updating Password..." : "Update Password"}</span>
          <Icon name="check" size={16} />
        </button>
      </form>

      <div className="sdwa-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
          <div>
            <h2 className="text-lg font-extrabold">
              Effective Session Permissions ({permissions.length})
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Loaded from MongoDB via <code>GET /api/auth/me</code>.
            </p>
          </div>
          <input
            id="acct-permission-search"
            name="permissionSearch"
            type="search"
            value={permQuery}
            onChange={(e) => setPermQuery(e.target.value)}
            placeholder="Search permissions..."
            aria-label="Search your granted permissions"
            className="sdwa-input sm:w-64"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {filteredOwnPermissions.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">
              No permissions match &ldquo;{permQuery}&rdquo;.
            </p>
          ) : (
            filteredOwnPermissions.map((perm) => (
              <code
                key={perm}
                className="rounded-lg border border-[var(--line)] bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-[var(--text-soft)]"
              >
                {perm}
              </code>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

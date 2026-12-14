import React, { useState } from "react";
import { ApiError, changePasswordRequest } from "../../services/authService";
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

  const normalizedQuery = permQuery.trim().toLowerCase();
  const filteredOwnPermissions = permissions.filter((p) =>
    p.toLowerCase().includes(normalizedQuery),
  );

  const handleChangePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isChangingPassword) return;
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!currentPassword || !newPassword) {
      setPasswordError("Please enter your current password and a new password.");
      return;
    }
    if (newPassword.length < 12) {
      setPasswordError("New password must be at least 12 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    setIsChangingPassword(true);
    try {
      const response = await changePasswordRequest(currentPassword, newPassword);
      setPasswordSuccess(response.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(err instanceof ApiError ? err.message : "Failed to update password.");
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleChangePassword} className="sdwa-card p-6 space-y-4 max-w-2xl">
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
            className="rounded-xl border border-[#9d183f]/60 bg-[#9d183f]/15 px-4 py-3 text-xs sm:text-sm font-semibold text-[#fecdd3]"
          >
            {passwordError}
          </div>
        )}

        {passwordSuccess && (
          <div
            role="status"
            className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-200"
          >
            {passwordSuccess}
          </div>
        )}

        <div className="space-y-3">
          <label className="block space-y-1.5 text-xs font-bold text-[var(--text-soft)]">
            <span>Current Password</span>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="sdwa-input"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1.5 text-xs font-bold text-[var(--text-soft)]">
              <span>New Password (min 12 chars)</span>
              <input
                type="password"
                required
                minLength={12}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="sdwa-input"
              />
            </label>
            <label className="block space-y-1.5 text-xs font-bold text-[var(--text-soft)]">
              <span>Confirm New Password</span>
              <input
                type="password"
                required
                minLength={12}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="sdwa-input"
              />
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

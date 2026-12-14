import React, { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  ApiError,
  createAdminUserRequest,
  deleteAdminUserRequest,
  fetchAdminRoles,
  fetchAdminUsers,
  updateAdminUserRequest,
  type AdminRoleRecord,
  type AdminUserRecord,
} from "../../services/adminService";
import { Icon } from "../Icons";

interface UserManagementPanelProps {
  currentUserId: string;
  onUsersOrRolesChanged?: () => void;
}

const MIN_PASSWORD_LENGTH = 12;

export const UserManagementPanel: React.FC<UserManagementPanelProps> = ({
  currentUserId,
  onUsersOrRolesChanged,
}) => {
  const { hasPermission, isPlatformAdmin } = useAuth();
  const canCreate = hasPermission("users.create");
  const canEdit = hasPermission("users.edit");
  const canHide = hasPermission("users.hide");
  const canDelete = hasPermission("users.delete");

  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [roles, setRoles] = useState<AdminRoleRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Create form state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newFullName, setNewFullName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [newRoleId, setNewRoleId] = useState("");
  const [newIsActive, setNewIsActive] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  // Edit state
  const [editingUser, setEditingUser] = useState<AdminUserRecord | null>(null);
  const [editFullName, setEditFullName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editRoleId, setEditRoleId] = useState("");
  const [editIsActive, setEditIsActive] = useState(true);
  const [editPassword, setEditPassword] = useState("");
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [usersRes, rolesRes] = await Promise.all([fetchAdminUsers(), fetchAdminRoles()]);
      setUsers(usersRes.users);
      setRoles(rolesRes.roles);
      setNewRoleId((prev) => {
        if (prev && rolesRes.roles.some((r) => r.id === prev)) return prev;
        const defaultRole =
          rolesRes.roles.find((r) => r.slug === "association-admin") ?? rolesRes.roles[0];
        return defaultRole?.id ?? "";
      });
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : "Failed to load users and roles.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchAdminUsers(), fetchAdminRoles()])
      .then(([usersRes, rolesRes]) => {
        if (cancelled) return;
        setUsers(usersRes.users);
        setRoles(rolesRes.roles);
        setNewRoleId((prev) => {
          if (prev && rolesRes.roles.some((r) => r.id === prev)) return prev;
          const defaultRole =
            rolesRes.roles.find((r) => r.slug === "association-admin") ?? rolesRes.roles[0];
          return defaultRole?.id ?? "";
        });
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMessage(
            err instanceof ApiError ? err.message : "Failed to load users and roles.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleCreateUser = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isCreating) return;

    setErrorMessage(null);
    setFeedbackMessage(null);

    if (!newFullName.trim() || !newEmail.trim() || !newRoleId) {
      setErrorMessage("Full name, email, and role are required.");
      return;
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setErrorMessage(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
      return;
    }

    setIsCreating(true);
    try {
      const res = await createAdminUserRequest({
        fullName: newFullName.trim(),
        email: newEmail.trim().toLowerCase(),
        password: newPassword,
        roleId: newRoleId,
        isActive: newIsActive,
      });
      setUsers((prev) => [res.user, ...prev]);
      setNewFullName("");
      setNewEmail("");
      setNewPassword("");
      setNewIsActive(true);
      setShowCreateForm(false);
      setFeedbackMessage(`Created account for ${res.user.fullName} (${res.user.email}).`);
      onUsersOrRolesChanged?.();
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : "Failed to create user.");
    } finally {
      setIsCreating(false);
    }
  };

  const openEditModal = (user: AdminUserRecord) => {
    setEditingUser(user);
    setEditFullName(user.fullName);
    setEditEmail(user.email);
    setEditRoleId(user.role?.id ?? "");
    setEditIsActive(user.isActive);
    setEditPassword("");
    setErrorMessage(null);
    setFeedbackMessage(null);
  };

  const handleSaveEdit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingUser || isSavingEdit) return;

    setErrorMessage(null);
    setFeedbackMessage(null);

    if (editPassword && editPassword.length < MIN_PASSWORD_LENGTH) {
      setErrorMessage(`New password must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
      return;
    }

    setIsSavingEdit(true);
    try {
      const res = await updateAdminUserRequest(editingUser.id, {
        fullName: editFullName.trim(),
        email: editEmail.trim().toLowerCase(),
        roleId: editRoleId,
        isActive: editIsActive,
        ...(editPassword ? { password: editPassword } : {}),
      });
      setUsers((prev) => prev.map((u) => (u.id === res.user.id ? res.user : u)));
      setEditingUser(null);
      setEditPassword("");
      setFeedbackMessage(`Updated account for ${res.user.fullName}.`);
      onUsersOrRolesChanged?.();
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : "Failed to update user.");
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleToggleActive = async (target: AdminUserRecord) => {
    if (busyUserId) return;
    setBusyUserId(target.id);
    setErrorMessage(null);
    setFeedbackMessage(null);
    try {
      const res = await updateAdminUserRequest(target.id, { isActive: !target.isActive });
      setUsers((prev) => prev.map((u) => (u.id === res.user.id ? res.user : u)));
      setFeedbackMessage(
        `${res.user.fullName} is now ${res.user.isActive ? "Active" : "Inactive"}.`,
      );
      onUsersOrRolesChanged?.();
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : "Failed to update user status.");
    } finally {
      setBusyUserId(null);
    }
  };

  const handleDeleteUser = async (target: AdminUserRecord) => {
    if (busyUserId) return;
    const confirmed = window.confirm(
      `Delete user "${target.fullName}" (${target.email})? This cannot be undone.`,
    );
    if (!confirmed) return;

    setBusyUserId(target.id);
    setErrorMessage(null);
    setFeedbackMessage(null);
    try {
      await deleteAdminUserRequest(target.id);
      setUsers((prev) => prev.filter((u) => u.id !== target.id));
      setFeedbackMessage(`Deleted account ${target.email}.`);
      onUsersOrRolesChanged?.();
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : "Failed to delete user.");
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="sdwa-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight">User &amp; Role Assignments</h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
            Create staff/coordinator accounts, assign SDWA RBAC roles, reset passwords, or
            activate/deactivate access.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={isLoading}
            className="btn-ghost"
          >
            <span>Refresh</span>
          </button>
          {canCreate && (
            <button
              type="button"
              onClick={() => {
                setShowCreateForm((prev) => !prev);
                setErrorMessage(null);
              }}
              className="btn-primary"
            >
              <span>{showCreateForm ? "Cancel" : "Add Staff User"}</span>
              <Icon name={showCreateForm ? "close" : "users"} size={16} />
            </button>
          )}
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-[#9d183f]/60 bg-[#9d183f]/15 px-4 py-3 text-xs sm:text-sm font-semibold text-[#fecdd3] flex items-start gap-2.5"
        >
          <Icon name="info" size={16} className="shrink-0 mt-0.5 text-[#fda4af]" />
          <span>{errorMessage}</span>
        </div>
      )}

      {feedbackMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-200 flex items-start gap-2.5"
        >
          <Icon name="check" size={16} className="shrink-0 mt-0.5 text-emerald-300" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {showCreateForm && (
        <form onSubmit={handleCreateUser} className="sdwa-card p-6 space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
            <h3 className="text-base font-extrabold">Create New SDWA User</h3>
            <span className="text-[11px] font-bold text-[var(--gold-text)]">
              Minimum {MIN_PASSWORD_LENGTH}-character password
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
                value={newFullName}
                onChange={(e) => setNewFullName(e.target.value)}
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
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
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
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  className="text-[11px] font-bold text-[var(--muted)] hover:text-[var(--gold-text)] cursor-pointer"
                >
                  {showNewPassword ? "Hide" : "Show"}
                </button>
              </div>
              <input
                id="new-user-password"
                type={showNewPassword ? "text" : "password"}
                required
                minLength={MIN_PASSWORD_LENGTH}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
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
                value={newRoleId}
                onChange={(e) => setNewRoleId(e.target.value)}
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
                checked={newIsActive}
                onChange={(e) => setNewIsActive(e.target.checked)}
                className="accent-[#ffbf2f] w-4 h-4"
              />
              <span>Account active immediately</span>
            </label>

            <button type="submit" disabled={isCreating} className="btn-primary disabled:opacity-60">
              <span>{isCreating ? "Creating Account..." : "Create User Account"}</span>
              <Icon name="check" size={16} />
            </button>
          </div>
        </form>
      )}

      {editingUser && (
        <form onSubmit={handleSaveEdit} className="sdwa-card p-6 space-y-5 border-[var(--gold)]/45">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
            <h3 className="text-base font-extrabold">
              Edit User: <span className="text-[var(--gold-text)]">{editingUser.fullName}</span>
            </h3>
            <button
              type="button"
              onClick={() => setEditingUser(null)}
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
                value={editFullName}
                onChange={(e) => setEditFullName(e.target.value)}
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
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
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
                value={editRoleId}
                onChange={(e) => setEditRoleId(e.target.value)}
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
                value={editPassword}
                onChange={(e) => setEditPassword(e.target.value)}
                placeholder={`Leave blank to keep existing (min ${MIN_PASSWORD_LENGTH} chars)`}
                className="sdwa-input"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold">
              <input
                type="checkbox"
                checked={editIsActive}
                disabled={editingUser.id === currentUserId}
                onChange={(e) => setEditIsActive(e.target.checked)}
                className="accent-[#ffbf2f] w-4 h-4"
              />
              <span>Account active</span>
            </label>

            <button
              type="submit"
              disabled={isSavingEdit}
              className="btn-primary disabled:opacity-60"
            >
              <span>{isSavingEdit ? "Saving Changes..." : "Save User Changes"}</span>
              <Icon name="check" size={16} />
            </button>
          </div>
        </form>
      )}

      {/* Users Table / Cards */}
      <div className="sdwa-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-[var(--muted)]">
            Loading SDWA user directory...
          </div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--muted)]">No user accounts found.</div>
        ) : (
          <div className="divide-y divide-[var(--line)]">
            {users.map((u) => {
              const isSelf = u.id === currentUserId;
              const isBusy = busyUserId === u.id;
              const targetIsPlatformAdmin = u.role?.slug === "platform-admin";
              const protectedFromCaller = targetIsPlatformAdmin && !isPlatformAdmin;
              return (
                <div
                  key={u.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-base font-extrabold">{u.fullName}</strong>
                      {isSelf && (
                        <span className="rounded-full border border-[var(--gold)]/45 bg-[var(--gold)]/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                          You
                        </span>
                      )}
                      {u.isActive ? (
                        <span className="verified-pill">
                          <Icon name="check" size={11} />
                          Active
                        </span>
                      ) : (
                        <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--muted)]">
                          Inactive
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
                      <span>{u.email}</span>
                      <span>
                        Role:{" "}
                        <strong className="text-[var(--gold-text)]">
                          {u.role?.name ?? "Unassigned"}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => openEditModal(u)}
                        disabled={isBusy || protectedFromCaller}
                        title={
                          protectedFromCaller
                            ? "Platform Admin accounts can only be modified by a Platform Admin"
                            : undefined
                        }
                        className="btn-mini disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        <span>Edit</span>
                      </button>
                    )}
                    {canHide && (
                      <button
                        type="button"
                        onClick={() => void handleToggleActive(u)}
                        disabled={isBusy || isSelf || protectedFromCaller}
                        title={
                          isSelf
                            ? "You cannot deactivate your own session"
                            : protectedFromCaller
                              ? "Platform Admin accounts cannot be disabled by other roles"
                              : undefined
                        }
                        className="btn-mini disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        <span>{u.isActive ? "Deactivate" : "Activate"}</span>
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteUser(u)}
                        disabled={isBusy || isSelf || protectedFromCaller}
                        title={
                          isSelf
                            ? "You cannot delete your own account"
                            : protectedFromCaller
                              ? "Platform Admin accounts cannot be deleted by other roles"
                              : undefined
                        }
                        className="btn-mini hover:!bg-[#9d183f] hover:!text-white hover:!border-[#9d183f] disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagementPanel;

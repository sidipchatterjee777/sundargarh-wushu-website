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
import { AdminUserRowCard } from "./AdminUserRowCard";
import { CreateUserForm } from "./CreateUserForm";
import { EditUserForm } from "./EditUserForm";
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
        <CreateUserForm
          minPasswordLength={MIN_PASSWORD_LENGTH}
          fullName={newFullName}
          email={newEmail}
          password={newPassword}
          showPassword={showNewPassword}
          roleId={newRoleId}
          isActive={newIsActive}
          isCreating={isCreating}
          isPlatformAdmin={isPlatformAdmin}
          roles={roles}
          onFullNameChange={setNewFullName}
          onEmailChange={setNewEmail}
          onPasswordChange={setNewPassword}
          onToggleShowPassword={() => setShowNewPassword((prev) => !prev)}
          onRoleIdChange={setNewRoleId}
          onIsActiveChange={setNewIsActive}
          onSubmit={handleCreateUser}
        />
      )}

      {editingUser && (
        <EditUserForm
          editingUser={editingUser}
          currentUserId={currentUserId}
          minPasswordLength={MIN_PASSWORD_LENGTH}
          fullName={editFullName}
          email={editEmail}
          roleId={editRoleId}
          password={editPassword}
          isActive={editIsActive}
          isSavingEdit={isSavingEdit}
          isPlatformAdmin={isPlatformAdmin}
          roles={roles}
          onFullNameChange={setEditFullName}
          onEmailChange={setEditEmail}
          onRoleIdChange={setEditRoleId}
          onPasswordChange={setEditPassword}
          onIsActiveChange={setEditIsActive}
          onCancel={() => setEditingUser(null)}
          onSubmit={handleSaveEdit}
        />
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
                <AdminUserRowCard
                  key={u.id}
                  user={u}
                  isSelf={isSelf}
                  isBusy={isBusy}
                  protectedFromCaller={protectedFromCaller}
                  canEdit={canEdit}
                  canHide={canHide}
                  canDelete={canDelete}
                  onEdit={openEditModal}
                  onToggleActive={(target) => void handleToggleActive(target)}
                  onDelete={(target) => void handleDeleteUser(target)}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagementPanel;

import React, { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  ApiError,
  deleteAdminUserRequest,
  fetchAdminRoles,
  fetchAdminUsers,
  updateAdminUserRequest,
  type AdminRoleRecord,
  type AdminUserRecord,
} from "../../services/adminService";
import { fetchOrgUnits } from "../../services/rbacService";
import type { OrgUnitRecord } from "../../types/rbac";
import { Icon } from "../Icons";
import { AdminUserRowCard } from "./AdminUserRowCard";
import { CreateUserForm } from "./CreateUserForm";
import { EditUserForm } from "./EditUserForm";

interface UserManagementPanelProps {
  onUsersOrRolesChanged?: () => void;
}

const MIN_PASSWORD_LENGTH = 12;

export const UserManagementPanel: React.FC<UserManagementPanelProps> = ({
  onUsersOrRolesChanged,
}) => {
  const { user: currentUser, isPlatformAdmin, hasPermission } = useAuth();
  const currentUserId = currentUser?.id ?? "";
  const callerRank = currentUser?.authorityRank ?? (isPlatformAdmin ? 100 : 40);

  const canCreate = hasPermission("users.create");
  const canEdit = hasPermission("users.edit");
  const canHide = hasPermission("users.hide");
  const canDelete = hasPermission("users.delete");

  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [roles, setRoles] = useState<AdminRoleRecord[]>([]);
  const [orgUnits, setOrgUnits] = useState<OrgUnitRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUserRecord | null>(null);
  const [confirmToggleUserId, setConfirmToggleUserId] = useState<string | null>(null);
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState<string | null>(null);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  const loadData = useCallback(async (query = "") => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [usersRes, rolesRes, orgRes] = await Promise.all([
        fetchAdminUsers(query),
        fetchAdminRoles().catch(() => ({ roles: [] })),
        fetchOrgUnits().catch(() => ({ orgUnits: [] })),
      ]);
      setUsers(usersRes.users);
      setRoles(rolesRes.roles);
      setOrgUnits(orgRes.orgUnits);
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : "Failed to load users and roles.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetchAdminUsers(""),
      fetchAdminRoles().catch(() => ({ roles: [] })),
      fetchOrgUnits().catch(() => ({ orgUnits: [] })),
    ])
      .then(([usersRes, rolesRes, orgRes]) => {
        if (cancelled) return;
        setUsers(usersRes.users);
        setRoles(rolesRes.roles);
        setOrgUnits(orgRes.orgUnits);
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

  const handleToggleActive = async (target: AdminUserRecord) => {
    if (busyUserId) return;
    setBusyUserId(target.id);
    setErrorMessage(null);
    setFeedbackMessage(null);
    try {
      const res = await updateAdminUserRequest(target.id, { isActive: !target.isActive });
      setUsers((prev) => prev.map((u) => (u.id === res.user.id ? res.user : u)));
      setConfirmToggleUserId(null);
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

  const handleConfirmDelete = async (target: AdminUserRecord) => {
    if (busyUserId) return;
    setBusyUserId(target.id);
    setErrorMessage(null);
    setFeedbackMessage(null);
    try {
      await deleteAdminUserRequest(target.id);
      setUsers((prev) => prev.filter((u) => u.id !== target.id));
      setConfirmDeleteUserId(null);
      setFeedbackMessage(`Deleted account "${target.fullName}".`);
      onUsersOrRolesChanged?.();
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : "Failed to delete user.");
    } finally {
      setBusyUserId(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const emailMatch = u.email !== "[Restricted]" && u.email.toLowerCase().includes(q);
    return (
      u.fullName.toLowerCase().includes(q) ||
      emailMatch ||
      (u.role?.name ?? "").toLowerCase().includes(q) ||
      (u.orgUnit?.name ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="sdwa-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight">User &amp; Unit Assignments</h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
            Manage subordinate staff accounts, roles, organisation units, passwords, and active
            status within your authority scope.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search visible users..."
            aria-label="Search visible users"
            className="sdwa-input sm:w-52"
          />
          <button
            type="button"
            onClick={() => void loadData(searchQuery)}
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
          className="sdwa-alert-error rounded-xl border px-4 py-3 text-xs sm:text-sm font-semibold flex items-start gap-2.5"
        >
          <Icon name="info" size={16} className="shrink-0 mt-0.5 sdwa-alert-error-icon" />
          <span>{errorMessage}</span>
        </div>
      )}

      {feedbackMessage && (
        <div
          role="status"
          className="sdwa-alert-success rounded-xl border px-4 py-3 text-xs sm:text-sm font-semibold flex items-start gap-2.5"
        >
          <Icon name="check" size={16} className="shrink-0 mt-0.5 text-[var(--success-icon)]" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {showCreateForm && (
        <CreateUserForm
          minPasswordLength={MIN_PASSWORD_LENGTH}
          isPlatformAdmin={isPlatformAdmin}
          callerRank={callerRank}
          roles={roles}
          orgUnits={orgUnits}
          onError={setErrorMessage}
          onCreated={(created) => {
            setUsers((prev) => [created, ...prev]);
            setShowCreateForm(false);
            setFeedbackMessage(`Created account for ${created.fullName}.`);
            onUsersOrRolesChanged?.();
          }}
        />
      )}

      {editingUser && (
        <EditUserForm
          key={editingUser.id}
          editingUser={editingUser}
          currentUserId={currentUserId}
          minPasswordLength={MIN_PASSWORD_LENGTH}
          isPlatformAdmin={isPlatformAdmin}
          callerRank={callerRank}
          roles={roles}
          orgUnits={orgUnits}
          onCancel={() => setEditingUser(null)}
          onError={setErrorMessage}
          onSaved={(updated) => {
            setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
            setEditingUser(null);
            setFeedbackMessage(`Updated account for ${updated.fullName}.`);
            onUsersOrRolesChanged?.();
          }}
        />
      )}

      <div className="sdwa-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-[var(--muted)]">
            Loading SDWA user directory...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--muted)]">
            No user accounts below your authority rank matched the filter.
          </div>
        ) : (
          <div className="divide-y divide-[var(--line)]">
            {filteredUsers.map((u) => {
              const targetRank = u.role?.authorityRank ?? 30;
              const protectedFromCaller = !isPlatformAdmin && targetRank >= callerRank;
              return (
                <AdminUserRowCard
                  key={u.id}
                  user={u}
                  isSelf={u.id === currentUserId}
                  isBusy={busyUserId === u.id}
                  confirmingToggle={confirmToggleUserId === u.id}
                  confirmingDelete={confirmDeleteUserId === u.id}
                  protectedFromCaller={protectedFromCaller}
                  canEdit={canEdit}
                  canHide={canHide}
                  canDelete={canDelete}
                  onEdit={(target) => {
                    setEditingUser(target);
                    setErrorMessage(null);
                    setFeedbackMessage(null);
                  }}
                  onRequestToggle={(target) => {
                    setConfirmToggleUserId(target.id);
                    setConfirmDeleteUserId(null);
                  }}
                  onConfirmToggle={(target) => void handleToggleActive(target)}
                  onCancelToggle={() => setConfirmToggleUserId(null)}
                  onRequestDelete={(target) => {
                    setConfirmDeleteUserId(target.id);
                    setConfirmToggleUserId(null);
                  }}
                  onConfirmDelete={(target) => void handleConfirmDelete(target)}
                  onCancelDelete={() => setConfirmDeleteUserId(null)}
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

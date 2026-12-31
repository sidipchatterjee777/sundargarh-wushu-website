import React, { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  ApiError,
  deleteCustomRoleRequest,
  fetchAdminRoles,
  updateRoleRequest,
  type AdminRoleRecord,
} from "../../services/adminService";
import { fetchOrgUnits, fetchPermissionRegistry } from "../../services/rbacService";
import type { OrgUnitRecord, PermissionRegistryPayload } from "../../types/rbac";
import { Icon } from "../Icons";
import { RoleEditorPanel } from "./RoleEditorPanel";
import { RoleRowCard } from "./RoleRowCard";

export const RoleDirectoryPanel: React.FC = () => {
  const { user, isPlatformAdmin, hasPermission, refreshUser } = useAuth();
  const [roles, setRoles] = useState<AdminRoleRecord[]>([]);
  const [orgUnits, setOrgUnits] = useState<OrgUnitRecord[]>([]);
  const [registry, setRegistry] = useState<PermissionRegistryPayload | null>(null);
  const [selectedRoleId, setSelectedRoleId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [editorState, setEditorState] = useState<{
    mode: "create" | "edit" | "view";
    role: AdminRoleRecord | null;
  } | null>(null);
  const [confirmToggleId, setConfirmToggleId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [reassignRoleId, setReassignRoleId] = useState<string | null>(null);
  const [busyRoleId, setBusyRoleId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const canCreate = hasPermission("roles.create");
  const canEdit = hasPermission("roles.edit");
  const canActivate = hasPermission("roles.activate") || canEdit;
  const canDelete = hasPermission("roles.delete");
  const canReassignUsers = hasPermission("users.edit");
  const callerRank = user?.authorityRank ?? (isPlatformAdmin ? 100 : 40);
  const callerOrgScope = user?.orgScope ?? user?.role?.orgScope ?? "own";

  const loadRoles = useCallback(async (query = "") => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [rolesRes, regRes, orgRes] = await Promise.all([
        fetchAdminRoles(query),
        fetchPermissionRegistry().catch(() => null),
        fetchOrgUnits().catch(() => ({ orgUnits: [] })),
      ]);
      setRoles(rolesRes.roles);
      if (regRes) setRegistry(regRes);
      setOrgUnits(orgRes.orgUnits ?? []);
      setSelectedRoleId((prev) =>
        rolesRes.roles.some((r) => r.id === prev) ? prev : (rolesRes.roles[0]?.id ?? ""),
      );
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : "Failed to load RBAC roles.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetchAdminRoles(""),
      fetchPermissionRegistry().catch(() => null),
      fetchOrgUnits().catch(() => ({ orgUnits: [] })),
    ])
      .then(([rolesRes, regRes, orgRes]) => {
        if (cancelled) return;
        setRoles(rolesRes.roles);
        if (regRes) setRegistry(regRes);
        setOrgUnits(orgRes.orgUnits ?? []);
        setSelectedRoleId((prev) =>
          rolesRes.roles.some((r) => r.id === prev) ? prev : (rolesRes.roles[0]?.id ?? ""),
        );
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMessage(err instanceof ApiError ? err.message : "Failed to load RBAC roles.");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggleActive = async (role: AdminRoleRecord) => {
    if (busyRoleId) return;
    setBusyRoleId(role.id);
    setErrorMessage(null);
    setFeedbackMessage(null);
    try {
      const res = await updateRoleRequest(role.id, { isActive: !role.isActive });
      setRoles((prev) => prev.map((r) => (r.id === res.role.id ? res.role : r)));
      setConfirmToggleId(null);
      setFeedbackMessage(
        `Role "${res.role.name}" is now ${res.role.isActive ? "Active" : "Inactive"}.`,
      );
      void refreshUser();
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : "Unable to update role status.");
    } finally {
      setBusyRoleId(null);
    }
  };

  const handleDeleteRole = async (role: AdminRoleRecord) => {
    if (busyRoleId) return;
    setBusyRoleId(role.id);
    setErrorMessage(null);
    setFeedbackMessage(null);
    try {
      await deleteCustomRoleRequest(role.id);
      setRoles((prev) => prev.filter((r) => r.id !== role.id));
      setConfirmDeleteId(null);
      if (editorState?.role?.id === role.id) setEditorState(null);
      setFeedbackMessage(`Deleted role "${role.name}".`);
      void refreshUser();
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : "Unable to delete role.");
    } finally {
      setBusyRoleId(null);
    }
  };

  const visibleRoles = roles.filter((r) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      r.name.toLowerCase().includes(q) ||
      r.slug.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q)
    );
  });

  const selectedRole = visibleRoles.find((r) => r.id === selectedRoleId) ?? visibleRoles[0] ?? null;

  return (
    <div className="space-y-6">
      <div className="sdwa-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight">Roles &amp; Permissions Matrix</h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
            Create custom roles, assign category and field-level permissions, bind organisation
            scopes, and inspect hierarchy boundaries (Your rank: {callerRank}).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search visible roles..."
            aria-label="Search roles"
            className="sdwa-input sm:w-56"
          />
          <button
            type="button"
            onClick={() => void loadRoles(searchQuery)}
            disabled={isLoading}
            className="btn-ghost"
          >
            <span>Refresh</span>
          </button>
          {canCreate && registry && (
            <button
              type="button"
              onClick={() => {
                setEditorState({ mode: "create", role: null });
                setFeedbackMessage(null);
                setErrorMessage(null);
              }}
              className="btn-primary"
            >
              <span>Create New Role</span>
              <Icon name="shield" size={16} />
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

      {editorState && registry && (
        <RoleEditorPanel
          key={`${editorState.mode}-${editorState.role?.id ?? "new"}`}
          mode={editorState.mode}
          initialRole={editorState.role}
          registry={registry}
          orgUnits={orgUnits}
          callerRank={callerRank}
          callerOrgScope={callerOrgScope}
          callerPermissions={user?.permissions ?? []}
          isCallerPlatformAdmin={isPlatformAdmin}
          onCancel={() => setEditorState(null)}
          onSaved={(savedRole, msg) => {
            setRoles((prev) => {
              const exists = prev.some((r) => r.id === savedRole.id);
              return exists
                ? prev.map((r) => (r.id === savedRole.id ? savedRole : r))
                : [savedRole, ...prev];
            });
            setSelectedRoleId(savedRole.id);
            setEditorState(null);
            setFeedbackMessage(msg);
            void refreshUser();
          }}
        />
      )}

      {isLoading ? (
        <div className="sdwa-card p-8 text-center text-sm text-[var(--muted)]">
          Loading SDWA RBAC roles &amp; permissions...
        </div>
      ) : visibleRoles.length === 0 ? (
        <div className="sdwa-card p-8 text-center text-sm text-[var(--muted)]">
          No roles below your authority rank matched the search filter.
        </div>
      ) : (
        <div className="sdwa-card overflow-hidden divide-y divide-[var(--line)]">
          {visibleRoles.map((role) => (
            <RoleRowCard
              key={role.id}
              role={role}
              allRoles={roles}
              isSelected={selectedRole?.id === role.id}
              isBusy={busyRoleId === role.id}
              confirmingToggle={confirmToggleId === role.id}
              confirmingDelete={confirmDeleteId === role.id}
              reassigning={reassignRoleId === role.id}
              hasRegistry={Boolean(registry)}
              canEdit={canEdit}
              canActivate={canActivate}
              canDelete={canDelete}
              canReassignUsers={canReassignUsers}
              isPlatformAdmin={isPlatformAdmin}
              callerRank={callerRank}
              onViewDetails={(r) => {
                setSelectedRoleId(r.id);
                setEditorState({ mode: "view", role: r });
              }}
              onEdit={(r) => {
                setSelectedRoleId(r.id);
                setEditorState({ mode: "edit", role: r });
              }}
              onRequestToggle={(id) => {
                setConfirmToggleId(id);
                setConfirmDeleteId(null);
                setReassignRoleId(null);
              }}
              onCancelToggle={() => setConfirmToggleId(null)}
              onConfirmToggle={(r) => void handleToggleActive(r)}
              onRequestDelete={(id) => {
                setConfirmDeleteId(id);
                setConfirmToggleId(null);
                setReassignRoleId(null);
              }}
              onCancelDelete={() => setConfirmDeleteId(null)}
              onConfirmDelete={(r) => void handleDeleteRole(r)}
              onToggleReassign={(id) => {
                setReassignRoleId(id);
                setConfirmToggleId(null);
                setConfirmDeleteId(null);
              }}
              onReassignedDeleted={(deletedId, replId, count, msg) => {
                setRoles((prev) =>
                  prev
                    .filter((r) => r.id !== deletedId)
                    .map((r) => (r.id === replId ? { ...r, userCount: r.userCount + count } : r)),
                );
                setReassignRoleId(null);
                setFeedbackMessage(msg);
                void refreshUser();
              }}
              onError={setErrorMessage}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default RoleDirectoryPanel;

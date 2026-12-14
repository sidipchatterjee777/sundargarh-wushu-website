import React, { useCallback, useEffect, useState } from "react";
import { ApiError, fetchAdminRoles, type AdminRoleRecord } from "../../services/adminService";
import { Icon } from "../Icons";

export const RoleDirectoryPanel: React.FC = () => {
  const [roles, setRoles] = useState<AdminRoleRecord[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [permissionFilter, setPermissionFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadRoles = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetchAdminRoles();
      setRoles(res.roles);
      setSelectedRoleId((prev) =>
        prev && res.roles.some((r) => r.id === prev) ? prev : (res.roles[0]?.id ?? null),
      );
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : "Failed to load RBAC roles.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchAdminRoles()
      .then((res) => {
        if (cancelled) return;
        setRoles(res.roles);
        setSelectedRoleId((prev) =>
          prev && res.roles.some((r) => r.id === prev) ? prev : (res.roles[0]?.id ?? null),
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

  const selectedRole = roles.find((r) => r.id === selectedRoleId) ?? null;
  const query = permissionFilter.trim().toLowerCase();
  const filteredPermissions = selectedRole
    ? selectedRole.permissions.filter((p) => p.toLowerCase().includes(query))
    : [];

  return (
    <div className="space-y-6">
      <div className="sdwa-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight">SDWA RBAC Roles &amp; Policy</h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
            System roles mirror <code>SDWA_Permissions_Homework.md</code>. Platform settings (
            <code>look.*</code> and <code>navbar.edit</code>) remain locked to Platform Admin.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadRoles()}
          disabled={isLoading}
          className="btn-ghost shrink-0"
        >
          <span>Refresh Roles</span>
        </button>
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

      {isLoading ? (
        <div className="sdwa-card p-8 text-center text-sm text-[var(--muted)]">
          Loading roles from MongoDB...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-3">
            {roles.map((role) => {
              const isSelected = role.id === selectedRole?.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedRoleId(role.id)}
                  className={`sdwa-card w-full p-5 text-left transition-all cursor-pointer ${
                    isSelected
                      ? "border-[var(--gold)] bg-[var(--gold)]/10"
                      : "hover:border-white/30"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <strong className="block text-base font-extrabold">{role.name}</strong>
                      <code className="text-[11px] text-[var(--muted)]">{role.slug}</code>
                    </div>
                    {role.isSystemRole && (
                      <span className="rounded-full border border-[var(--gold)]/40 bg-[var(--gold)]/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--gold-text)] shrink-0">
                        System Role
                      </span>
                    )}
                  </div>
                  {role.description && (
                    <p className="mt-2 text-xs text-[var(--muted)] leading-relaxed">
                      {role.description}
                    </p>
                  )}
                  <div className="mt-3 pt-2.5 border-t border-[var(--line)] flex items-center justify-between text-[11px] font-bold">
                    <span className="text-[var(--gold-text)]">
                      {role.permissions.length} Permissions
                    </span>
                    <span className="text-[var(--muted)]">
                      {role.userCount} {role.userCount === 1 ? "User" : "Users"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            {selectedRole ? (
              <div className="sdwa-card p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
                  <div>
                    <h3 className="text-lg font-extrabold">{selectedRole.name}</h3>
                    <p className="text-xs text-[var(--muted)] mt-0.5">
                      Showing {filteredPermissions.length} of {selectedRole.permissions.length}{" "}
                      permissions
                    </p>
                  </div>
                  <input
                    type="search"
                    value={permissionFilter}
                    onChange={(e) => setPermissionFilter(e.target.value)}
                    placeholder="Filter e.g. events., look."
                    aria-label="Filter role permissions"
                    className="sdwa-input sm:w-56"
                  />
                </div>

                <div className="flex flex-wrap gap-2 max-h-[440px] overflow-y-auto pr-1">
                  {filteredPermissions.length === 0 ? (
                    <p className="text-xs text-[var(--muted)]">
                      No permissions match &ldquo;{permissionFilter}&rdquo;.
                    </p>
                  ) : (
                    filteredPermissions.map((perm) => (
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
            ) : (
              <div className="sdwa-card p-6 text-sm text-[var(--muted)]">
                Select a role to inspect its permissions.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RoleDirectoryPanel;

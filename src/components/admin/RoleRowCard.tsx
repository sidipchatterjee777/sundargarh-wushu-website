import React from "react";
import type { AdminRoleRecord } from "../../services/adminService";
import { RoleReassignDeleteBar } from "./RoleReassignDeleteBar";

interface RoleRowCardProps {
  role: AdminRoleRecord;
  allRoles: AdminRoleRecord[];
  isSelected: boolean;
  isBusy: boolean;
  confirmingToggle: boolean;
  confirmingDelete: boolean;
  reassigning: boolean;
  hasRegistry: boolean;
  canEdit: boolean;
  canActivate: boolean;
  canDelete: boolean;
  canReassignUsers: boolean;
  isPlatformAdmin: boolean;
  callerRank: number;
  onViewDetails: (role: AdminRoleRecord) => void;
  onEdit: (role: AdminRoleRecord) => void;
  onRequestToggle: (roleId: string) => void;
  onCancelToggle: () => void;
  onConfirmToggle: (role: AdminRoleRecord) => void;
  onRequestDelete: (roleId: string) => void;
  onCancelDelete: () => void;
  onConfirmDelete: (role: AdminRoleRecord) => void;
  onToggleReassign: (roleId: string | null) => void;
  onReassignedDeleted: (
    deletedId: string,
    replacementId: string,
    count: number,
    message: string,
  ) => void;
  onError: (message: string | null) => void;
}

export const RoleRowCard: React.FC<RoleRowCardProps> = ({
  role,
  allRoles,
  isSelected,
  isBusy,
  confirmingToggle,
  confirmingDelete,
  reassigning,
  hasRegistry,
  canEdit,
  canActivate,
  canDelete,
  canReassignUsers,
  isPlatformAdmin,
  callerRank,
  onViewDetails,
  onEdit,
  onRequestToggle,
  onCancelToggle,
  onConfirmToggle,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
  onToggleReassign,
  onReassignedDeleted,
  onError,
}) => (
  <div
    className={`p-5 flex flex-col xl:flex-row xl:flex-wrap xl:items-center justify-between gap-4 ${
      isSelected ? "bg-white/[0.02]" : ""
    }`}
  >
    <div className="space-y-1.5 min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <strong className="text-base font-extrabold">{role.name}</strong>
        <span className="sdwa-badge-platform rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
          Rank {role.authorityRank}
        </span>
        <span className="rounded-full border border-[var(--line)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-soft)]">
          Scope: {role.orgScope}
        </span>
        {role.isSystemRole && <span className="verified-pill">System Role</span>}
        <span
          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
            role.isActive
              ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
              : "border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-text)]"
          }`}
        >
          {role.isActive ? "Active" : "Inactive"}
        </span>
      </div>
      <p className="text-xs text-[var(--muted)] max-w-3xl">
        {role.description || "Custom role configured for unit operations."}
      </p>
      <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold text-[var(--text-soft)]">
        <span>
          Slug: <code>{role.slug}</code>
        </span>
        <span>
          {role.slug === "platform-admin" && role.isSystemRole
            ? `${role.permissions.length} stored · full registry access`
            : `${role.permissions.length} permissions`}
        </span>
        <span>
          {role.userCount} {role.userCount === 1 ? "user" : "users"} assigned
        </span>
      </div>
    </div>

    <div className="flex flex-wrap items-center gap-2 shrink-0">
      {hasRegistry && (
        <button type="button" onClick={() => onViewDetails(role)} className="btn-mini">
          <span>View Details</span>
        </button>
      )}
      {canEdit && hasRegistry && (!role.isSystemRole || isPlatformAdmin) && (
        <button type="button" onClick={() => onEdit(role)} className="btn-mini">
          <span>Edit</span>
        </button>
      )}
      {canActivate &&
        role.slug !== "platform-admin" &&
        (!role.isSystemRole || isPlatformAdmin) &&
        (confirmingToggle ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onConfirmToggle(role)}
              className="btn-mini sdwa-alert-error"
            >
              <span>Confirm {role.isActive ? "Deactivate" : "Activate"}</span>
            </button>
            <button type="button" onClick={onCancelToggle} className="btn-mini">
              <span>Cancel</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onRequestToggle(role.id)}
            className="btn-mini disabled:opacity-45"
          >
            <span>{role.isActive ? "Deactivate" : "Activate"}</span>
          </button>
        ))}
      {canDelete &&
        !role.isSystemRole &&
        (confirmingDelete ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onConfirmDelete(role)}
              className="btn-mini sdwa-alert-error"
            >
              <span>Confirm Delete</span>
            </button>
            <button type="button" onClick={onCancelDelete} className="btn-mini">
              <span>Cancel</span>
            </button>
          </div>
        ) : role.userCount > 0 ? (
          <button
            type="button"
            disabled={isBusy || !canReassignUsers}
            title={
              canReassignUsers
                ? "Reassign assigned users to another role before deleting"
                : "Requires users.edit permission to reassign assigned users"
            }
            onClick={() => onToggleReassign(reassigning ? null : role.id)}
            className="btn-mini disabled:opacity-45"
          >
            <span>Reassign &amp; Delete</span>
          </button>
        ) : (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onRequestDelete(role.id)}
            className="btn-mini disabled:opacity-45"
          >
            <span>Delete</span>
          </button>
        ))}
    </div>

    {reassigning && (
      <div className="w-full basis-full">
        <RoleReassignDeleteBar
          role={role}
          replacementCandidates={allRoles.filter(
            (cand) =>
              cand.id !== role.id &&
              cand.isActive &&
              (isPlatformAdmin || cand.authorityRank < callerRank),
          )}
          onCancel={() => onToggleReassign(null)}
          onError={onError}
          onCompleted={onReassignedDeleted}
        />
      </div>
    )}
  </div>
);

import React from "react";
import type { AdminUserRecord } from "../../services/adminService";
import { Icon } from "../Icons";

interface AdminUserRowCardProps {
  user: AdminUserRecord;
  isSelf: boolean;
  isBusy: boolean;
  protectedFromCaller: boolean;
  canEdit: boolean;
  canHide: boolean;
  canDelete: boolean;
  onEdit: (user: AdminUserRecord) => void;
  onToggleActive: (user: AdminUserRecord) => void;
  onDelete: (user: AdminUserRecord) => void;
}

export const AdminUserRowCard: React.FC<AdminUserRowCardProps> = ({
  user,
  isSelf,
  isBusy,
  protectedFromCaller,
  canEdit,
  canHide,
  canDelete,
  onEdit,
  onToggleActive,
  onDelete,
}) => (
  <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
    <div className="space-y-1.5 min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <strong className="text-base font-extrabold">{user.fullName}</strong>
        {isSelf && (
          <span className="rounded-full border border-[var(--gold)]/45 bg-[var(--gold)]/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
            You
          </span>
        )}
        {user.isActive ? (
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
        <span>{user.email}</span>
        <span>
          Role:{" "}
          <strong className="text-[var(--gold-text)]">{user.role?.name ?? "Unassigned"}</strong>
        </span>
      </div>
    </div>

    <div className="flex flex-wrap items-center gap-2 shrink-0">
      {canEdit && (
        <button
          type="button"
          onClick={() => onEdit(user)}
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
          onClick={() => onToggleActive(user)}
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
          <span>{user.isActive ? "Deactivate" : "Activate"}</span>
        </button>
      )}
      {canDelete && (
        <button
          type="button"
          onClick={() => onDelete(user)}
          disabled={isBusy || isSelf || protectedFromCaller}
          title={
            isSelf
              ? "You cannot delete your own account"
              : protectedFromCaller
                ? "Platform Admin accounts cannot be deleted by other roles"
                : undefined
          }
          className="btn-mini hover:!bg-[var(--red)] hover:!text-white hover:!border-[var(--red)] disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <span>Delete</span>
        </button>
      )}
    </div>
  </div>
);

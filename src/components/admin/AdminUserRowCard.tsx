import React from "react";
import type { AdminUserRecord } from "../../services/adminService";
import { Icon } from "../Icons";

interface AdminUserRowCardProps {
  user: AdminUserRecord;
  isSelf: boolean;
  isBusy: boolean;
  confirmingToggle: boolean;
  confirmingDelete: boolean;
  protectedFromCaller: boolean;
  canEdit: boolean;
  canHide: boolean;
  canDelete: boolean;
  onEdit: (user: AdminUserRecord) => void;
  onRequestToggle: (user: AdminUserRecord) => void;
  onConfirmToggle: (user: AdminUserRecord) => void;
  onCancelToggle: () => void;
  onRequestDelete: (user: AdminUserRecord) => void;
  onConfirmDelete: (user: AdminUserRecord) => void;
  onCancelDelete: () => void;
}

export const AdminUserRowCard: React.FC<AdminUserRowCardProps> = ({
  user,
  isSelf,
  isBusy,
  confirmingToggle,
  confirmingDelete,
  protectedFromCaller,
  canEdit,
  canHide,
  canDelete,
  onEdit,
  onRequestToggle,
  onConfirmToggle,
  onCancelToggle,
  onRequestDelete,
  onConfirmDelete,
  onCancelDelete,
}) => (
  <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
    <div className="space-y-1.5 min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <strong className="text-base font-extrabold">{user.fullName}</strong>
        {isSelf && (
          <span className="sdwa-badge-platform rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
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
        {user.orgUnit && (
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
              user.orgUnit.isActive === false
                ? "border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-text)]"
                : "border-[var(--line)] text-[var(--text-soft)]"
            }`}
          >
            {user.orgUnit.name} ({user.orgUnit.code})
            {user.orgUnit.isActive === false ? " · Inactive Unit" : ""}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
        <span>{user.email}</span>
        <span>
          Role:{" "}
          <strong className="text-[var(--gold-text)]">{user.role?.name ?? "Unassigned"}</strong>
          {user.role?.authorityRank ? ` · Rank ${user.role.authorityRank}` : ""}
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
              ? "Accounts at or above your authority rank cannot be modified"
              : undefined
          }
          className="btn-mini disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <span>Edit</span>
        </button>
      )}
      {canHide &&
        (confirmingToggle ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onConfirmToggle(user)}
              className="btn-mini sdwa-alert-error"
            >
              <span>Confirm {user.isActive ? "Deactivate" : "Activate"}</span>
            </button>
            <button type="button" onClick={onCancelToggle} className="btn-mini">
              <span>Cancel</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onRequestToggle(user)}
            disabled={isBusy || isSelf || protectedFromCaller}
            title={
              isSelf
                ? "You cannot deactivate your own session"
                : protectedFromCaller
                  ? "Accounts at or above your rank cannot be disabled"
                  : undefined
            }
            className="btn-mini disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <span>{user.isActive ? "Deactivate" : "Activate"}</span>
          </button>
        ))}
      {canDelete &&
        (confirmingDelete ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onConfirmDelete(user)}
              className="btn-mini sdwa-alert-error"
            >
              <span>Confirm Delete</span>
            </button>
            <button type="button" onClick={onCancelDelete} className="btn-mini">
              <span>Cancel</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onRequestDelete(user)}
            disabled={isBusy || isSelf || protectedFromCaller}
            title={
              isSelf
                ? "You cannot delete your own account"
                : protectedFromCaller
                  ? "Accounts at or above your rank cannot be deleted"
                  : undefined
            }
            className="btn-mini hover:!bg-[var(--red)] hover:!text-white hover:!border-[var(--red)] disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <span>Delete</span>
          </button>
        ))}
    </div>
  </div>
);

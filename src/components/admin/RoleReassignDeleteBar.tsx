import React, { useState } from "react";
import {
  ApiError,
  reassignAndDeleteRoleRequest,
  type AdminRoleRecord,
} from "../../services/adminService";
import { FormFieldError } from "../FormFieldError";

interface RoleReassignDeleteBarProps {
  role: AdminRoleRecord;
  replacementCandidates: AdminRoleRecord[];
  onCancel: () => void;
  onCompleted: (
    deletedRoleId: string,
    replacementRoleId: string,
    reassignedCount: number,
    message: string,
  ) => void;
  onError: (message: string | null) => void;
}

export const RoleReassignDeleteBar: React.FC<RoleReassignDeleteBarProps> = ({
  role,
  replacementCandidates,
  onCancel,
  onCompleted,
  onError,
}) => {
  const [replacementRoleId, setReplacementRoleId] = useState(
    () => replacementCandidates[0]?.id ?? "",
  );
  const [fieldError, setFieldError] = useState<string>("");
  const [isBusy, setIsBusy] = useState(false);

  const handleConfirm = async () => {
    if (isBusy) return;
    setFieldError("");
    onError(null);

    if (!replacementRoleId) {
      setFieldError("Select an active replacement role before deleting.");
      return;
    }

    setIsBusy(true);
    try {
      const res = await reassignAndDeleteRoleRequest(role.id, replacementRoleId);
      onCompleted(role.id, replacementRoleId, res.reassignedCount, res.message);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors?.replacementRoleId) {
          setFieldError(err.fieldErrors.replacementRoleId);
        } else {
          onError(err.message);
        }
      } else {
        onError("Unable to reassign users and delete role.");
      }
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="mt-3 pt-3 border-t border-[var(--line)] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
      <div className="space-y-1 flex-1 max-w-md">
        <label
          htmlFor={`reassign-select-${role.id}`}
          className="block text-[11px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
        >
          Reassign {role.userCount} user(s) to replacement role before deleting:
        </label>
        <select
          id={`reassign-select-${role.id}`}
          value={replacementRoleId}
          disabled={isBusy || replacementCandidates.length === 0}
          onChange={(e) => {
            setReplacementRoleId(e.target.value);
            setFieldError("");
          }}
          aria-invalid={Boolean(fieldError)}
          className={`sdwa-input ${fieldError ? "sdwa-input-error" : ""}`}
        >
          {replacementCandidates.length === 0 ? (
            <option value="">No active replacement roles available</option>
          ) : (
            replacementCandidates.map((cand) => (
              <option key={cand.id} value={cand.id}>
                {cand.name} (Rank {cand.authorityRank})
              </option>
            ))
          )}
        </select>
        <FormFieldError id={`reassign-err-${role.id}`} message={fieldError} />
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          disabled={isBusy || !replacementRoleId}
          onClick={() => void handleConfirm()}
          className="btn-mini sdwa-alert-error disabled:opacity-45"
        >
          <span>{isBusy ? "Reassigning..." : "Reassign & Confirm Delete"}</span>
        </button>
        <button type="button" disabled={isBusy} onClick={onCancel} className="btn-mini">
          <span>Cancel</span>
        </button>
      </div>
    </div>
  );
};

import React, { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { ApiError } from "../../lib/api";
import {
  deleteOrgUnitRequest,
  fetchOrgUnits,
  updateOrgUnitRequest,
} from "../../services/rbacService";
import type { OrgUnitRecord } from "../../types/rbac";
import { Icon } from "../Icons";
import { CreateOrgUnitForm, EditOrgUnitForm } from "./OrgUnitForms";

export const OrgUnitsPanel: React.FC = () => {
  const { hasPermission } = useAuth();
  const [units, setUnits] = useState<OrgUnitRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingUnit, setEditingUnit] = useState<OrgUnitRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const canCreate = hasPermission("orgunits.create");
  const canEdit = hasPermission("orgunits.edit");
  const canHide = hasPermission("orgunits.hide");
  const canDelete = hasPermission("orgunits.delete");

  const loadUnits = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetchOrgUnits();
      setUnits(res.orgUnits);
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : "Failed to load organisation units.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchOrgUnits()
      .then((res) => {
        if (!cancelled) setUnits(res.orgUnits);
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMessage(
            err instanceof ApiError ? err.message : "Failed to load organisation units.",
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

  const handleToggleActive = async (unit: OrgUnitRecord) => {
    if (busyId) return;
    setBusyId(unit.id);
    setErrorMessage(null);
    setFeedbackMessage(null);
    try {
      const res = await updateOrgUnitRequest(unit.id, { isActive: !unit.isActive });
      setUnits((prev) => prev.map((u) => (u.id === res.orgUnit.id ? res.orgUnit : u)));
      setFeedbackMessage(
        `${res.orgUnit.name} is now ${res.orgUnit.isActive ? "Active" : "Inactive"}.`,
      );
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : "Failed to update unit status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (unit: OrgUnitRecord) => {
    if (busyId) return;
    setBusyId(unit.id);
    setErrorMessage(null);
    setFeedbackMessage(null);
    try {
      await deleteOrgUnitRequest(unit.id);
      setUnits((prev) => prev.filter((u) => u.id !== unit.id));
      setConfirmDeleteId(null);
      setFeedbackMessage(`Deleted organisation unit "${unit.name}".`);
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : "Failed to delete unit.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="sdwa-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight">Organisation Units &amp; Scope</h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
            Manage SDWA District HQ, block zones, affiliated clubs, and committees. Subtree
            boundaries isolate user management and scoped operations.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => void loadUnits()}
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
              <span>{showCreateForm ? "Cancel" : "Add Unit"}</span>
              <Icon name={showCreateForm ? "close" : "building"} size={16} />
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

      {units.some((u) => !u.isActive && u.userCount > 0) && (
        <div
          role="status"
          className="sdwa-alert-error rounded-xl border px-4 py-3 text-xs sm:text-sm font-semibold flex items-start gap-2.5"
        >
          <Icon name="info" size={16} className="shrink-0 mt-0.5 sdwa-alert-error-icon" />
          <span>
            Review required: {units.filter((u) => !u.isActive && u.userCount > 0).length} inactive
            organisation unit(s) still have assigned staff accounts. Move affected users to active
            units before deletion.
          </span>
        </div>
      )}

      {showCreateForm && (
        <CreateOrgUnitForm
          units={units}
          onError={setErrorMessage}
          onCreated={(created) => {
            setUnits((prev) => [...prev, created]);
            setShowCreateForm(false);
            setFeedbackMessage(`Created organisation unit "${created.name}".`);
          }}
        />
      )}

      {editingUnit && (
        <EditOrgUnitForm
          key={editingUnit.id}
          unit={editingUnit}
          onCancel={() => setEditingUnit(null)}
          onError={setErrorMessage}
          onSaved={(saved) => {
            setUnits((prev) => prev.map((u) => (u.id === saved.id ? saved : u)));
            setEditingUnit(null);
            setFeedbackMessage(`Updated "${saved.name}".`);
          }}
        />
      )}

      <div className="sdwa-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-[var(--muted)]">
            Loading organisation hierarchy...
          </div>
        ) : units.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--muted)]">
            No organisation units visible in your scope.
          </div>
        ) : (
          <div className="divide-y divide-[var(--line)]">
            {units.map((unit) => {
              const inactiveNeedsReview = !unit.isActive && unit.userCount > 0;
              return (
                <div
                  key={unit.id}
                  className={`p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                    inactiveNeedsReview ? "bg-[var(--danger-bg)]/35" : ""
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-base font-extrabold">{unit.name}</strong>
                      <code className="rounded border border-[var(--line)] px-2 py-0.5 text-[10px] font-bold">
                        {unit.code}
                      </code>
                      <span className="sdwa-badge-platform rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase">
                        {unit.type}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                          unit.isActive
                            ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                            : "border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-text)]"
                        }`}
                      >
                        {unit.isActive ? "Active" : "Inactive"}
                      </span>
                      {inactiveNeedsReview && (
                        <span className="rounded-full border border-[var(--danger-border)] bg-[var(--danger-bg)] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[var(--danger-text)]">
                          Reassign {unit.userCount} User{unit.userCount === 1 ? "" : "s"}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--muted)]">
                      {unit.description || "No description"}
                    </p>
                    <div className="flex flex-wrap gap-4 text-[11px] text-[var(--text-soft)]">
                      <span>
                        Parent: <strong>{unit.parentName ?? "District Root"}</strong>
                      </span>
                      <span>
                        Assigned users: <strong>{unit.userCount}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => setEditingUnit(unit)}
                        className="btn-mini"
                      >
                        <span>Edit</span>
                      </button>
                    )}
                    {canHide && unit.parentId && (
                      <button
                        type="button"
                        disabled={busyId === unit.id}
                        onClick={() => void handleToggleActive(unit)}
                        className="btn-mini"
                      >
                        <span>{unit.isActive ? "Deactivate" : "Activate"}</span>
                      </button>
                    )}
                    {canDelete &&
                      unit.parentId &&
                      (confirmDeleteId === unit.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === unit.id}
                            onClick={() => void handleDelete(unit)}
                            className="btn-mini sdwa-alert-error"
                          >
                            <span>Confirm Delete</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="btn-mini"
                          >
                            <span>Cancel</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={unit.userCount > 0}
                          title={
                            unit.userCount > 0
                              ? "Reassign users before deleting unit"
                              : "Delete unit"
                          }
                          onClick={() => setConfirmDeleteId(unit.id)}
                          className="btn-mini disabled:opacity-45"
                        >
                          <span>Delete</span>
                        </button>
                      ))}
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

import React, { useMemo, useState } from "react";
import type {
  PermissionActionColumn,
  PermissionCategory,
  PermissionDefinition,
  PermissionMatrixRow,
} from "../../types/rbac";

interface PermissionMatrixViewProps {
  categories: PermissionCategory[];
  actions: PermissionActionColumn[];
  permissions: PermissionDefinition[];
  matrixRows: PermissionMatrixRow[];
  selectedPermissions: string[];
  callerPermissions: string[];
  isCallerPlatformAdmin: boolean;
  readOnly?: boolean;
  onTogglePermission: (key: string) => void;
  onSelectKeys: (keys: string[], mode: "add" | "remove") => void;
}

export const PermissionMatrixView: React.FC<PermissionMatrixViewProps> = ({
  categories,
  actions,
  permissions,
  matrixRows,
  selectedPermissions,
  callerPermissions,
  isCallerPlatformAdmin,
  readOnly = false,
  onTogglePermission,
  onSelectKeys,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const selectedSet = useMemo(() => new Set(selectedPermissions), [selectedPermissions]);
  const callerSet = useMemo(() => new Set(callerPermissions), [callerPermissions]);
  const permDefMap = useMemo(() => new Map(permissions.map((p) => [p.key, p])), [permissions]);

  const filteredRows = useMemo(
    () =>
      activeCategory === "all"
        ? matrixRows
        : matrixRows.filter((row) => row.categoryId === activeCategory),
    [matrixRows, activeCategory],
  );

  const assignableVisibleKeys = useMemo(() => {
    const keys: string[] = [];
    for (const row of filteredRows) {
      for (const permKey of Object.values(row.actions)) {
        if (!permKey) continue;
        const def = permDefMap.get(permKey);
        if (!def) continue;
        if (isCallerPlatformAdmin || (!def.platformOnly && callerSet.has(permKey))) {
          keys.push(permKey);
        }
      }
    }
    return keys;
  }, [filteredRows, permDefMap, isCallerPlatformAdmin, callerSet]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={`filter-pill ${activeCategory === "all" ? "active" : ""}`}
          >
            All Modules ({matrixRows.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`filter-pill ${activeCategory === cat.id ? "active" : ""}`}
            >
              {cat.title}
            </button>
          ))}
        </div>

        {!readOnly && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onSelectKeys(assignableVisibleKeys, "add")}
              disabled={assignableVisibleKeys.length === 0}
              className="btn-mini disabled:opacity-45"
            >
              <span>Select All</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectKeys(assignableVisibleKeys, "remove")}
              disabled={assignableVisibleKeys.length === 0}
              className="btn-mini disabled:opacity-45"
            >
              <span>Clear All</span>
            </button>
          </div>
        )}
      </div>

      <div className="overflow-x-auto sdwa-subcard">
        <table className="sdwa-matrix-table w-full text-left border-collapse text-xs">
          <thead>
            <tr className="text-[11px] uppercase tracking-wider text-[var(--gold-text)] bg-white/[0.03]">
              <th className="py-3 px-4 font-extrabold min-w-[240px]">Module / Section / Field</th>
              {actions.map((col) => (
                <th key={col.key} className="py-3 px-3 text-center font-extrabold">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredRows.map((row) => (
              <tr key={row.moduleKey} className="sdwa-matrix-row">
                <td className="py-2.5 px-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-[var(--text-main)]">{row.moduleLabel}</span>
                    {row.level === "field" && (
                      <span className="sdwa-badge-sensitive rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase">
                        Field
                      </span>
                    )}
                  </div>
                  <code className="text-[10px] text-[var(--muted)]">{row.moduleKey}</code>
                </td>
                {actions.map((col) => {
                  const permKey = row.actions[col.key];
                  if (!permKey) {
                    return (
                      <td key={col.key} className="py-2.5 px-3 text-center text-[var(--muted)]/50">
                        —
                      </td>
                    );
                  }
                  const def = permDefMap.get(permKey);
                  const checked = selectedSet.has(permKey);
                  const allowed =
                    !readOnly &&
                    Boolean(def) &&
                    (isCallerPlatformAdmin || (!def?.platformOnly && callerSet.has(permKey)));

                  return (
                    <td key={col.key} className="py-2.5 px-3 text-center">
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={!allowed}
                        onChange={() => onTogglePermission(permKey)}
                        aria-label={`${row.moduleLabel}: ${col.label}`}
                        title={permKey}
                        className="accent-[var(--gold)] w-4 h-4 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

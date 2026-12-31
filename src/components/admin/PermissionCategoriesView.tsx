import React, { useMemo, useState } from "react";
import type { PermissionCategory, PermissionDefinition } from "../../types/rbac";
import { Icon } from "../Icons";

interface PermissionCategoriesViewProps {
  categories: PermissionCategory[];
  permissions: PermissionDefinition[];
  selectedPermissions: string[];
  callerPermissions: string[];
  isCallerPlatformAdmin: boolean;
  readOnly?: boolean;
  onTogglePermission: (key: string) => void;
  onSelectKeys: (keys: string[], mode: "add" | "remove") => void;
}

export const PermissionCategoriesView: React.FC<PermissionCategoriesViewProps> = ({
  categories,
  permissions,
  selectedPermissions,
  callerPermissions,
  isCallerPlatformAdmin,
  readOnly = false,
  onTogglePermission,
  onSelectKeys,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedIds, setExpandedIds] = useState<string[]>(() =>
    categories.slice(0, 2).map((c) => c.id),
  );

  const selectedSet = useMemo(() => new Set(selectedPermissions), [selectedPermissions]);
  const callerSet = useMemo(() => new Set(callerPermissions), [callerPermissions]);
  const query = searchQuery.trim().toLowerCase();

  const canAssignPermission = (perm: PermissionDefinition): boolean => {
    if (readOnly) return false;
    if (isCallerPlatformAdmin) return true;
    if (perm.platformOnly) return false;
    return callerSet.has(perm.key);
  };

  const toggleCategoryOpen = (categoryId: string) => {
    setExpandedIds((prev) =>
      prev.includes(categoryId) ? prev.filter((id) => id !== categoryId) : [...prev, categoryId],
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search permissions by module, field, or action..."
          aria-label="Search permissions by category"
          className="sdwa-input sm:max-w-sm"
        />
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setExpandedIds(categories.map((c) => c.id))}
            className="btn-mini"
          >
            <span>Expand all</span>
          </button>
          <button type="button" onClick={() => setExpandedIds([])} className="btn-mini">
            <span>Collapse all</span>
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {categories.map((category) => {
          const categoryPerms = permissions.filter((p) => {
            if (p.categoryId !== category.id) return false;
            if (!query) return true;
            return (
              p.label.toLowerCase().includes(query) ||
              p.key.toLowerCase().includes(query) ||
              p.description.toLowerCase().includes(query)
            );
          });

          if (query && categoryPerms.length === 0) return null;

          const selectedCount = categoryPerms.filter((p) => selectedSet.has(p.key)).length;
          const assignableKeys = categoryPerms.filter(canAssignPermission).map((p) => p.key);
          const allAssignableSelected =
            assignableKeys.length > 0 && assignableKeys.every((k) => selectedSet.has(k));
          const isExpanded = Boolean(query) || expandedIds.includes(category.id);

          return (
            <section key={category.id} className="sdwa-subcard overflow-hidden">
              <div className="px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 bg-white/[0.02]">
                <button
                  type="button"
                  onClick={() => toggleCategoryOpen(category.id)}
                  aria-expanded={isExpanded}
                  className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
                >
                  <Icon
                    name="chevron"
                    size={16}
                    className={`shrink-0 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                  />
                  <div className="min-w-0">
                    <h4 className="text-sm font-extrabold">{category.title}</h4>
                    <p className="text-[11px] text-[var(--muted)] truncate">
                      {category.description}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-bold text-[var(--gold-text)]">
                    {selectedCount} of {categoryPerms.length} permissions
                  </span>
                  {!readOnly && assignableKeys.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        onSelectKeys(assignableKeys, allAssignableSelected ? "remove" : "add")
                      }
                      aria-label={
                        allAssignableSelected
                          ? `Clear permissions in ${category.title}`
                          : `Select all permissions in ${category.title}`
                      }
                      className="btn-mini"
                    >
                      <span>{allAssignableSelected ? "Clear category" : "Select all"}</span>
                    </button>
                  )}
                </div>
              </div>

              {isExpanded && (
                <div className="p-4 pt-3 border-t border-[var(--line)] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {categoryPerms.map((perm) => {
                    const checked = selectedSet.has(perm.key);
                    const allowed = canAssignPermission(perm);

                    return (
                      <label
                        key={perm.key}
                        htmlFor={`perm-cat-${perm.key}`}
                        className={`sdwa-perm-tile p-3.5 flex items-start gap-3 ${
                          checked ? "sdwa-perm-tile-selected" : ""
                        } ${allowed ? "cursor-pointer" : "opacity-60 cursor-not-allowed"}`}
                      >
                        <input
                          id={`perm-cat-${perm.key}`}
                          type="checkbox"
                          checked={checked}
                          disabled={!allowed}
                          onChange={() => onTogglePermission(perm.key)}
                          aria-label={perm.label}
                          className="accent-[var(--gold)] mt-0.5 w-4 h-4 shrink-0"
                        />
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-extrabold">{perm.label}</span>
                            {perm.platformOnly && (
                              <span className="sdwa-badge-platform rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider">
                                Platform Admin Only
                              </span>
                            )}
                            {perm.level === "field" && (
                              <span className="sdwa-badge-sensitive rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider">
                                Field
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[var(--muted)] leading-snug">
                            {perm.description}
                          </p>
                          <code className="block text-[10px] text-[var(--text-soft)]/75">
                            {perm.key}
                          </code>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};

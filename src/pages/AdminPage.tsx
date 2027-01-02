import React, { useState } from "react";
import { Icon, type IconName } from "../components/Icons";
import { AccountSecurityPanel } from "../components/admin/AccountSecurityPanel";
import {
  ADMIN_MODULES,
  AdminModulesGrid,
  type AdminTab,
} from "../components/admin/AdminModulesGrid";
import { AuditLogPanel } from "../components/admin/AuditLogPanel";
import { CmsWorkspacePanel } from "../components/admin/cms/CmsWorkspacePanel";
import { EnquiryInboxPanel } from "../components/admin/enquiries/EnquiryInboxPanel";
import { OrgUnitsPanel } from "../components/admin/OrgUnitsPanel";
import { RoleDirectoryPanel } from "../components/admin/RoleDirectoryPanel";
import { UserManagementPanel } from "../components/admin/UserManagementPanel";
import { useAuth } from "../context/AuthContext";
import { CMS_SCHEMAS } from "../data/cmsSchemas";
import { Link, useRouter } from "../router";

export const AdminPage: React.FC = () => {
  const { user, logout, hasPermission, hasAnyPermission } = useAuth();
  const { navigate } = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (!user) return null;

  const canViewUsers = hasAnyPermission([
    "users.view",
    "users.view_own_unit",
    "users.view_below_units",
  ]);
  const canViewRoles = hasPermission("roles.view");
  const canViewOrgUnits = hasPermission("orgunits.view");
  const canViewAuditLogs = hasPermission("audit.view");
  const canViewEnquiries = hasPermission("messages.view");
  const canViewCms = hasAnyPermission(CMS_SCHEMAS.map((s) => `${s.key}.view`));

  const visibleModules = ADMIN_MODULES.filter((mod) => hasAnyPermission(mod.permissions));

  const navTabs: Array<{ id: AdminTab; label: string; icon: IconName }> = [
    { id: "overview", label: "Overview", icon: "spark" },
    ...(canViewCms
      ? [{ id: "cms" as const, label: "Website Content", icon: "fileText" as const }]
      : []),
    ...(canViewEnquiries
      ? [{ id: "enquiries" as const, label: "Enquiries", icon: "mail" as const }]
      : []),
    ...(canViewUsers
      ? [{ id: "users" as const, label: "Users & Access", icon: "users" as const }]
      : []),
    ...(canViewRoles
      ? [{ id: "roles" as const, label: "Roles & Permissions", icon: "shield" as const }]
      : []),
    ...(canViewOrgUnits
      ? [{ id: "org-units" as const, label: "Organisation Units", icon: "building" as const }]
      : []),
    ...(canViewAuditLogs
      ? [{ id: "audit" as const, label: "Audit Logs", icon: "fileText" as const }]
      : []),
    { id: "account", label: `My Account (${user.permissions.length})`, icon: "check" },
  ];

  const effectiveTab = navTabs.some((t) => t.id === activeTab) ? activeTab : "overview";

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      navigate("/login");
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <section className="pt-36 pb-20 md:pt-44 md:pb-24 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Session Header Shell */}
        <div className="sdwa-card relative overflow-hidden p-6 sm:p-8">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-[2px] rounded-full sdwa-accent-rule"
          />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="section-kicker">
                  <span>SDWA ERP · Admin Dashboard</span>
                </span>
                <span className="verified-pill">
                  <Icon name="check" size={12} />
                  Authenticated Session
                </span>
                <span className="rounded-full border border-[var(--gold)]/40 bg-[var(--gold)]/15 px-3 py-0.5 text-[11px] font-extrabold text-[var(--gold-text)]">
                  {user.role.name}
                  {user.authorityRank ? ` · Rank ${user.authorityRank}` : ""}
                </span>
                {user.orgUnit && (
                  <span className="rounded-full border border-[var(--line)] px-3 py-0.5 text-[11px] font-bold text-[var(--text-soft)]">
                    Unit: {user.orgUnit.name}
                  </span>
                )}
              </div>

              <h1 className="display-heading text-3xl sm:text-4xl">
                Welcome, <em>{user.fullName}</em>
              </h1>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm text-[var(--muted)]">
                <span>
                  Email: <strong className="text-[var(--text-main)]">{user.email}</strong>
                </span>
                <span>
                  Role Slug: <code>{user.role.slug}</code>
                </span>
                <span>
                  Granted Permissions:{" "}
                  <strong className="text-[var(--gold-text)]">{user.permissions.length}</strong>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link to="/" className="btn-ghost">
                <span>Public Website</span>
                <Icon name="arrow" size={16} />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="btn-primary disabled:opacity-60"
              >
                <span>{isLoggingOut ? "Signing Out..." : "Sign Out"}</span>
              </button>
            </div>
          </div>

          {/* Role-Aware Admin Navigation Tabs */}
          <div
            className="mt-6 pt-5 border-t border-[var(--line)] flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Admin dashboard sections"
          >
            {navTabs.map((tab) => {
              const selected = effectiveTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`filter-pill inline-flex items-center gap-2${
                    selected ? " active" : ""
                  }`}
                >
                  <Icon name={tab.icon} size={14} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Tab Content */}
        {effectiveTab === "overview" && (
          <AdminModulesGrid
            visibleModules={visibleModules}
            grantedPermissions={user.permissions}
            canViewUsers={canViewUsers}
            canViewRoles={canViewRoles}
            canViewEnquiries={canViewEnquiries}
            canViewCms={canViewCms}
            onOpenTab={setActiveTab}
          />
        )}

        {effectiveTab === "cms" && canViewCms && <CmsWorkspacePanel />}

        {effectiveTab === "enquiries" && canViewEnquiries && <EnquiryInboxPanel />}

        {effectiveTab === "users" && canViewUsers && <UserManagementPanel />}

        {effectiveTab === "roles" && canViewRoles && <RoleDirectoryPanel />}

        {effectiveTab === "org-units" && canViewOrgUnits && <OrgUnitsPanel />}

        {effectiveTab === "audit" && canViewAuditLogs && <AuditLogPanel />}

        {effectiveTab === "account" && <AccountSecurityPanel permissions={user.permissions} />}
      </div>
    </section>
  );
};

export default AdminPage;

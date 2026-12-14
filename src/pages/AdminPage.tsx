import React, { useState } from "react";
import { Icon, type IconName } from "../components/Icons";
import { RoleDirectoryPanel } from "../components/admin/RoleDirectoryPanel";
import { UserManagementPanel } from "../components/admin/UserManagementPanel";
import { useAuth } from "../context/AuthContext";
import { ApiError, changePasswordRequest } from "../services/authService";
import { Link, useRouter } from "../router";

type AdminTab = "overview" | "users" | "roles" | "account";

interface AdminModuleDef {
  id: string;
  title: string;
  description: string;
  icon: IconName;
  stageLabel: string;
  targetTab?: AdminTab;
  permissions: string[];
}

const ADMIN_MODULES: AdminModuleDef[] = [
  {
    id: "platform-governance",
    title: "Users, Roles & Access Control",
    description:
      "Create SDWA staff and coordinator accounts, assign RBAC roles, turn accounts on or off, and inspect role permissions.",
    icon: "users",
    stageLabel: "Active · Stage 5",
    targetTab: "users",
    permissions: ["users.view", "roles.view", "navbar.edit", "look.view", "look.edit"],
  },
  {
    id: "home-editorial",
    title: "Homepage & Brand Copy",
    description:
      "Update hero banner copy, Taolu & Sanda intro cards, featured athlete spotlight, ticker announcements, and footer notes.",
    icon: "spark",
    stageLabel: "Stage 6",
    permissions: [
      "topbar.view",
      "topbar.edit",
      "ticker.view",
      "ticker.edit",
      "footer.view",
      "footer.edit",
      "homedisplay.view",
      "homedisplay.edit",
      "hero.view",
      "hero.edit",
      "disciplines.view",
      "disciplines.edit",
      "spotlight.view",
      "spotlight.edit",
    ],
  },
  {
    id: "events-dojos",
    title: "Events, Trials & Dojos",
    description:
      "Maintain District Selection Trials, Taolu/Sanda sub-events, mandatory trial documents, block localities, and affiliated dojos.",
    icon: "calendar",
    stageLabel: "Stage 6",
    permissions: [
      "events.view",
      "events.create",
      "events.edit",
      "eventcategories.view",
      "subevents.view",
      "calendar.view",
      "dojos.view",
      "dojos.edit",
      "localities.view",
      "dojonotes.view",
    ],
  },
  {
    id: "media-news",
    title: "News, Gallery & Testimonials",
    description:
      "Publish official circulars, manage photo albums and highlight videos, and curate athlete/coach testimonials.",
    icon: "fileText",
    stageLabel: "Stage 6",
    permissions: [
      "news.view",
      "news.create",
      "newscategories.view",
      "photos.view",
      "videos.view",
      "gallerycategories.view",
      "testimonials.view",
    ],
  },
  {
    id: "achievements-about",
    title: "Achievements, Committee & FAQs",
    description:
      "Update verified medal records, Executive Committee & Technical rosters, affiliations, corporate partners, and FAQs.",
    icon: "trophy",
    stageLabel: "Stage 6",
    permissions: [
      "achievements.view",
      "achievementcategories.view",
      "aboutintro.view",
      "vision.view",
      "values.view",
      "pathway.view",
      "members.view",
      "affiliations.view",
      "partners.view",
      "faqs.view",
    ],
  },
  {
    id: "secretariat-desk",
    title: "Secretariat & Enquiry Desk",
    description:
      "Review and triage inbound visitor contact submissions, update secretariat contact info, enquiry topics, and venue map pins.",
    icon: "mail",
    stageLabel: "Stage 6",
    permissions: ["messages.view", "messages.delete", "contact.view", "map.view", "topics.view"],
  },
];

export const AdminPage: React.FC = () => {
  const { user, logout, hasPermission, hasAnyPermission } = useAuth();
  const { navigate } = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [permQuery, setPermQuery] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  if (!user) return null;

  const canViewUsers = hasPermission("users.view");
  const canViewRoles = hasPermission("roles.view");

  const visibleModules = ADMIN_MODULES.filter((mod) => hasAnyPermission(mod.permissions));

  const navTabs: Array<{ id: AdminTab; label: string; icon: IconName }> = [
    { id: "overview", label: "Overview", icon: "spark" },
    ...(canViewUsers
      ? [{ id: "users" as const, label: "Users & Access", icon: "users" as const }]
      : []),
    ...(canViewRoles
      ? [{ id: "roles" as const, label: "Roles & Policy", icon: "shield" as const }]
      : []),
    { id: "account", label: `My Account (${user.permissions.length})`, icon: "check" },
  ];

  const handleChangePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isChangingPassword) return;
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!currentPassword || !newPassword) {
      setPasswordError("Please enter your current password and a new password.");
      return;
    }
    if (newPassword.length < 12) {
      setPasswordError("New password must be at least 12 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    setIsChangingPassword(true);
    try {
      const res = await changePasswordRequest(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccess(res.message);
    } catch (err) {
      setPasswordError(err instanceof ApiError ? err.message : "Failed to update password.");
    } finally {
      setIsChangingPassword(false);
    }
  };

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

  const filteredOwnPermissions = user.permissions.filter((perm) =>
    perm.toLowerCase().includes(permQuery.trim().toLowerCase()),
  );

  return (
    <section className="pt-36 pb-20 md:pt-44 md:pb-24 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Session Header Shell */}
        <div className="sdwa-card relative overflow-hidden p-6 sm:p-8">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-[2px] rounded-full"
            style={{
              background:
                "linear-gradient(90deg, transparent, #9d183f 15%, #ffbf2f 50%, #9d183f 85%, transparent)",
            }}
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
                </span>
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
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  Authorized Workspace Modules
                </h2>
                <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
                  Modules shown below reflect your MongoDB role permissions. All backend operations
                  remain strictly enforced by <code>requireAuth</code>, <code>requireRole</code>,
                  and <code>requirePermission</code>.
                </p>
              </div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                {visibleModules.length} Available{" "}
                {visibleModules.length === 1 ? "Module" : "Modules"}
              </span>
            </div>

            {visibleModules.length === 0 ? (
              <div className="sdwa-card p-6 text-sm text-[var(--muted)]">
                No workspace modules match your current role permissions. Contact your Platform
                Admin.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {visibleModules.map((mod) => {
                  const matchedPermissions = user.permissions.filter((perm) =>
                    mod.permissions.includes(perm),
                  );
                  const resolvedTargetTab =
                    mod.id === "platform-governance"
                      ? canViewUsers
                        ? "users"
                        : canViewRoles
                          ? "roles"
                          : undefined
                      : mod.targetTab;
                  const isInteractiveNow = Boolean(resolvedTargetTab);

                  return (
                    <article
                      key={mod.id}
                      className="sdwa-card p-6 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="icon-box-sm">
                            <Icon name={mod.icon} size={22} />
                          </div>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                              isInteractiveNow
                                ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                                : "border-[var(--gold)]/35 bg-[var(--gold)]/12 text-[var(--gold-text)]"
                            }`}
                          >
                            {mod.stageLabel}
                          </span>
                        </div>
                        <h3 className="text-lg font-extrabold tracking-tight">{mod.title}</h3>
                        <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                          {mod.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[var(--line)] flex items-center justify-between gap-2 text-[11px] font-semibold text-[var(--muted)]">
                        {resolvedTargetTab ? (
                          <button
                            type="button"
                            onClick={() => setActiveTab(resolvedTargetTab)}
                            className="btn-mini w-full justify-between"
                          >
                            <span>Open User &amp; Role Management</span>
                            <Icon name="arrow" size={14} />
                          </button>
                        ) : (
                          <>
                            <span>Matched permissions:</span>
                            <span className="text-[var(--gold-text)] font-extrabold">
                              {matchedPermissions.length}
                            </span>
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {effectiveTab === "users" && canViewUsers && (
          <UserManagementPanel currentUserId={user.id} />
        )}

        {effectiveTab === "roles" && canViewRoles && <RoleDirectoryPanel />}

        {effectiveTab === "account" && (
          <div className="space-y-6">
            <form onSubmit={handleChangePassword} className="sdwa-card p-6 space-y-4 max-w-2xl">
              <div>
                <h2 className="text-lg font-extrabold">Change My Password</h2>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  New passwords must be at least 12 characters long and different from your current
                  password.
                </p>
              </div>

              {passwordError && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#9d183f]/60 bg-[#9d183f]/15 px-4 py-3 text-xs sm:text-sm font-semibold text-[#fecdd3]"
                >
                  {passwordError}
                </div>
              )}

              {passwordSuccess && (
                <div
                  role="status"
                  className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-200"
                >
                  {passwordSuccess}
                </div>
              )}

              <div className="space-y-3">
                <label className="block space-y-1.5 text-xs font-bold text-[var(--text-soft)]">
                  <span>Current Password</span>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="sdwa-input"
                  />
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1.5 text-xs font-bold text-[var(--text-soft)]">
                    <span>New Password (min 12 chars)</span>
                    <input
                      type="password"
                      required
                      minLength={12}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="sdwa-input"
                    />
                  </label>
                  <label className="block space-y-1.5 text-xs font-bold text-[var(--text-soft)]">
                    <span>Confirm New Password</span>
                    <input
                      type="password"
                      required
                      minLength={12}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="sdwa-input"
                    />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={isChangingPassword}
                className="btn-primary disabled:opacity-60"
              >
                <span>{isChangingPassword ? "Updating Password..." : "Update Password"}</span>
                <Icon name="check" size={16} />
              </button>
            </form>

            <div className="sdwa-card p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
                <div>
                  <h2 className="text-lg font-extrabold">
                    Effective Session Permissions ({user.permissions.length})
                  </h2>
                  <p className="text-xs text-[var(--muted)] mt-0.5">
                    Loaded from MongoDB via <code>GET /api/auth/me</code>.
                  </p>
                </div>
                <input
                  type="search"
                  value={permQuery}
                  onChange={(e) => setPermQuery(e.target.value)}
                  placeholder="Search permissions..."
                  aria-label="Search your granted permissions"
                  className="sdwa-input sm:w-64"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {filteredOwnPermissions.length === 0 ? (
                  <p className="text-xs text-[var(--muted)]">
                    No permissions match &ldquo;{permQuery}&rdquo;.
                  </p>
                ) : (
                  filteredOwnPermissions.map((perm) => (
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
          </div>
        )}
      </div>
    </section>
  );
};

export default AdminPage;

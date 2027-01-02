import React from "react";
import { Icon, type IconName } from "../Icons";

export type AdminTab =
  | "overview"
  | "cms"
  | "enquiries"
  | "users"
  | "roles"
  | "org-units"
  | "audit"
  | "account";

export interface AdminModuleDef {
  id: string;
  title: string;
  description: string;
  icon: IconName;
  stageLabel: string;
  targetTab?: AdminTab;
  permissions: string[];
}

export const ADMIN_MODULES: AdminModuleDef[] = [
  {
    id: "platform-governance",
    title: "Users, Roles & Access Control",
    description:
      "Create SDWA staff and coordinator accounts, assign RBAC roles, turn accounts on or off, and inspect role permissions.",
    icon: "users",
    stageLabel: "Available",
    targetTab: "users",
    permissions: ["users.view", "roles.view", "navbar.edit", "look.view", "look.edit"],
  },
  {
    id: "org-governance",
    title: "Organisation Hierarchy & Scope",
    description:
      "Manage Sundargarh District HQ, block zones, affiliated clubs, and subtree boundaries for scoped role assignments.",
    icon: "building",
    stageLabel: "Available",
    targetTab: "org-units",
    permissions: ["orgunits.view", "orgunits.create", "orgunits.edit", "orgunits.assign"],
  },
  {
    id: "audit-governance",
    title: "Security & Audit Trail",
    description:
      "Inspect and export scoped logs for role modifications, permission grants, user updates, and denied requests.",
    icon: "shield",
    stageLabel: "Available",
    targetTab: "audit",
    permissions: ["audit.view", "audit.export"],
  },
  {
    id: "home-editorial",
    title: "Homepage & Brand Copy",
    description:
      "Update hero banner copy, Taolu & Sanda intro cards, featured athlete spotlight, ticker announcements, and footer notes.",
    icon: "spark",
    stageLabel: "Available",
    targetTab: "cms",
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
    stageLabel: "Available",
    targetTab: "cms",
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
    stageLabel: "Available",
    targetTab: "cms",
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
    stageLabel: "Available",
    targetTab: "cms",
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
    stageLabel: "Available",
    targetTab: "enquiries",
    permissions: ["messages.view", "messages.delete", "contact.view", "map.view", "topics.view"],
  },
];

interface AdminModulesGridProps {
  visibleModules: AdminModuleDef[];
  grantedPermissions: string[];
  canViewUsers: boolean;
  canViewRoles: boolean;
  canViewEnquiries?: boolean;
  canViewCms?: boolean;
  onOpenTab: (tab: AdminTab) => void;
}

export const AdminModulesGrid: React.FC<AdminModulesGridProps> = ({
  visibleModules,
  grantedPermissions,
  canViewUsers,
  canViewRoles,
  canViewEnquiries = false,
  canViewCms = false,
  onOpenTab,
}) => (
  <div className="space-y-4">
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
          Authorized Workspace Modules
        </h2>
        <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
          Modules shown below reflect your assigned role permissions. All actions are verified
          on the server before changes are saved.
        </p>
      </div>
      <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
        {visibleModules.length} Available {visibleModules.length === 1 ? "Module" : "Modules"}
      </span>
    </div>

    {visibleModules.length === 0 ? (
      <div className="sdwa-card p-6 text-sm text-[var(--muted)]">
        No workspace modules match your current role permissions. Contact your Platform Admin.
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleModules.map((mod) => {
          const matchedPermissions = grantedPermissions.filter((perm) =>
            mod.permissions.includes(perm),
          );
          const resolvedTargetTab =
            mod.id === "platform-governance"
              ? canViewUsers
                ? "users"
                : canViewRoles
                  ? "roles"
                  : undefined
              : mod.id === "secretariat-desk"
                ? canViewEnquiries
                  ? "enquiries"
                  : undefined
                : mod.targetTab === "cms"
                  ? canViewCms
                    ? "cms"
                    : undefined
                  : mod.targetTab;
          const isInteractiveNow = Boolean(resolvedTargetTab);

          return (
            <article key={mod.id} className="sdwa-card p-6 flex flex-col justify-between gap-4">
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
                    onClick={() => onOpenTab(resolvedTargetTab)}
                    className="btn-mini w-full justify-between"
                  >
                    <span>
                      {resolvedTargetTab === "org-units"
                        ? "Open Organisation Units"
                        : resolvedTargetTab === "audit"
                          ? "Open Security Audit Logs"
                          : resolvedTargetTab === "enquiries"
                            ? "Open Enquiry Desk"
                            : resolvedTargetTab === "cms"
                              ? "Open Website Content Editor"
                              : "Open User & Role Management"}
                    </span>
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
);

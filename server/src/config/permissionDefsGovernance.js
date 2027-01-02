export const MATRIX_ACTIONS = [
    { key: 'view', label: 'View' },
    { key: 'create', label: 'Create' },
    { key: 'edit', label: 'Edit' },
    { key: 'hide', label: 'Hide' },
    { key: 'delete', label: 'Delete' },
    { key: 'export', label: 'Export' },
    { key: 'approve', label: 'Approve' },
    { key: 'assign', label: 'Assign' },
];

export const PERMISSION_CATEGORIES = [
    { id: 'account-access', title: 'Account & Role Governance', description: 'Manage RBAC roles, authority hierarchy, role status, and platform chrome.' },
    { id: 'users', title: 'User Accounts', description: 'View unit accounts, manage staff users, reset passwords, and control sensitive fields.' },
    { id: 'org-units', title: 'Organisation Units', description: 'Manage district, block, club, and committee hierarchy structure and assignments.' },
    { id: 'home-branding', title: 'Homepage & Branding', description: 'Hero banner, topbar, ticker, footer, disciplines, spotlight, partners, and testimonials.' },
    { id: 'about-leadership', title: 'About, Leadership & Pathway', description: 'Association story, vision, core values, athlete pathway, committee, and field approvals.' },
    { id: 'dojos-localities', title: 'Dojos & Block Localities', description: 'Sundargarh localities, affiliated dojos, trial notes, and coach credentials.' },
    { id: 'events-trials', title: 'Events, Trials & Calendar', description: 'Competitions, Taolu/Sanda sub-events, eligibility fields, and calendar access.' },
    { id: 'gallery-media', title: 'Gallery & Media', description: 'Photo albums, photos, highlight videos, and gallery filter categories.' },
    { id: 'achievements-records', title: 'Achievements & Medals', description: 'Medal records, achievement categories, and verification approval controls.' },
    { id: 'news-notices', title: 'News & Announcements', description: 'Official circulars, news categories, and publication approval.' },
    { id: 'faqs-enquiries', title: 'FAQs, Contact & Enquiries', description: 'FAQs, contact info, map pins, enquiry inbox, and visitor PII field visibility.' },
    { id: 'audit-reports', title: 'Audit Logs & Reports', description: 'Inspect and export security, RBAC, organisation, and CMS audit logs.' },
];

export function buildManyPerms(categoryId, moduleKey, moduleLabel, labelPrefix, extra = {}) {
    const actions = [
        { action: 'view', label: `View ${labelPrefix}`, desc: `Inspect ${labelPrefix.toLowerCase()} records and drafts.` },
        { action: 'create', label: `Create ${labelPrefix}`, desc: `Add new ${labelPrefix.toLowerCase()} records.` },
        { action: 'edit', label: `Edit ${labelPrefix}`, desc: `Modify existing ${labelPrefix.toLowerCase()} content.` },
        { action: 'hide', label: `Hide ${labelPrefix}`, desc: `Toggle public visibility (draft/hide) without deleting.` },
        { action: 'delete', label: `Delete ${labelPrefix}`, desc: `Permanently delete ${labelPrefix.toLowerCase()} records.` },
    ];
    return actions.map((item) => ({
        key: `${moduleKey}.${item.action}`,
        categoryId,
        moduleKey,
        moduleLabel,
        level: 'section',
        action: item.action,
        label: item.label,
        description: item.desc,
        platformOnly: Boolean(extra.platformOnly),
        sensitive: Boolean(extra.sensitive || item.action === 'delete'),
    }));
}

export function buildOnePerms(categoryId, moduleKey, moduleLabel, labelPrefix, extra = {}) {
    return [
        {
            key: `${moduleKey}.view`,
            categoryId,
            moduleKey,
            moduleLabel,
            level: 'section',
            action: 'view',
            label: `View ${labelPrefix}`,
            description: `Inspect ${labelPrefix.toLowerCase()} configuration and copy.`,
            platformOnly: Boolean(extra.platformOnlyView),
            sensitive: false,
        },
        {
            key: `${moduleKey}.edit`,
            categoryId,
            moduleKey,
            moduleLabel,
            level: 'section',
            action: 'edit',
            label: `Edit ${labelPrefix}`,
            description: `Update ${labelPrefix.toLowerCase()} content.`,
            platformOnly: Boolean(extra.platformOnlyEdit),
            sensitive: Boolean(extra.platformOnlyEdit),
        },
    ];
}

export const PERMISSION_DEFS_GOVERNANCE = [
    { key: 'dashboard.view', categoryId: 'account-access', moduleKey: 'dashboard', moduleLabel: 'Dashboard Overview', level: 'module', action: 'view', label: 'View dashboard overview', description: 'View the SDWA ERP overview summary and authorized module cards.', platformOnly: false, sensitive: false },
    { key: 'roles.view', categoryId: 'account-access', moduleKey: 'roles', moduleLabel: 'Roles & Permissions', level: 'module', action: 'view', label: 'View roles', description: 'Inspect roles and permission definitions strictly below your authority.', platformOnly: false, sensitive: false },
    { key: 'roles.create', categoryId: 'account-access', moduleKey: 'roles', moduleLabel: 'Roles & Permissions', level: 'module', action: 'create', label: 'Create custom roles', description: 'Create new roles up to an authority rank below your own.', platformOnly: false, sensitive: true },
    { key: 'roles.edit', categoryId: 'account-access', moduleKey: 'roles', moduleLabel: 'Roles & Permissions', level: 'module', action: 'edit', label: 'Edit roles & permissions', description: 'Update role metadata, organisation scope, and granted permissions.', platformOnly: false, sensitive: true },
    { key: 'roles.activate', categoryId: 'account-access', moduleKey: 'roles', moduleLabel: 'Roles & Permissions', level: 'module', action: 'hide', label: 'Activate / deactivate roles', description: 'Suspend or reactivate non-critical custom roles.', platformOnly: false, sensitive: true },
    { key: 'roles.delete', categoryId: 'account-access', moduleKey: 'roles', moduleLabel: 'Roles & Permissions', level: 'module', action: 'delete', label: 'Delete custom roles', description: 'Delete unused custom roles that have zero assigned users.', platformOnly: false, sensitive: true },
    { key: 'roles.assign', categoryId: 'account-access', moduleKey: 'roles', moduleLabel: 'Roles & Permissions', level: 'module', action: 'assign', label: 'Assign roles to users', description: 'Attach or reassign lower-rank roles when creating or editing staff accounts.', platformOnly: false, sensitive: true },
    ...buildOnePerms('account-access', 'navbar', 'Navigation Bar', 'Navigation routes', { platformOnlyEdit: true }),
    ...buildOnePerms('account-access', 'look', 'Theme & Platform Look', 'Theme & platform emblem', { platformOnlyView: true, platformOnlyEdit: true }),
    { key: 'users.view', categoryId: 'users', moduleKey: 'users', moduleLabel: 'User Accounts', level: 'module', action: 'view', label: 'View user accounts', description: 'View staff accounts within permitted hierarchy rank and organisation scope.', platformOnly: false, sensitive: false },
    { key: 'users.view_own_unit', categoryId: 'users', moduleKey: 'users.scope', moduleLabel: 'Users · Unit Visibility', level: 'section', action: 'view', label: 'View users in own unit', description: 'Restrict user directory visibility to accounts in the caller’s own organisation unit.', platformOnly: false, sensitive: false },
    { key: 'users.view_below_units', categoryId: 'users', moduleKey: 'users.scope', moduleLabel: 'Users · Unit Visibility', level: 'section', action: 'assign', label: 'View users in units below', description: 'View accounts belonging to descendant organisation units under caller subtree.', platformOnly: false, sensitive: true },
    { key: 'users.create', categoryId: 'users', moduleKey: 'users', moduleLabel: 'User Accounts', level: 'module', action: 'create', label: 'Create accounts', description: 'Create staff/coordinator accounts within allowed rank and organisation scope.', platformOnly: false, sensitive: true },
    { key: 'users.edit', categoryId: 'users', moduleKey: 'users', moduleLabel: 'User Accounts', level: 'module', action: 'edit', label: 'Edit accounts', description: 'Update basic staff account details (name and allowed fields).', platformOnly: false, sensitive: true },
    { key: 'users.hide', categoryId: 'users', moduleKey: 'users', moduleLabel: 'User Accounts', level: 'module', action: 'hide', label: 'Deactivate / reactivate accounts', description: 'Suspend or reactivate user accounts immediately.', platformOnly: false, sensitive: true },
    { key: 'users.delete', categoryId: 'users', moduleKey: 'users', moduleLabel: 'User Accounts', level: 'module', action: 'delete', label: 'Delete accounts', description: 'Permanently remove user accounts strictly below caller authority.', platformOnly: false, sensitive: true },
    { key: 'users.reset_password', categoryId: 'users', moduleKey: 'users.field.password', moduleLabel: 'Field · User Password Reset', level: 'field', action: 'edit', label: 'Reset user passwords', description: 'Set temporary passwords for managed accounts.', platformOnly: false, sensitive: true },
    { key: 'users.field.email.view', categoryId: 'users', moduleKey: 'users.field.email', moduleLabel: 'Field · User Email', level: 'field', action: 'view', label: 'View user email addresses', description: 'Display full staff email addresses in user directory tables.', platformOnly: false, sensitive: true },
    { key: 'users.field.email.edit', categoryId: 'users', moduleKey: 'users.field.email', moduleLabel: 'Field · User Email', level: 'field', action: 'edit', label: 'Edit user email addresses', description: 'Change login email addresses on existing accounts.', platformOnly: false, sensitive: true },
    { key: 'users.field.role.assign', categoryId: 'users', moduleKey: 'users.field.role', moduleLabel: 'Field · Assigned Role', level: 'field', action: 'assign', label: 'Assign user role field', description: 'Assign or change the RBAC role linked to a user account.', platformOnly: false, sensitive: true },
    { key: 'users.field.org.assign', categoryId: 'users', moduleKey: 'users.field.org', moduleLabel: 'Field · Organisation Unit', level: 'field', action: 'assign', label: 'Move accounts between units', description: 'Assign or change a user’s home organisation unit.', platformOnly: false, sensitive: true },
    { key: 'users.field.status.edit', categoryId: 'users', moduleKey: 'users.field.status', moduleLabel: 'Field · Active Status', level: 'field', action: 'edit', label: 'Edit account active status field', description: 'Modify account isActive state directly during edits.', platformOnly: false, sensitive: true },
    { key: 'orgunits.view', categoryId: 'org-units', moduleKey: 'orgunits', moduleLabel: 'Organisation Units', level: 'module', action: 'view', label: 'View organisation hierarchy', description: 'Inspect permitted district, block, club, and committee units.', platformOnly: false, sensitive: false },
    { key: 'orgunits.create', categoryId: 'org-units', moduleKey: 'orgunits', moduleLabel: 'Organisation Units', level: 'module', action: 'create', label: 'Create organisation units', description: 'Create sub-units inside caller’s permitted parent unit subtree.', platformOnly: false, sensitive: true },
    { key: 'orgunits.edit', categoryId: 'org-units', moduleKey: 'orgunits', moduleLabel: 'Organisation Units', level: 'module', action: 'edit', label: 'Edit organisation units', description: 'Update unit name, code, type, or parent within allowed subtree.', platformOnly: false, sensitive: true },
    { key: 'orgunits.hide', categoryId: 'org-units', moduleKey: 'orgunits', moduleLabel: 'Organisation Units', level: 'module', action: 'hide', label: 'Deactivate / reactivate units', description: 'Toggle active status on non-root organisation units.', platformOnly: false, sensitive: true },
    { key: 'orgunits.delete', categoryId: 'org-units', moduleKey: 'orgunits', moduleLabel: 'Organisation Units', level: 'module', action: 'delete', label: 'Delete organisation units', description: 'Delete empty organisation units with no child units or assigned users.', platformOnly: false, sensitive: true },
    { key: 'orgunits.assign', categoryId: 'org-units', moduleKey: 'orgunits', moduleLabel: 'Organisation Units', level: 'module', action: 'assign', label: 'Assign roles to org scope', description: 'Bind role permissions to specific organisation units or subtrees.', platformOnly: false, sensitive: true },
];

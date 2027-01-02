/**
 * Central Authoritative RBAC Permission Registry for Sundargarh District Wushu Association (SDWA).
 * Covers Module, Section/Table, and Field-level permissions grounded strictly in real SDWA schemas.
 * Newly added sensitive permissions default to DENY unless explicitly held by the role (or Platform Admin).
 */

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
    {
        id: 'account-access',
        title: 'Account & Role Governance',
        description: 'Manage RBAC roles, authority hierarchy, role status, and platform chrome.',
    },
    {
        id: 'users',
        title: 'User Accounts',
        description: 'View unit accounts, manage staff users, reset passwords, and control sensitive fields.',
    },
    {
        id: 'org-units',
        title: 'Organisation Units',
        description: 'Manage district, block, club, and committee hierarchy structure and assignments.',
    },
    {
        id: 'home-branding',
        title: 'Homepage & Branding',
        description: 'Hero banner, topbar, ticker, footer, disciplines, spotlight, partners, and testimonials.',
    },
    {
        id: 'about-leadership',
        title: 'About, Leadership & Pathway',
        description: 'Association story, vision, core values, athlete pathway, committee, and field approvals.',
    },
    {
        id: 'dojos-localities',
        title: 'Dojos & Block Localities',
        description: 'Sundargarh localities, affiliated dojos, trial notes, and coach contact fields.',
    },
    {
        id: 'events-trials',
        title: 'Events, Trials & Calendar',
        description: 'Competitions, Taolu/Sanda sub-events, eligibility fields, and calendar access.',
    },
    {
        id: 'gallery-media',
        title: 'Gallery & Media',
        description: 'Photo albums, photos, highlight videos, and gallery filter categories.',
    },
    {
        id: 'achievements-records',
        title: 'Achievements & Medals',
        description: 'Medal records, achievement categories, and verification approval controls.',
    },
    {
        id: 'news-notices',
        title: 'News & Announcements',
        description: 'Official circulars, news categories, and publication approval.',
    },
    {
        id: 'faqs-enquiries',
        title: 'FAQs, Contact & Enquiries',
        description: 'FAQs, contact info, map pins, enquiry inbox, and visitor PII field visibility.',
    },
    {
        id: 'audit-reports',
        title: 'Audit Logs & Reports',
        description: 'Inspect and export security, RBAC, organisation, and CMS audit logs.',
    },
];

function buildManyPerms(categoryId, moduleKey, moduleLabel, labelPrefix, extra = {}) {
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

function buildOnePerms(categoryId, moduleKey, moduleLabel, labelPrefix, extra = {}) {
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

export const PERMISSION_DEFINITIONS = [
    // 1. Account & Role Governance
    {
        key: 'dashboard.view',
        categoryId: 'account-access',
        moduleKey: 'dashboard',
        moduleLabel: 'Dashboard Overview',
        level: 'module',
        action: 'view',
        label: 'View dashboard overview',
        description: 'View the SDWA ERP overview summary and authorized module cards.',
        platformOnly: false,
        sensitive: false,
    },
    {
        key: 'roles.view',
        categoryId: 'account-access',
        moduleKey: 'roles',
        moduleLabel: 'Roles & Permissions',
        level: 'module',
        action: 'view',
        label: 'View roles',
        description: 'Inspect roles and permission definitions strictly below your authority.',
        platformOnly: false,
        sensitive: false,
    },
    {
        key: 'roles.create',
        categoryId: 'account-access',
        moduleKey: 'roles',
        moduleLabel: 'Roles & Permissions',
        level: 'module',
        action: 'create',
        label: 'Create custom roles',
        description: 'Create new roles up to an authority rank below your own.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'roles.edit',
        categoryId: 'account-access',
        moduleKey: 'roles',
        moduleLabel: 'Roles & Permissions',
        level: 'module',
        action: 'edit',
        label: 'Edit roles & permissions',
        description: 'Update role metadata, organisation scope, and granted permissions.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'roles.activate',
        categoryId: 'account-access',
        moduleKey: 'roles',
        moduleLabel: 'Roles & Permissions',
        level: 'module',
        action: 'hide',
        label: 'Activate / deactivate roles',
        description: 'Suspend or reactivate non-critical custom roles.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'roles.delete',
        categoryId: 'account-access',
        moduleKey: 'roles',
        moduleLabel: 'Roles & Permissions',
        level: 'module',
        action: 'delete',
        label: 'Delete custom roles',
        description: 'Delete unused custom roles that have zero assigned users.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'roles.assign',
        categoryId: 'account-access',
        moduleKey: 'roles',
        moduleLabel: 'Roles & Permissions',
        level: 'module',
        action: 'assign',
        label: 'Assign roles to users',
        description: 'Attach or reassign lower-rank roles when creating or editing staff accounts.',
        platformOnly: false,
        sensitive: true,
    },
    ...buildOnePerms('account-access', 'navbar', 'Navigation Bar', 'Navigation routes', {
        platformOnlyEdit: true,
    }),
    ...buildOnePerms('account-access', 'look', 'Theme & Platform Look', 'Theme & platform emblem', {
        platformOnlyView: true,
        platformOnlyEdit: true,
    }),

    // 2. User Accounts (Module + Unit Scope + Field-Level)
    {
        key: 'users.view',
        categoryId: 'users',
        moduleKey: 'users',
        moduleLabel: 'User Accounts',
        level: 'module',
        action: 'view',
        label: 'View user accounts',
        description: 'View staff accounts within permitted hierarchy rank and organisation scope.',
        platformOnly: false,
        sensitive: false,
    },
    {
        key: 'users.view_own_unit',
        categoryId: 'users',
        moduleKey: 'users.scope',
        moduleLabel: 'Users · Unit Visibility',
        level: 'section',
        action: 'view',
        label: 'View users in own unit',
        description: 'Restrict user directory visibility to accounts in the caller’s own organisation unit.',
        platformOnly: false,
        sensitive: false,
    },
    {
        key: 'users.view_below_units',
        categoryId: 'users',
        moduleKey: 'users.scope',
        moduleLabel: 'Users · Unit Visibility',
        level: 'section',
        action: 'assign',
        label: 'View users in units below',
        description: 'View accounts belonging to descendant organisation units under caller subtree.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'users.create',
        categoryId: 'users',
        moduleKey: 'users',
        moduleLabel: 'User Accounts',
        level: 'module',
        action: 'create',
        label: 'Create accounts',
        description: 'Create staff/coordinator accounts within allowed rank and organisation scope.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'users.edit',
        categoryId: 'users',
        moduleKey: 'users',
        moduleLabel: 'User Accounts',
        level: 'module',
        action: 'edit',
        label: 'Edit accounts',
        description: 'Update basic staff account details (name and allowed fields).',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'users.hide',
        categoryId: 'users',
        moduleKey: 'users',
        moduleLabel: 'User Accounts',
        level: 'module',
        action: 'hide',
        label: 'Deactivate / reactivate accounts',
        description: 'Suspend or reactivate user accounts immediately.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'users.delete',
        categoryId: 'users',
        moduleKey: 'users',
        moduleLabel: 'User Accounts',
        level: 'module',
        action: 'delete',
        label: 'Delete accounts',
        description: 'Permanently remove user accounts strictly below caller authority.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'users.reset_password',
        categoryId: 'users',
        moduleKey: 'users.field.password',
        moduleLabel: 'Field · User Password Reset',
        level: 'field',
        action: 'edit',
        label: 'Reset user passwords',
        description: 'Set temporary passwords for managed accounts.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'users.field.email.view',
        categoryId: 'users',
        moduleKey: 'users.field.email',
        moduleLabel: 'Field · User Email',
        level: 'field',
        action: 'view',
        label: 'View user email addresses',
        description: 'Display full staff email addresses in user directory tables.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'users.field.email.edit',
        categoryId: 'users',
        moduleKey: 'users.field.email',
        moduleLabel: 'Field · User Email',
        level: 'field',
        action: 'edit',
        label: 'Edit user email addresses',
        description: 'Change login email addresses on existing accounts.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'users.field.role.assign',
        categoryId: 'users',
        moduleKey: 'users.field.role',
        moduleLabel: 'Field · Assigned Role',
        level: 'field',
        action: 'assign',
        label: 'Assign user role field',
        description: 'Assign or change the RBAC role linked to a user account.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'users.field.org.assign',
        categoryId: 'users',
        moduleKey: 'users.field.org',
        moduleLabel: 'Field · Organisation Unit',
        level: 'field',
        action: 'assign',
        label: 'Move accounts between units',
        description: 'Assign or change a user’s home organisation unit.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'users.field.status.edit',
        categoryId: 'users',
        moduleKey: 'users.field.status',
        moduleLabel: 'Field · Active Status',
        level: 'field',
        action: 'edit',
        label: 'Edit account active status field',
        description: 'Modify account isActive state directly during edits.',
        platformOnly: false,
        sensitive: true,
    },

    // 3. Organisation Units
    {
        key: 'orgunits.view',
        categoryId: 'org-units',
        moduleKey: 'orgunits',
        moduleLabel: 'Organisation Units',
        level: 'module',
        action: 'view',
        label: 'View organisation hierarchy',
        description: 'Inspect permitted district, block, club, and committee units.',
        platformOnly: false,
        sensitive: false,
    },
    {
        key: 'orgunits.create',
        categoryId: 'org-units',
        moduleKey: 'orgunits',
        moduleLabel: 'Organisation Units',
        level: 'module',
        action: 'create',
        label: 'Create organisation units',
        description: 'Create sub-units inside caller’s permitted parent unit subtree.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'orgunits.edit',
        categoryId: 'org-units',
        moduleKey: 'orgunits',
        moduleLabel: 'Organisation Units',
        level: 'module',
        action: 'edit',
        label: 'Edit organisation units',
        description: 'Update unit name, code, type, or parent within allowed subtree.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'orgunits.hide',
        categoryId: 'org-units',
        moduleKey: 'orgunits',
        moduleLabel: 'Organisation Units',
        level: 'module',
        action: 'hide',
        label: 'Deactivate / reactivate units',
        description: 'Toggle active status on non-root organisation units.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'orgunits.delete',
        categoryId: 'org-units',
        moduleKey: 'orgunits',
        moduleLabel: 'Organisation Units',
        level: 'module',
        action: 'delete',
        label: 'Delete organisation units',
        description: 'Delete empty organisation units with no child units or assigned users.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'orgunits.assign',
        categoryId: 'org-units',
        moduleKey: 'orgunits',
        moduleLabel: 'Organisation Units',
        level: 'module',
        action: 'assign',
        label: 'Assign roles to org scope',
        description: 'Bind role permissions to specific organisation units or subtrees.',
        platformOnly: false,
        sensitive: true,
    },

    // 4. Homepage & Branding
    ...buildOnePerms('home-branding', 'topbar', 'Top Bar Banner', 'Top bar banner'),
    ...buildOnePerms('home-branding', 'ticker', 'Navbar Ticker', 'Announcement ticker'),
    ...buildOnePerms('home-branding', 'footer', 'Site Footer', 'Footer info & disclaimer'),
    ...buildOnePerms('home-branding', 'homedisplay', 'Home Display Counts', 'Home section display limits'),
    ...buildOnePerms('home-branding', 'hero', 'Hero Banner', 'Homepage hero banner'),
    ...buildOnePerms('home-branding', 'disciplines', 'Taolu & Sanda Disciplines', 'Discipline cards'),
    ...buildOnePerms('home-branding', 'spotlight', 'Featured Spotlight', 'Featured spotlight section'),
    ...buildManyPerms('home-branding', 'affiliations', 'Affiliations', 'Affiliation'),
    ...buildManyPerms('home-branding', 'partners', 'Sponsors & Partners', 'Partner'),
    ...buildManyPerms('home-branding', 'testimonials', 'Testimonials', 'Testimonial'),

    // 5. About, Leadership & Pathway
    ...buildOnePerms('about-leadership', 'aboutintro', 'About Story', 'About intro section'),
    ...buildOnePerms('about-leadership', 'vision', 'Association Vision', 'Vision & mission section'),
    ...buildOnePerms('about-leadership', 'values', 'Core Values', 'Core values cards'),
    ...buildManyPerms('about-leadership', 'pathway', 'Athlete Pathway', 'Pathway stage'),
    ...buildManyPerms('about-leadership', 'members', 'Executive & Committee Members', 'Committee member'),
    {
        key: 'members.field.role.edit',
        categoryId: 'about-leadership',
        moduleKey: 'members.field.role',
        moduleLabel: 'Field · Member Designation',
        level: 'field',
        action: 'edit',
        label: 'Edit committee designation field',
        description: 'Modify official committee member titles and designations.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'members.field.verification.approve',
        categoryId: 'about-leadership',
        moduleKey: 'members.field.verification',
        moduleLabel: 'Field · Member Verification Status',
        level: 'field',
        action: 'approve',
        label: 'Approve member verification badge',
        description: 'Confirm official verification status on committee member records.',
        platformOnly: false,
        sensitive: true,
    },

    // 6. Dojos & Localities
    ...buildManyPerms('dojos-localities', 'localities', 'Sundargarh Block Localities', 'Locality'),
    ...buildManyPerms('dojos-localities', 'dojos', 'Affiliated Dojos', 'Dojo'),
    ...buildOnePerms('dojos-localities', 'dojonotes', 'Training & Trial Notes', 'Dojo notes'),
    {
        key: 'dojos.field.verification.approve',
        categoryId: 'dojos-localities',
        moduleKey: 'dojos.field.verification',
        moduleLabel: 'Field · Dojo Verification',
        level: 'field',
        action: 'approve',
        label: 'Approve dojo verification status',
        description: 'Verify affiliated dojo status.',
        platformOnly: false,
        sensitive: true,
    },

    // 7. Events, Trials & Calendar
    ...buildManyPerms('events-trials', 'events', 'Events & Championships', 'Event'),
    ...buildManyPerms('events-trials', 'eventcategories', 'Event Categories', 'Event category'),
    ...buildManyPerms('events-trials', 'subevents', 'Sub-Events (Taolu/Sanda)', 'Sub-event'),
    {
        key: 'calendar.view',
        categoryId: 'events-trials',
        moduleKey: 'calendar',
        moduleLabel: 'Events Calendar (Read-Only)',
        level: 'section',
        action: 'view',
        label: 'View events calendar',
        description: 'Read-only access to computed district events calendar.',
        platformOnly: false,
        sensitive: false,
    },
    {
        key: 'events.field.eligibility.edit',
        categoryId: 'events-trials',
        moduleKey: 'events.field.eligibility',
        moduleLabel: 'Field · Event Eligibility Rules',
        level: 'field',
        action: 'edit',
        label: 'Edit trial eligibility field',
        description: 'Update age-group / trial eligibility rules on events.',
        platformOnly: false,
        sensitive: true,
    },

    // 8. Gallery & Media
    ...buildManyPerms('gallery-media', 'photos', 'Gallery Photos', 'Photo'),
    ...buildManyPerms('gallery-media', 'videos', 'Highlight Videos', 'Video'),
    ...buildManyPerms('gallery-media', 'gallerycategories', 'Gallery Categories', 'Gallery category'),

    // 9. Achievements & Medals
    ...buildManyPerms('achievements-records', 'achievements', 'Achievements & Medals', 'Achievement'),
    ...buildManyPerms(
        'achievements-records',
        'achievementcategories',
        'Achievement Categories',
        'Achievement category'
    ),
    {
        key: 'achievements.field.verification.approve',
        categoryId: 'achievements-records',
        moduleKey: 'achievements.field.verification',
        moduleLabel: 'Field · Medal Verification Badge',
        level: 'field',
        action: 'approve',
        label: 'Approve achievement verification',
        description: 'Toggle verified status on state/national medal entries.',
        platformOnly: false,
        sensitive: true,
    },

    // 10. News & Announcements
    ...buildManyPerms('news-notices', 'news', 'News & Circulars', 'News item'),
    ...buildManyPerms('news-notices', 'newscategories', 'News Categories', 'News category'),
    {
        key: 'news.field.publish.approve',
        categoryId: 'news-notices',
        moduleKey: 'news.field.publish',
        moduleLabel: 'Field · News Official Approval',
        level: 'field',
        action: 'approve',
        label: 'Approve official circulars',
        description: 'Approve official circulars for district release.',
        platformOnly: false,
        sensitive: true,
    },

    // 11. FAQs, Contact & Enquiries
    ...buildManyPerms('faqs-enquiries', 'faqs', 'FAQs', 'FAQ'),
    ...buildOnePerms('faqs-enquiries', 'contact', 'Secretariat Contact Details', 'Contact details'),
    ...buildOnePerms('faqs-enquiries', 'map', 'Sundargarh Map Pins', 'Venue map config'),
    ...buildManyPerms('faqs-enquiries', 'topics', 'Enquiry Topics', 'Enquiry topic'),
    {
        key: 'messages.view',
        categoryId: 'faqs-enquiries',
        moduleKey: 'messages',
        moduleLabel: 'Visitor Enquiries',
        level: 'module',
        action: 'view',
        label: 'View visitor enquiries',
        description: 'Read inbound visitor contact form submissions.',
        platformOnly: false,
        sensitive: false,
    },
    {
        key: 'messages.delete',
        categoryId: 'faqs-enquiries',
        moduleKey: 'messages',
        moduleLabel: 'Visitor Enquiries',
        level: 'module',
        action: 'delete',
        label: 'Delete visitor enquiries',
        description: 'Permanently delete resolved or spam visitor enquiries.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'messages.export',
        categoryId: 'faqs-enquiries',
        moduleKey: 'messages',
        moduleLabel: 'Visitor Enquiries',
        level: 'module',
        action: 'export',
        label: 'Export visitor enquiries',
        description: 'Export visitor enquiry records for secretariat follow-up.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'messages.field.phone.view',
        categoryId: 'faqs-enquiries',
        moduleKey: 'messages.field.phone',
        moduleLabel: 'Field · Enquirer Phone / WhatsApp',
        level: 'field',
        action: 'view',
        label: 'View enquirer phone number',
        description: 'Reveal phone/WhatsApp numbers submitted in visitor enquiries.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'messages.field.email.view',
        categoryId: 'faqs-enquiries',
        moduleKey: 'messages.field.email',
        moduleLabel: 'Field · Enquirer Email Address',
        level: 'field',
        action: 'view',
        label: 'View enquirer email address',
        description: 'Reveal personal email addresses submitted in visitor enquiries.',
        platformOnly: false,
        sensitive: true,
    },

    // 12. Audit Logs & Governance Reports
    {
        key: 'audit.view',
        categoryId: 'audit-reports',
        moduleKey: 'audit',
        moduleLabel: 'Security & RBAC Audit Logs',
        level: 'module',
        action: 'view',
        label: 'View audit logs',
        description: 'Inspect RBAC changes, user provisioning, org changes, and denied access events.',
        platformOnly: false,
        sensitive: true,
    },
    {
        key: 'audit.export',
        categoryId: 'audit-reports',
        moduleKey: 'audit',
        moduleLabel: 'Security & RBAC Audit Logs',
        level: 'module',
        action: 'export',
        label: 'Export audit logs',
        description: 'Download scoped JSON audit log reports for governance review.',
        platformOnly: false,
        sensitive: true,
    },
];

export const PERMISSION_BY_KEY = new Map(PERMISSION_DEFINITIONS.map((p) => [p.key, p]));

export const ALL_REGISTRY_PERMISSION_KEYS = PERMISSION_DEFINITIONS.map((p) => p.key);

export const PLATFORM_ONLY_PERMISSIONS = new Set(
    PERMISSION_DEFINITIONS.filter((p) => p.platformOnly).map((p) => p.key)
);

export const DEFAULT_DENY_SENSITIVE_PERMISSIONS = new Set(
    PERMISSION_DEFINITIONS.filter((p) => p.sensitive).map((p) => p.key)
);

export function isKnownPermission(key) {
    return typeof key === 'string' && PERMISSION_BY_KEY.has(key);
}

export function buildPermissionMatrixRows() {
    const rowMap = new Map();

    for (const def of PERMISSION_DEFINITIONS) {
        const existing = rowMap.get(def.moduleKey);
        if (!existing) {
            rowMap.set(def.moduleKey, {
                moduleKey: def.moduleKey,
                moduleLabel: def.moduleLabel,
                categoryId: def.categoryId,
                level: def.level,
                actions: {
                    [def.action]: def.key,
                },
            });
        } else {
            existing.actions[def.action] = def.key;
        }
    }

    return [...rowMap.values()];
}

export function getPermissionRegistryPayload() {
    return {
        categories: PERMISSION_CATEGORIES,
        actions: MATRIX_ACTIONS,
        permissions: PERMISSION_DEFINITIONS,
        matrixRows: buildPermissionMatrixRows(),
    };
}

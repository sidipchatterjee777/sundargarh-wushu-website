import {
    ALL_REGISTRY_PERMISSION_KEYS,
    PLATFORM_ONLY_PERMISSIONS,
} from '../config/permissionRegistry.js';
import { collectSubtreeIds } from './orgSeedHelper.js';

export const SYSTEM_ROLE_RANKS = {
    'platform-admin': 100,
    'association-admin': 80,
    'technical-trials-coordinator': 40,
    'media-news-gallery-editor': 40,
    'secretariat-enquiry-desk': 40,
};

export const SYSTEM_ROLE_ORG_SCOPES = {
    'platform-admin': 'all',
    'association-admin': 'all',
    'technical-trials-coordinator': 'subtree',
    'media-news-gallery-editor': 'subtree',
    'secretariat-enquiry-desk': 'own',
};

export function getRoleAuthorityRank(role) {
    if (!role) return 0;
    if (role.slug && SYSTEM_ROLE_RANKS[role.slug] !== undefined) {
        return SYSTEM_ROLE_RANKS[role.slug];
    }
    const numeric = Number(role.authorityRank);
    if (Number.isFinite(numeric) && numeric >= 1 && numeric <= 100) {
        return numeric;
    }
    return 30;
}

export function getRoleOrgScope(role) {
    if (!role) return 'own';
    if (role.orgScope && ['all', 'subtree', 'own', 'specific'].includes(role.orgScope)) {
        // Legacy system roles might still carry schema default 'own'; honor their system default unless overridden explicitly
        if (role.isSystemRole && role.slug && role.orgScope === 'own') {
            return SYSTEM_ROLE_ORG_SCOPES[role.slug] || 'own';
        }
        return role.orgScope;
    }
    if (role.slug && SYSTEM_ROLE_ORG_SCOPES[role.slug]) {
        return SYSTEM_ROLE_ORG_SCOPES[role.slug];
    }
    return 'own';
}

export function isPlatformAdminUser(user) {
    return user?.role?.slug === 'platform-admin';
}

/**
 * Resolves effective permissions for an authenticated user.
 * Platform Admin system role receives full district & field governance capabilities from the registry.
 * Custom/lower roles obey strict default-deny: ONLY explicitly stored permissions apply.
 */
export function resolveEffectivePermissions(role) {
    if (!role) return [];
    const base = Array.isArray(role.permissions) ? role.permissions : [];
    if (role.slug === 'platform-admin' && role.isSystemRole) {
        return [...new Set([...base, ...ALL_REGISTRY_PERMISSION_KEYS])];
    }
    if (role.isSystemRole) {
        return [...new Set(['dashboard.view', ...base])];
    }
    return [...new Set(base)];
}

export function getCallerRank(callerUser) {
    if (!callerUser) return 0;
    if (Number.isFinite(callerUser.authorityRank) && callerUser.authorityRank > 0) {
        return callerUser.authorityRank;
    }
    return getRoleAuthorityRank(callerUser.role);
}

/**
 * Lower-authority roles NEVER view, edit, assign, promote, or delete equal/higher-authority roles.
 * Platform Admin (rank 100) manages the full hierarchy.
 */
export function canCallerAccessRole(callerUser, targetRole) {
    if (!callerUser || !targetRole) return false;
    if (isPlatformAdminUser(callerUser)) return true;
    const callerRank = getCallerRank(callerUser);
    const targetRank = getRoleAuthorityRank(targetRole);
    return targetRank < callerRank;
}

/**
 * Returns any effective permissions on targetRole that callerUser does NOT hold.
 * Platform Admin returns [] (unrestricted administrative authority).
 */
export function findMissingDelegationPermissions(callerUser, targetRole) {
    if (!callerUser || !targetRole) return ['*'];
    if (isPlatformAdminUser(callerUser)) return [];
    const callerPermSet = new Set(
        Array.isArray(callerUser.permissions) ? callerUser.permissions : []
    );
    return resolveEffectivePermissions(targetRole).filter((perm) => !callerPermSet.has(perm));
}

/**
 * Strict permission-safe role delegation guard:
 * - Platform Admin may act on any role.
 * - Non-platform callers may act ONLY on roles strictly below their authority rank
 *   AND only when the caller holds EVERY effective permission granted by targetRole.
 */
export function canActOnRole(callerUser, targetRole) {
    if (!callerUser || !targetRole) return false;
    if (isPlatformAdminUser(callerUser)) return true;
    if (!canCallerAccessRole(callerUser, targetRole)) return false;
    return findMissingDelegationPermissions(callerUser, targetRole).length === 0;
}

export function canCallerManageUser(callerUser, targetUser) {
    if (!callerUser || !targetUser) return false;
    if (isPlatformAdminUser(callerUser)) return true;
    const callerRank = getCallerRank(callerUser);
    const targetRank = getRoleAuthorityRank(targetUser.role);
    return targetRank < callerRank;
}

/**
 * Computes set of allowed OrganisationUnit IDs for the caller (null = district-wide 'all' access).
 */
export function resolveAccessibleOrgIds(callerUser, allUnits = []) {
    if (!callerUser) return new Set();
    if (isPlatformAdminUser(callerUser)) return null;

    const effectiveScope =
        callerUser.orgScope || getRoleOrgScope(callerUser.role);

    if (effectiveScope === 'all') {
        return null;
    }

    const callerUnitId =
        callerUser.orgUnit?.id?.toString() ||
        callerUser.orgUnit?._id?.toString() ||
        (typeof callerUser.orgUnit === 'string' ? callerUser.orgUnit : '');

    if (effectiveScope === 'specific') {
        const ids = new Set(
            (callerUser.allowedOrgUnits ?? [])
                .map((id) => id?.toString?.() ?? String(id))
                .filter(Boolean)
        );
        if (callerUnitId) ids.add(callerUnitId);
        return ids;
    }

    if (!callerUnitId) {
        // Legacy user without orgUnit bound: allow access only to district-wide if association-admin, else empty set
        if (callerUser.role?.slug === 'association-admin') return null;
        return new Set();
    }

    if (effectiveScope === 'subtree') {
        return new Set(collectSubtreeIds(allUnits, callerUnitId));
    }

    return new Set([callerUnitId]);
}

export function isOrgUnitAccessible(accessibleSet, targetOrgUnitId) {
    if (accessibleSet === null) return true;
    if (!targetOrgUnitId) return false;
    return accessibleSet.has(targetOrgUnitId.toString());
}

export function callerHasPermission(callerUser, permissionKey) {
    if (!callerUser || !permissionKey) return false;
    const perms = Array.isArray(callerUser.permissions) ? callerUser.permissions : [];
    return perms.includes(permissionKey);
}

/**
 * Strips unauthorized fields when reading user accounts (field-level ACLs).
 */
export function applyUserFieldVisibility(formattedUser, callerUser) {
    if (isPlatformAdminUser(callerUser)) return formattedUser;

    const canViewEmail = callerHasPermission(callerUser, 'users.field.email.view');
    return {
        ...formattedUser,
        email: canViewEmail ? formattedUser.email : '[Restricted]',
        restrictedFields: canViewEmail ? [] : ['email'],
    };
}

/**
 * Strips unauthorized PII fields when reading visitor contact messages.
 */
export function applyMessageFieldVisibility(formattedMsg, callerUser) {
    if (isPlatformAdminUser(callerUser)) return formattedMsg;

    const canViewPhone = callerHasPermission(callerUser, 'messages.field.phone.view');
    const canViewEmail = callerHasPermission(callerUser, 'messages.field.email.view');

    return {
        ...formattedMsg,
        phone: canViewPhone ? formattedMsg.phone : '',
        email: canViewEmail ? formattedMsg.email : '',
        restrictedFields: [
            ...(!canViewPhone ? ['phone'] : []),
            ...(!canViewEmail ? ['email'] : []),
        ],
    };
}

/**
 * Strips unauthorized CMS sensitive fields when reading items in the admin CMS console.
 */
export function applyCmsFieldVisibility(resourceKey, data, callerUser) {
    if (!data || typeof data !== 'object' || isPlatformAdminUser(callerUser)) {
        return data;
    }

    if (resourceKey === 'dojos' && !callerHasPermission(callerUser, 'dojos.field.coachContact.view')) {
        const cloned = { ...data };
        if ('coachContact' in cloned) cloned.coachContact = '[Restricted]';
        if ('phone' in cloned) cloned.phone = '[Restricted]';
        return cloned;
    }
    return data;
}

/**
 * Checks whether caller attempted to modify protected CMS fields without field-level permission.
 */
export function findForbiddenCmsFieldEdit(resourceKey, nextData, existingData = {}, callerUser) {
    if (!nextData || typeof nextData !== 'object' || isPlatformAdminUser(callerUser)) {
        return null;
    }

    if (
        resourceKey === 'members' &&
        nextData.verified !== undefined &&
        nextData.verified !== existingData?.verified &&
        !callerHasPermission(callerUser, 'members.field.verification.approve')
    ) {
        return 'Missing field permission: members.field.verification.approve';
    }

    if (
        resourceKey === 'members' &&
        nextData.roleTitle !== undefined &&
        nextData.roleTitle !== existingData?.roleTitle &&
        !callerHasPermission(callerUser, 'members.field.roleTitle.edit')
    ) {
        return 'Missing field permission: members.field.roleTitle.edit';
    }

    if (
        resourceKey === 'achievements' &&
        nextData.verified !== undefined &&
        nextData.verified !== existingData?.verified &&
        !callerHasPermission(callerUser, 'achievements.field.verification.approve')
    ) {
        return 'Missing field permission: achievements.field.verification.approve';
    }

    if (
        resourceKey === 'dojos' &&
        nextData.verified !== undefined &&
        nextData.verified !== existingData?.verified &&
        !callerHasPermission(callerUser, 'dojos.field.verification.approve')
    ) {
        return 'Missing field permission: dojos.field.verification.approve';
    }

    if (
        resourceKey === 'dojos' &&
        ((nextData.coachContact !== undefined &&
            nextData.coachContact !== '[Restricted]' &&
            nextData.coachContact !== existingData?.coachContact) ||
            (nextData.phone !== undefined &&
                nextData.phone !== '[Restricted]' &&
                nextData.phone !== existingData?.phone)) &&
        !callerHasPermission(callerUser, 'dojos.field.coachContact.edit')
    ) {
        return 'Missing field permission: dojos.field.coachContact.edit';
    }

    return null;
}

export function isPlatformOnlyKey(permissionKey) {
    return PLATFORM_ONLY_PERMISSIONS.has(permissionKey);
}

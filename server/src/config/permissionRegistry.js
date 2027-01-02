import { PERMISSION_DEFS_CONTENT } from './permissionDefsContent.js';
import {
    MATRIX_ACTIONS,
    PERMISSION_CATEGORIES,
    PERMISSION_DEFS_GOVERNANCE,
} from './permissionDefsGovernance.js';

export { MATRIX_ACTIONS, PERMISSION_CATEGORIES };

export const PERMISSION_DEFINITIONS = [
    ...PERMISSION_DEFS_GOVERNANCE,
    ...PERMISSION_DEFS_CONTENT,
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

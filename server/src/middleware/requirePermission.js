/**
 * Authorization middleware factory that enforces a single exact `page.action` permission
 * on an already-authenticated request (`req.user` populated by `requireAuth`).
 */
export function requirePermission(permission) {
    if (typeof permission !== 'string' || !permission.trim()) {
        throw new TypeError('requirePermission requires a non-empty permission string');
    }

    const requiredPermission = permission.trim();

    return function permissionMiddleware(req, res, next) {
        if (!req.user) {
            return res.status(401).json({
                status: 'error',
                message: 'Authentication required',
            });
        }

        if (req.user.isActive === false) {
            return res.status(403).json({
                status: 'error',
                message: 'Account is inactive',
            });
        }

        const role = req.user.role;
        const isPopulatedRoleObject =
            typeof role === 'object' &&
            role !== null &&
            !role._bsontype &&
            (typeof role.slug === 'string' || Array.isArray(role.permissions));

        if (!isPopulatedRoleObject) {
            return res.status(403).json({
                status: 'error',
                message: 'Forbidden: role is missing or unpopulated',
            });
        }

        const permissions = Array.isArray(role.permissions)
            ? role.permissions
            : Array.isArray(req.user.permissions)
              ? req.user.permissions
              : null;

        if (!permissions) {
            return res.status(403).json({
                status: 'error',
                message: 'Forbidden: role permissions unavailable',
            });
        }

        const hasExactPermission = permissions.some(
            (entry) => typeof entry === 'string' && entry === requiredPermission
        );

        if (!hasExactPermission) {
            return res.status(403).json({
                status: 'error',
                message: 'Forbidden: insufficient permissions',
            });
        }

        return next();
    };
}

export default requirePermission;

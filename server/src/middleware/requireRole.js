/**
 * Role-based authorization middleware factory.
 * Expects `req.user` to be populated by `requireAuth`.
 */
export function requireRole(...allowedRoleSlugs) {
    const normalizedAllowed = allowedRoleSlugs
        .filter((slug) => typeof slug === 'string' && slug.trim())
        .map((slug) => slug.trim().toLowerCase());

    if (normalizedAllowed.length === 0) {
        throw new TypeError('requireRole requires at least one non-empty role slug');
    }

    const allowedSet = new Set(normalizedAllowed);

    return function roleMiddleware(req, res, next) {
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

        const userRoleSlug =
            typeof req.user.role?.slug === 'string'
                ? req.user.role.slug.trim().toLowerCase()
                : '';

        if (!userRoleSlug || !allowedSet.has(userRoleSlug)) {
            return res.status(403).json({
                status: 'error',
                message: 'Forbidden: insufficient role privileges',
            });
        }

        return next();
    };
}

export default requireRole;

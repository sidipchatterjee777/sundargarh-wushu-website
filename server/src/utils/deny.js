import { recordAuditEvent } from './auditLogger.js';

/**
 * Centralises audit-then-HTTP-error responses for RBAC and scope denials.
 * Preserves existing response shapes (`status`, `message`, optional `errors`).
 */
export function denyWithAudit({
    req,
    res,
    status = 403,
    action,
    targetType,
    targetId = '',
    targetLabel = '',
    orgUnit = null,
    details = {},
    message,
    errors = null,
}) {
    if (action && targetType) {
        void recordAuditEvent({
            req,
            action,
            targetType,
            targetId,
            targetLabel,
            orgUnit,
            status: 'denied',
            details,
        });
    }
    const payload = { status: 'error', message };
    if (errors) payload.errors = errors;
    return res.status(status).json(payload);
}

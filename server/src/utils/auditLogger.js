import mongoose from 'mongoose';
import AuditLog from '../models/AuditLog.js';

const SENSITIVE_KEY_PATTERN = /(password|hash|secret|token|jwt|cookie|authorization|uri)/i;

function sanitizeDetails(value, depth = 0) {
    if (depth > 4) return '[Truncated]';
    if (value === null || value === undefined) return value;
    if (Array.isArray(value)) {
        return value.slice(0, 50).map((item) => sanitizeDetails(item, depth + 1));
    }
    if (value instanceof Date) return value.toISOString();
    if (value instanceof mongoose.Types.ObjectId) return value.toString();
    if (typeof value === 'object') {
        const clean = {};
        for (const [k, v] of Object.entries(value)) {
            if (SENSITIVE_KEY_PATTERN.test(k)) {
                clean[k] = '[REDACTED]';
            } else {
                clean[k] = sanitizeDetails(v, depth + 1);
            }
        }
        return clean;
    }
    if (typeof value === 'string' && value.length > 500) {
        return `${value.slice(0, 500)}…`;
    }
    return value;
}

export async function recordAuditEvent({
    req = null,
    actor = null,
    action,
    targetType,
    targetId = '',
    targetLabel = '',
    orgUnit = null,
    status = 'success',
    details = {},
}) {
    if (!action || !targetType) return null;
    if (mongoose.connection.readyState !== 1) {
        return null;
    }

    try {
        const resolvedActor = actor ?? req?.user ?? null;
        const rawOrgUnit = orgUnit ?? resolvedActor?.orgUnit?.id ?? resolvedActor?.orgUnit ?? null;
        const validOrgUnit =
            rawOrgUnit && mongoose.Types.ObjectId.isValid(rawOrgUnit.toString())
                ? rawOrgUnit.toString()
                : null;

        const actorId =
            resolvedActor?.id && mongoose.Types.ObjectId.isValid(resolvedActor.id.toString())
                ? resolvedActor.id.toString()
                : resolvedActor?._id && mongoose.Types.ObjectId.isValid(resolvedActor._id.toString())
                  ? resolvedActor._id.toString()
                  : null;

        const forwardedFor = req?.headers?.['x-forwarded-for'];
        const ipAddress =
            typeof forwardedFor === 'string'
                ? forwardedFor.split(',')[0].trim()
                : req?.ip || req?.socket?.remoteAddress || '';

        return await AuditLog.create({
            actor: actorId,
            actorName: resolvedActor?.fullName || 'System',
            actorEmail: resolvedActor?.email || '',
            actorRole: resolvedActor?.role?.name || resolvedActor?.role?.slug || '',
            actorRank: Number(resolvedActor?.authorityRank || 0),
            action,
            targetType,
            targetId: targetId ? String(targetId) : '',
            targetLabel: targetLabel ? String(targetLabel) : '',
            orgUnit: validOrgUnit,
            status,
            details: sanitizeDetails(details),
            ipAddress: String(ipAddress).slice(0, 64),
        });
    } catch {
        // Audit persistence errors must never break application requests or leak internal state.
        return null;
    }
}

import assert from 'node:assert/strict';
import { IncomingMessage, ServerResponse } from 'node:http';
import { Duplex } from 'node:stream';
import test from 'node:test';
import cookieParser from 'cookie-parser';
import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { AUTH_COOKIE_NAME } from '../src/config/auth.js';
import {
    ALL_REGISTRY_PERMISSION_KEYS,
    DEFAULT_DENY_SENSITIVE_PERMISSIONS,
    getPermissionRegistryPayload,
} from '../src/config/permissionRegistry.js';
import { apiNotFoundHandler, errorHandler } from '../src/middleware/errorHandler.js';
import AuditLog from '../src/models/AuditLog.js';
import ContactMessage from '../src/models/ContactMessage.js';
import OrganisationUnit from '../src/models/OrganisationUnit.js';
import Role from '../src/models/Role.js';
import User from '../src/models/User.js';
import adminRouter from '../src/routes/admin.js';
import auditRouter from '../src/routes/audit.js';
import authRouter from '../src/routes/auth.js';
import messagesRouter from '../src/routes/messages.js';
import orgUnitsRouter from '../src/routes/orgUnits.js';
import { recordAuditEvent } from '../src/utils/auditLogger.js';
import {
    applyMessageFieldVisibility,
    findForbiddenCmsFieldEdit,
    resolveAccessibleOrgIds,
    resolveEffectivePermissions,
} from '../src/utils/rbacHierarchy.js';

function createApp() {
    const app = express();
    app.use(express.json());
    app.use(cookieParser());
    app.use('/api/auth', authRouter);
    app.use('/api/admin/org-units', orgUnitsRouter);
    app.use('/api/admin/audit-logs', auditRouter);
    app.use('/api/admin', adminRouter);
    app.use('/api/messages', messagesRouter);
    app.use('/api', apiNotFoundHandler);
    app.use(errorHandler);
    return app;
}

async function dispatch(app, { method = 'GET', url = '/', headers = {}, body } = {}) {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'unit-test-secret-do-not-use-in-prod';
    const payload =
        body !== undefined && typeof body !== 'string' ? JSON.stringify(body) : (body ?? '');
    const reqHeaders = {};
    for (const [k, v] of Object.entries(headers)) {
        reqHeaders[k.toLowerCase()] = v;
    }
    if (payload && !reqHeaders['content-type']) reqHeaders['content-type'] = 'application/json';
    if (payload && !reqHeaders['content-length']) {
        reqHeaders['content-length'] = String(Buffer.byteLength(payload));
    }

    const socket = new Duplex({
        read() {},
        write(_chunk, _enc, cb) {
            cb();
        },
    });
    socket.remoteAddress = '127.0.0.1';
    const req = new IncomingMessage(socket);
    req.method = method;
    req.url = url;
    req.headers = reqHeaders;
    const res = new ServerResponse(req);
    res.assignSocket(socket);

    const chunks = [];
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);
    res.write = (chunk, enc, cb) => {
        if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, enc));
        return origWrite(chunk, enc, cb);
    };

    const done = new Promise((resolve) => {
        res.end = (chunk, enc, cb) => {
            if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, enc));
            const out = origEnd(chunk, enc, cb);
            const raw = Buffer.concat(chunks).toString('utf8');
            const idx = raw.indexOf('\r\n\r\n');
            const bodyText = idx >= 0 ? raw.slice(idx + 4) : raw;
            let json = null;
            try {
                json = bodyText ? JSON.parse(bodyText) : null;
            } catch {
                json = null;
            }
            resolve({ status: res.statusCode, headers: res.getHeaders(), body: json });
            return out;
        };
    });

    app(req, res);
    if (payload) req.push(Buffer.from(payload));
    req.push(null);
    return done;
}

test('Permission registry defines categories, matrix rows, field ACLs, and default-deny sensitive keys', () => {
    const payload = getPermissionRegistryPayload();
    assert.ok(payload.categories.length >= 10);
    assert.ok(payload.matrixRows.some((r) => r.level === 'field'));
    assert.ok(DEFAULT_DENY_SENSITIVE_PERMISSIONS.has('users.field.email.edit'));
    assert.ok(DEFAULT_DENY_SENSITIVE_PERMISSIONS.has('audit.view'));
    assert.ok(ALL_REGISTRY_PERMISSION_KEYS.includes('orgunits.view'));

    const customEffective = resolveEffectivePermissions({
        slug: 'custom-reviewer',
        isSystemRole: false,
        permissions: ['news.view'],
    });
    assert.deepEqual(customEffective, ['news.view']);
});

test('Org subtree helper and field-level ACLs isolate subtrees and strip unauthorized fields', () => {
    const hqId = new mongoose.Types.ObjectId();
    const zoneId = new mongoose.Types.ObjectId();
    const clubId = new mongoose.Types.ObjectId();
    const otherZoneId = new mongoose.Types.ObjectId();

    const units = [
        { _id: hqId, parent: null },
        { _id: zoneId, parent: hqId },
        { _id: clubId, parent: zoneId },
        { _id: otherZoneId, parent: hqId },
    ];

    const subtreeSet = resolveAccessibleOrgIds(
        {
            role: { slug: 'block-lead', orgScope: 'subtree' },
            orgUnit: { id: zoneId.toString() },
        },
        units
    );
    assert.equal(subtreeSet.has(zoneId.toString()), true);
    assert.equal(subtreeSet.has(clubId.toString()), true);
    assert.equal(subtreeSet.has(otherZoneId.toString()), false);
    assert.equal(subtreeSet.has(hqId.toString()), false);

    const strippedMsg = applyMessageFieldVisibility(
        {
            id: 'm1',
            name: 'Parent',
            phone: '+91-90000-00000',
            email: 'parent@example.com',
            message: 'Trial date?',
        },
        { role: { slug: 'custom-reader' }, permissions: ['messages.view'] }
    );
    assert.equal(strippedMsg.phone, '');
    assert.equal(strippedMsg.email, '');
    assert.deepEqual(strippedMsg.restrictedFields, ['phone', 'email']);

    const cmsErr = findForbiddenCmsFieldEdit(
        'members',
        { name: 'Coach A', verified: true },
        { name: 'Coach A', verified: false },
        { role: { slug: 'custom-editor' }, permissions: ['members.edit'] }
    );
    assert.match(cmsErr, /members\.field\.verification\.approve/);
});

test('Hierarchy visibility hides equal/higher roles and blocks rank escalation & field edits', async (t) => {
    const app = createApp();
    const callerRoleId = new mongoose.Types.ObjectId();
    const equalRoleId = new mongoose.Types.ObjectId();
    const platRoleId = new mongoose.Types.ObjectId();
    const lowerRoleId = new mongoose.Types.ObjectId();
    const callerId = new mongoose.Types.ObjectId();
    const lowerUserId = new mongoose.Types.ObjectId();
    const equalUserId = new mongoose.Types.ObjectId();

    const callerDoc = {
        _id: callerId,
        fullName: 'Unit Coordinator',
        email: 'coord@sdwa.org',
        isActive: true,
        role: {
            _id: callerRoleId,
            name: 'Zone Lead',
            slug: 'zone-lead',
            authorityRank: 60,
            orgScope: 'all',
            isSystemRole: false,
            isActive: true,
            permissions: ['roles.view', 'roles.create', 'roles.edit', 'users.view', 'users.edit'],
        },
    };

    const allRoles = [
        { _id: platRoleId, name: 'Platform Admin', slug: 'platform-admin', authorityRank: 100, isSystemRole: true },
        { _id: equalRoleId, name: 'Peer Lead', slug: 'peer-lead', authorityRank: 60, isSystemRole: false },
        { _id: lowerRoleId, name: 'Junior Reporter', slug: 'junior-reporter', authorityRank: 20, isSystemRole: false, permissions: ['users.view'] },
    ];

    t.mock.method(User, 'findById', (id) => {
        if (id === equalUserId.toString()) {
            return {
                populate: async () => ({
                    _id: equalUserId,
                    fullName: 'Peer Lead User',
                    email: 'peer@sdwa.org',
                    isActive: true,
                    role: allRoles[1],
                }),
            };
        }
        if (id === lowerUserId.toString()) {
            return {
                populate: async () => ({
                    _id: lowerUserId,
                    fullName: 'Junior Reporter User',
                    email: 'jr@sdwa.org',
                    isActive: true,
                    role: allRoles[2],
                    save: async () => {},
                }),
            };
        }
        return {
            populate: () => ({
                lean: async () => callerDoc,
            }),
        };
    });

    t.mock.method(Role, 'find', () => ({
        sort: () => ({ lean: async () => allRoles }),
    }));
    t.mock.method(Role, 'findById', async (id) => {
        if (id === equalRoleId.toString()) return allRoles[1];
        return null;
    });
    t.mock.method(Role, 'findOne', () => ({ lean: async () => allRoles[0] }));
    t.mock.method(User, 'aggregate', async () => []);
    t.mock.method(User, 'find', () => ({
        select: () => ({
            populate: () => ({
                sort: () => ({
                    lean: async () => [
                        callerDoc,
                        { _id: equalUserId, fullName: 'Peer', email: 'peer@sdwa.org', isActive: true, role: allRoles[1] },
                        { _id: lowerUserId, fullName: 'Junior', email: 'jr@sdwa.org', isActive: true, role: allRoles[2] },
                    ],
                }),
            }),
        }),
    }));

    process.env.JWT_SECRET = process.env.JWT_SECRET || 'unit-test-secret-do-not-use-in-prod';
    const token = jwt.sign({ sub: callerId.toString(), tv: 0 }, process.env.JWT_SECRET, {
        algorithm: 'HS256',
        expiresIn: '5m',
    });
    const cookie = `${AUTH_COOKIE_NAME}=${token}`;

    // 1. Lower-rank caller only discovers roles strictly below rank 60
    const rolesRes = await dispatch(app, { url: '/api/admin/roles', headers: { Cookie: cookie } });
    assert.equal(rolesRes.status, 200);
    assert.deepEqual(
        rolesRes.body.roles.map((r) => r.slug),
        ['junior-reporter']
    );

    // 2. Lower-rank caller cannot create equal-rank role
    const createRes = await dispatch(app, {
        method: 'POST',
        url: '/api/admin/roles',
        headers: { Cookie: cookie },
        body: { name: 'Equal Rank Role', authorityRank: 60, permissions: ['users.view'] },
    });
    assert.equal(createRes.status, 403);
    assert.ok(createRes.body.errors?.authorityRank);

    // 3. Lower-rank caller cannot edit equal-rank role directly
    const patchEqualRole = await dispatch(app, {
        method: 'PATCH',
        url: `/api/admin/roles/${equalRoleId.toString()}`,
        headers: { Cookie: cookie },
        body: { description: 'Hijack' },
    });
    assert.equal(patchEqualRole.status, 403);

    // 4. GET /users hides caller & equal/higher users and strips email without users.field.email.view
    const usersRes = await dispatch(app, { url: '/api/admin/users', headers: { Cookie: cookie } });
    assert.equal(usersRes.status, 200);
    assert.equal(usersRes.body.users.length, 1);
    assert.equal(usersRes.body.users[0].fullName, 'Junior');
    assert.equal(usersRes.body.users[0].email, '[Restricted]');

    // 5. Editing another user's email without users.field.email.edit fails with 403
    const patchEmailRes = await dispatch(app, {
        method: 'PATCH',
        url: `/api/admin/users/${lowerUserId.toString()}`,
        headers: { Cookie: cookie },
        body: { email: 'newjr@sdwa.org' },
    });
    assert.equal(patchEmailRes.status, 403);
    assert.ok(patchEmailRes.body.errors?.email);

    // 6. Audit logger helper is safe without live DB and never throws
    const auditOut = await recordAuditEvent({
        action: 'role.updated',
        targetType: 'Role',
        details: { password: 'secret', token: 'jwt' },
    });
    assert.equal(auditOut, null);
    assert.ok(OrganisationUnit.modelName === 'OrganisationUnit');
    assert.ok(AuditLog.modelName === 'AuditLog');
    assert.ok(ContactMessage.modelName === 'ContactMessage');
});

test('Auth login returns field-level errors on invalid input and dashboard.view is included in system roles', async () => {
    const app = createApp();

    assert.ok(ALL_REGISTRY_PERMISSION_KEYS.includes('dashboard.view'));
    const sysPerms = resolveEffectivePermissions({
        slug: 'secretariat-enquiry-desk',
        isSystemRole: true,
        permissions: ['messages.view'],
    });
    assert.equal(sysPerms.includes('dashboard.view'), true);

    const emptyRes = await dispatch(app, {
        method: 'POST',
        url: '/api/auth/login',
        body: { email: '', password: '' },
    });
    assert.equal(emptyRes.status, 400);
    assert.ok(emptyRes.body.errors?.email);
    assert.ok(emptyRes.body.errors?.password);

    const badEmailRes = await dispatch(app, {
        method: 'POST',
        url: '/api/auth/login',
        body: { email: 'not-valid', password: 'Password123!' },
    });
    assert.equal(badEmailRes.status, 400);
    assert.ok(badEmailRes.body.errors?.email);
    assert.equal(badEmailRes.body.errors?.password, undefined);
});

test('DELETE /api/admin/users/:id enforces organisation subtree isolation and role hierarchy', async (t) => {
    const app = createApp();
    const hqId = new mongoose.Types.ObjectId();
    const zoneId = new mongoose.Types.ObjectId();
    const clubId = new mongoose.Types.ObjectId();
    const otherZoneId = new mongoose.Types.ObjectId();
    const callerId = new mongoose.Types.ObjectId();
    const otherZoneUserId = new mongoose.Types.ObjectId();
    const equalRankUserId = new mongoose.Types.ObjectId();
    const subtreeTargetId = new mongoose.Types.ObjectId();
    const platRoleId = new mongoose.Types.ObjectId();

    const callerRole = {
        _id: new mongoose.Types.ObjectId(),
        name: 'Zone Coordinator',
        slug: 'zone-coordinator',
        authorityRank: 60,
        orgScope: 'subtree',
        isSystemRole: false,
        isActive: true,
        permissions: ['users.view', 'users.delete'],
    };
    const juniorRole = {
        _id: new mongoose.Types.ObjectId(),
        name: 'Club Reporter',
        slug: 'club-reporter',
        authorityRank: 20,
        orgScope: 'own',
        isSystemRole: false,
        isActive: true,
        permissions: ['news.view'],
    };
    const equalRole = {
        _id: new mongoose.Types.ObjectId(),
        name: 'Peer Coordinator',
        slug: 'peer-coordinator',
        authorityRank: 60,
        orgScope: 'subtree',
        isSystemRole: false,
        isActive: true,
        permissions: ['users.view'],
    };

    const callerDoc = {
        _id: callerId,
        fullName: 'Zone Coordinator User',
        email: 'zone@sdwa.org',
        isActive: true,
        orgUnit: zoneId,
        role: callerRole,
    };

    let deletedId = null;
    const units = [
        { _id: hqId, name: 'HQ', code: 'HQ', type: 'district', parent: null, isActive: true },
        { _id: zoneId, name: 'Zone A', code: 'ZONE-A', type: 'zone', parent: hqId, isActive: true },
        { _id: clubId, name: 'Club A1', code: 'CLUB-A1', type: 'club', parent: zoneId, isActive: true },
        { _id: otherZoneId, name: 'Zone B', code: 'ZONE-B', type: 'zone', parent: hqId, isActive: true },
    ];

    t.mock.method(Role, 'findOne', () => ({
        lean: async () => ({ _id: platRoleId, slug: 'platform-admin', authorityRank: 100 }),
    }));
    t.mock.method(OrganisationUnit, 'find', () => ({
        lean: async () => units,
    }));
    t.mock.method(OrganisationUnit, 'findById', (id) => {
        const found = units.find((u) => u._id.toString() === id?.toString()) || null;
        const p = Promise.resolve(found);
        p.select = () => ({ lean: async () => found });
        p.lean = async () => found;
        return p;
    });
    t.mock.method(User, 'findById', (id) => {
        if (id === otherZoneUserId.toString()) {
            return {
                populate: async () => ({
                    _id: otherZoneUserId,
                    fullName: 'Other Zone Reporter',
                    email: 'other@sdwa.org',
                    isActive: true,
                    orgUnit: otherZoneId,
                    role: juniorRole,
                }),
            };
        }
        if (id === equalRankUserId.toString()) {
            return {
                populate: async () => ({
                    _id: equalRankUserId,
                    fullName: 'Peer User',
                    email: 'peer@sdwa.org',
                    isActive: true,
                    orgUnit: zoneId,
                    role: equalRole,
                }),
            };
        }
        if (id === subtreeTargetId.toString()) {
            return {
                populate: async () => ({
                    _id: subtreeTargetId,
                    fullName: 'Club Reporter User',
                    email: 'club@sdwa.org',
                    isActive: true,
                    orgUnit: clubId,
                    role: juniorRole,
                    deleteOne: async () => {
                        deletedId = subtreeTargetId.toString();
                        return { deletedCount: 1 };
                    },
                }),
            };
        }
        return {
            populate: () => ({
                lean: async () => callerDoc,
            }),
        };
    });
    t.mock.method(User, 'findByIdAndDelete', async (id) => {
        deletedId = id.toString();
        return { _id: id };
    });

    const auditDocs = [];
    t.mock.method(AuditLog, 'create', async (doc) => {
        auditDocs.push(doc);
        return doc;
    });

    process.env.JWT_SECRET = process.env.JWT_SECRET || 'unit-test-secret-do-not-use-in-prod';
    const token = jwt.sign({ sub: callerId.toString(), tv: 0 }, process.env.JWT_SECRET, {
        algorithm: 'HS256',
    });

    const prevReadyState = mongoose.connection.readyState;
    Object.defineProperty(mongoose.connection, 'readyState', { value: 1, configurable: true });
    try {
        const crossOrgRes = await dispatch(app, {
            method: 'DELETE',
            url: `/api/admin/users/${otherZoneUserId.toString()}`,
            headers: { cookie: `${AUTH_COOKIE_NAME}=${token}` },
        });
        assert.equal(crossOrgRes.status, 403);
        assert.match(crossOrgRes.body.message, /outside your organisation scope/i);
        assert.ok(auditDocs.some((d) => d.action === 'user.delete_denied' && d.status === 'denied'));

        const rankRes = await dispatch(app, {
            method: 'DELETE',
            url: `/api/admin/users/${equalRankUserId.toString()}`,
            headers: { cookie: `${AUTH_COOKIE_NAME}=${token}` },
        });
        assert.equal(rankRes.status, 403);
        assert.match(rankRes.body.message, /at or above your authority rank/i);

        const okRes = await dispatch(app, {
            method: 'DELETE',
            url: `/api/admin/users/${subtreeTargetId.toString()}`,
            headers: { cookie: `${AUTH_COOKIE_NAME}=${token}` },
        });
        assert.equal(okRes.status, 200);
        assert.equal(deletedId, subtreeTargetId.toString());
        assert.ok(auditDocs.some((d) => d.action === 'user.deleted' && d.status === 'success'));
    } finally {
        Object.defineProperty(mongoose.connection, 'readyState', {
            value: prevReadyState,
            configurable: true,
        });
    }
});

test('POST /api/auth/logout logs auth.logout safely for valid, invalid/expired cookies, and audit failures', async (t) => {
    const app = createApp();
    const userId = new mongoose.Types.ObjectId();
    const roleId = new mongoose.Types.ObjectId();

    t.mock.method(User, 'findById', () => ({
        populate: () => ({
            lean: async () => ({
                _id: userId,
                fullName: 'Audit Logout User',
                email: 'logout@sdwa.org',
                isActive: true,
                orgUnit: new mongoose.Types.ObjectId(),
                role: { _id: roleId, name: 'Zone Lead', slug: 'zone-lead', authorityRank: 60 },
            }),
        }),
    }));

    const auditDocs = [];
    let shouldRejectAudit = false;
    t.mock.method(User, 'updateOne', async () => ({ modifiedCount: 1 }));
    t.mock.method(AuditLog, 'create', async (doc) => {
        if (shouldRejectAudit) throw new Error('Simulated AuditLog write failure');
        auditDocs.push(doc);
        return doc;
    });

    process.env.JWT_SECRET = process.env.JWT_SECRET || 'unit-test-secret-do-not-use-in-prod';
    const validToken = jwt.sign({ sub: userId.toString(), tv: 0 }, process.env.JWT_SECRET, {
        algorithm: 'HS256',
    });

    const prevReadyState = mongoose.connection.readyState;
    Object.defineProperty(mongoose.connection, 'readyState', { value: 1, configurable: true });
    try {
        const res1 = await dispatch(app, {
            method: 'POST',
            url: '/api/auth/logout',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${validToken}` },
        });
        assert.equal(res1.status, 200);
        const setCookie1 = JSON.stringify(res1.headers['set-cookie'] || []);
        assert.match(setCookie1, /sdwa_auth=;/);
        assert.equal(auditDocs.length, 1);
        assert.equal(auditDocs[0].action, 'auth.logout');
        assert.equal(auditDocs[0].details.sessionState, 'authenticated');
        assert.equal(JSON.stringify(auditDocs[0]).includes(validToken), false);

        const res2 = await dispatch(app, {
            method: 'POST',
            url: '/api/auth/logout',
            headers: { cookie: `${AUTH_COOKIE_NAME}=invalid.expired.token` },
        });
        assert.equal(res2.status, 200);
        assert.match(JSON.stringify(res2.headers['set-cookie'] || []), /sdwa_auth=;/);
        assert.equal(auditDocs.length, 2);
        assert.equal(auditDocs[1].action, 'auth.logout');
        assert.equal(auditDocs[1].details.sessionState, 'invalid_or_expired');

        shouldRejectAudit = true;
        const res3 = await dispatch(app, {
            method: 'POST',
            url: '/api/auth/logout',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${validToken}` },
        });
        assert.equal(res3.status, 200);
        assert.match(JSON.stringify(res3.headers['set-cookie'] || []), /sdwa_auth=;/);
    } finally {
        Object.defineProperty(mongoose.connection, 'readyState', {
            value: prevReadyState,
            configurable: true,
        });
    }
});

test('Direct HTTP integration for /api/admin/org-units and /api/admin/audit-logs enforces org subtree and rank scope', async (t) => {
    const app = createApp();
    const hqId = new mongoose.Types.ObjectId();
    const zoneId = new mongoose.Types.ObjectId();
    const clubId = new mongoose.Types.ObjectId();
    const otherZoneId = new mongoose.Types.ObjectId();
    const callerId = new mongoose.Types.ObjectId();

    const callerDoc = {
        _id: callerId,
        fullName: 'Zone Subtree Admin',
        email: 'zonesub@sdwa.org',
        isActive: true,
        orgUnit: zoneId,
        role: {
            _id: new mongoose.Types.ObjectId(),
            name: 'Zone Subtree Admin',
            slug: 'zone-subtree-admin',
            authorityRank: 60,
            orgScope: 'subtree',
            isSystemRole: false,
            isActive: true,
            permissions: ['orgunits.view', 'orgunits.create', 'orgunits.delete', 'audit.view'],
        },
    };

    const units = [
        { _id: hqId, name: 'Sundargarh HQ', code: 'SDWA-HQ', type: 'district', parent: null, isActive: true },
        { _id: zoneId, name: 'Zone A', code: 'ZONE-A', type: 'zone', parent: hqId, isActive: true },
        { _id: clubId, name: 'Club A1', code: 'CLUB-A1', type: 'club', parent: zoneId, isActive: true },
        { _id: otherZoneId, name: 'Zone B', code: 'ZONE-B', type: 'zone', parent: hqId, isActive: true },
    ];

    const platCallerId = new mongoose.Types.ObjectId();
    const platCallerDoc = {
        _id: platCallerId,
        fullName: 'Platform Admin User',
        email: 'admin@sdwa.org',
        isActive: true,
        orgUnit: hqId,
        role: {
            _id: new mongoose.Types.ObjectId(),
            name: 'Platform Admin',
            slug: 'platform-admin',
            authorityRank: 100,
            orgScope: 'all',
            isSystemRole: true,
            isActive: true,
            permissions: ['orgunits.view', 'orgunits.create', 'orgunits.delete', 'audit.view'],
        },
    };

    t.mock.method(User, 'findById', (id) => ({
        populate: () => ({
            lean: async () => (id === platCallerId.toString() ? platCallerDoc : callerDoc),
        }),
    }));
    t.mock.method(User, 'aggregate', async () => []);
    t.mock.method(OrganisationUnit, 'countDocuments', async () => units.length);
    t.mock.method(OrganisationUnit, 'find', () => {
        const result = [...units];
        result.sort = () => ({ lean: async () => units });
        result.lean = async () => units;
        return result;
    });
    t.mock.method(OrganisationUnit, 'findById', (id) => {
        const found = units.find((u) => u._id.toString() === id?.toString()) || null;
        const p = Promise.resolve(found);
        p.select = () => ({ lean: async () => found });
        p.lean = async () => found;
        return p;
    });

    let capturedAuditQuery = null;
    t.mock.method(AuditLog, 'find', (query) => {
        capturedAuditQuery = query;
        return {
            sort: () => ({
                limit: () => ({
                    lean: async () => [
                        {
                            _id: new mongoose.Types.ObjectId(),
                            action: 'user.created',
                            status: 'success',
                            actorName: 'Junior',
                            actorEmail: 'jr@sdwa.org',
                            actorRank: 20,
                            createdAt: new Date().toISOString(),
                        },
                    ],
                }),
            }),
        };
    });

    process.env.JWT_SECRET = process.env.JWT_SECRET || 'unit-test-secret-do-not-use-in-prod';
    const token = jwt.sign({ sub: callerId.toString(), tv: 0 }, process.env.JWT_SECRET, {
        algorithm: 'HS256',
    });

    const platToken = jwt.sign({ sub: platCallerId.toString(), tv: 0 }, process.env.JWT_SECRET, {
        algorithm: 'HS256',
    });

    const prevReadyState = mongoose.connection.readyState;
    Object.defineProperty(mongoose.connection, 'readyState', { value: 1, configurable: true });
    try {
        const orgListRes = await dispatch(app, {
            method: 'GET',
            url: '/api/admin/org-units',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${token}` },
        });
        assert.equal(orgListRes.status, 200);
        const returnedCodes = orgListRes.body.orgUnits.map((u) => u.code);
        assert.deepEqual(returnedCodes.sort(), ['CLUB-A1', 'ZONE-A']);

        const crossOrgCreateRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/org-units',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${token}` },
            body: {
                name: 'Unauthorized Club',
                code: 'UNAUTH-CLUB',
                type: 'club',
                parentId: otherZoneId.toString(),
            },
        });
        assert.equal(crossOrgCreateRes.status, 403);
        assert.match(crossOrgCreateRes.body.message, /outside your assigned organisation subtree/i);

        const crossOrgDeleteRes = await dispatch(app, {
            method: 'DELETE',
            url: `/api/admin/org-units/${hqId.toString()}`,
            headers: { cookie: `${AUTH_COOKIE_NAME}=${token}` },
        });
        assert.equal(crossOrgDeleteRes.status, 403);

        const deleteRootRes = await dispatch(app, {
            method: 'DELETE',
            url: `/api/admin/org-units/${hqId.toString()}`,
            headers: { cookie: `${AUTH_COOKIE_NAME}=${platToken}` },
        });
        assert.equal(deleteRootRes.status, 400);
        assert.match(deleteRootRes.body.message, /root District HQ unit cannot be deleted/i);

        const auditRes = await dispatch(app, {
            method: 'GET',
            url: '/api/admin/audit-logs?action=user.created',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${token}` },
        });
        assert.equal(auditRes.status, 200);
        assert.equal(auditRes.body.logs.length, 1);
        assert.deepEqual(capturedAuditQuery.actorRank, { $lt: 60 });
        assert.ok(Array.isArray(capturedAuditQuery.orgUnit?.$in));
        const scopedOrgStrs = capturedAuditQuery.orgUnit.$in.map((id) => id.toString()).sort();
        assert.deepEqual(scopedOrgStrs, [zoneId.toString(), clubId.toString()].sort());
    } finally {
        Object.defineProperty(mongoose.connection, 'readyState', {
            value: prevReadyState,
            configurable: true,
        });
    }
});

test('POST /api/admin/users enforces users.field.org.assign ACL, scope defaults, and cross-org rejection', async (t) => {
    const app = createApp();
    const hqId = new mongoose.Types.ObjectId();
    const zoneId = new mongoose.Types.ObjectId();
    const clubId = new mongoose.Types.ObjectId();
    const otherZoneId = new mongoose.Types.ObjectId();

    const platUserId = new mongoose.Types.ObjectId();
    const withOrgAssignId = new mongoose.Types.ObjectId();
    const withoutOrgAssignId = new mongoose.Types.ObjectId();
    const specificOneUnitId = new mongoose.Types.ObjectId();
    const specificTwoUnitsId = new mongoose.Types.ObjectId();

    const units = [
        { _id: hqId, name: 'Sundargarh HQ', code: 'SDWA-HQ', type: 'district', parent: null, isActive: true },
        { _id: zoneId, name: 'Zone A', code: 'ZONE-A', type: 'zone', parent: hqId, isActive: true },
        { _id: clubId, name: 'Club A1', code: 'CLUB-A1', type: 'club', parent: zoneId, isActive: true },
        { _id: otherZoneId, name: 'Zone B', code: 'ZONE-B', type: 'zone', parent: hqId, isActive: true },
    ];

    const juniorRole = {
        _id: new mongoose.Types.ObjectId(),
        name: 'Club Reporter',
        slug: 'club-reporter',
        authorityRank: 20,
        orgScope: 'own',
        isSystemRole: false,
        isActive: true,
        permissions: ['news.view'],
    };

    const callers = new Map([
        [
            platUserId.toString(),
            {
                _id: platUserId,
                fullName: 'Platform Admin',
                email: 'plat@sdwa.org',
                isActive: true,
                orgUnit: null,
                role: {
                    _id: new mongoose.Types.ObjectId(),
                    name: 'Platform Admin',
                    slug: 'platform-admin',
                    authorityRank: 100,
                    orgScope: 'all',
                    isSystemRole: true,
                    isActive: true,
                    permissions: ['users.create'],
                },
            },
        ],
        [
            withOrgAssignId.toString(),
            {
                _id: withOrgAssignId,
                fullName: 'Zone Admin With Org Perm',
                email: 'orgassign@sdwa.org',
                isActive: true,
                orgUnit: zoneId,
                role: {
                    _id: new mongoose.Types.ObjectId(),
                    name: 'Zone Org Admin',
                    slug: 'zone-org-admin',
                    authorityRank: 60,
                    orgScope: 'subtree',
                    isSystemRole: false,
                    isActive: true,
                    permissions: ['users.create', 'users.field.role.assign', 'users.field.org.assign'],
                },
            },
        ],
        [
            withoutOrgAssignId.toString(),
            {
                _id: withoutOrgAssignId,
                fullName: 'Zone Admin Without Org Perm',
                email: 'no-orgassign@sdwa.org',
                isActive: true,
                orgUnit: zoneId,
                role: {
                    _id: new mongoose.Types.ObjectId(),
                    name: 'Zone Limited Admin',
                    slug: 'zone-limited-admin',
                    authorityRank: 60,
                    orgScope: 'subtree',
                    isSystemRole: false,
                    isActive: true,
                    permissions: ['users.create', 'users.field.role.assign'],
                },
            },
        ],
        [
            specificOneUnitId.toString(),
            {
                _id: specificOneUnitId,
                fullName: 'Specific Single Unit Admin',
                email: 'spec1@sdwa.org',
                isActive: true,
                orgUnit: null,
                role: {
                    _id: new mongoose.Types.ObjectId(),
                    name: 'Specific Unit Admin',
                    slug: 'spec-unit-admin',
                    authorityRank: 60,
                    orgScope: 'specific',
                    allowedOrgUnits: [otherZoneId],
                    isSystemRole: false,
                    isActive: true,
                    permissions: ['users.create', 'roles.assign'],
                },
            },
        ],
        [
            specificTwoUnitsId.toString(),
            {
                _id: specificTwoUnitsId,
                fullName: 'Specific Multi Unit Admin',
                email: 'spec2@sdwa.org',
                isActive: true,
                orgUnit: null,
                role: {
                    _id: new mongoose.Types.ObjectId(),
                    name: 'Specific Multi Admin',
                    slug: 'spec-multi-admin',
                    authorityRank: 60,
                    orgScope: 'specific',
                    allowedOrgUnits: [zoneId, otherZoneId],
                    isSystemRole: false,
                    isActive: true,
                    permissions: ['users.create', 'roles.assign'],
                },
            },
        ],
    ]);

    t.mock.method(User, 'findById', (id) => ({
        populate: () => ({
            lean: async () => callers.get(id.toString()) || null,
        }),
    }));
    t.mock.method(User, 'exists', async () => null);
    t.mock.method(Role, 'findById', () => ({
        lean: async () => juniorRole,
    }));
    t.mock.method(OrganisationUnit, 'find', () => ({
        lean: async () => units,
    }));
    t.mock.method(OrganisationUnit, 'findById', (id) => {
        const found = units.find((u) => u._id.toString() === id?.toString()) || null;
        const p = Promise.resolve(found);
        p.select = () => ({ lean: async () => found });
        p.lean = async () => found;
        return p;
    });
    t.mock.method(User.prototype, 'save', async function saveStub() {
        return this;
    });
    t.mock.method(User.prototype, 'populate', async function populateStub() {
        this.role = juniorRole;
        return this;
    });

    const auditDocs = [];
    t.mock.method(AuditLog, 'create', async (doc) => {
        auditDocs.push(doc);
        return doc;
    });

    process.env.JWT_SECRET = process.env.JWT_SECRET || 'unit-test-secret-do-not-use-in-prod';
    const signFor = (id) =>
        jwt.sign({ sub: id.toString(), tv: 0 }, process.env.JWT_SECRET, { algorithm: 'HS256' });

    const basePayload = {
        fullName: 'New Staff Member',
        password: 'ValidPassword123!',
        roleId: juniorRole._id.toString(),
    };

    const prevReadyState = mongoose.connection.readyState;
    Object.defineProperty(mongoose.connection, 'readyState', { value: 1, configurable: true });
    try {
        // 1. Admin WITH users.field.org.assign creates user inside subtree child club
        const assignRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(withOrgAssignId)}` },
            body: { ...basePayload, email: 'club-assigned@sdwa.org', orgUnitId: clubId.toString() },
        });
        assert.equal(assignRes.status, 201);
        assert.equal(assignRes.body.user.orgUnit?.id, clubId.toString());

        // 2. Arbitrary cross-organisation assignment rejected with 403 + user.create_denied
        const crossOrgRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(withOrgAssignId)}` },
            body: { ...basePayload, email: 'cross@sdwa.org', orgUnitId: otherZoneId.toString() },
        });
        assert.equal(crossOrgRes.status, 403);
        assert.match(crossOrgRes.body.message, /outside your scope/i);
        assert.ok(auditDocs.some((d) => d.action === 'user.create_denied' && d.status === 'denied'));

        // 3. Admin WITHOUT users.field.org.assign defaults to authorised unit when orgUnitId omitted
        const defaultRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(withoutOrgAssignId)}` },
            body: { ...basePayload, email: 'default-zone@sdwa.org' },
        });
        assert.equal(defaultRes.status, 201);
        assert.equal(defaultRes.body.user.orgUnit?.id, zoneId.toString());

        // 4. Admin WITHOUT users.field.org.assign cannot specify arbitrary non-default orgUnitId
        const overrideRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(withoutOrgAssignId)}` },
            body: { ...basePayload, email: 'override@sdwa.org', orgUnitId: clubId.toString() },
        });
        assert.equal(overrideRes.status, 403);
        assert.match(overrideRes.body.message, /users\.field\.org\.assign/i);

        // 5. Specific-unit scope (single unit, no user.orgUnit) defaults to authorised allowedOrgUnits[0]
        const specOneRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(specificOneUnitId)}` },
            body: { ...basePayload, email: 'spec-one@sdwa.org' },
        });
        assert.equal(specOneRes.status, 201);
        assert.equal(specOneRes.body.user.orgUnit?.id, otherZoneId.toString());

        // 6. Specific-unit scope with multiple units and no home unit fails closed without users.field.org.assign
        const specTwoRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(specificTwoUnitsId)}` },
            body: { ...basePayload, email: 'spec-two@sdwa.org' },
        });
        assert.equal(specTwoRes.status, 403);
        assert.match(specTwoRes.body.message, /users\.field\.org\.assign/i);

        // 7. Platform Admin can create both district-unassigned and org-assigned users
        const platNullRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(platUserId)}` },
            body: { ...basePayload, email: 'plat-null@sdwa.org' },
        });
        assert.equal(platNullRes.status, 201);
        assert.equal(platNullRes.body.user.orgUnit, null);

        const platUnitRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(platUserId)}` },
            body: { ...basePayload, email: 'plat-unit@sdwa.org', orgUnitId: otherZoneId.toString() },
        });
        assert.equal(platUnitRes.status, 201);
        assert.equal(platUnitRes.body.user.orgUnit?.id, otherZoneId.toString());

        // 8. Explicit assignment matching caller's own valid default org under !canAssignOrg succeeds cleanly
        const explicitDefaultRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(withoutOrgAssignId)}` },
            body: { ...basePayload, email: 'explicit-default@sdwa.org', orgUnitId: zoneId.toString() },
        });
        assert.equal(explicitDefaultRes.status, 201);
        assert.equal(explicitDefaultRes.body.user.orgUnit?.id, zoneId.toString());

        // 9. Missing caller orgUnit under own / subtree scope and stale deleted caller org fail closed (403)
        const missingOwnId = new mongoose.Types.ObjectId();
        const missingSubtreeId = new mongoose.Types.ObjectId();
        const staleUnitUserId = new mongoose.Types.ObjectId();
        const deletedUnitId = new mongoose.Types.ObjectId();
        const allScopeNoOrgPermId = new mongoose.Types.ObjectId();
        const specDeletedUnitAdminId = new mongoose.Types.ObjectId();

        callers.set(missingOwnId.toString(), {
            _id: missingOwnId,
            fullName: 'Missing Own Org Admin',
            email: 'missing-own@sdwa.org',
            isActive: true,
            orgUnit: null,
            role: {
                _id: new mongoose.Types.ObjectId(),
                name: 'Own Scope Admin',
                slug: 'own-scope-admin',
                authorityRank: 60,
                orgScope: 'own',
                isSystemRole: false,
                isActive: true,
                permissions: ['users.create', 'roles.assign'],
            },
        });
        callers.set(missingSubtreeId.toString(), {
            _id: missingSubtreeId,
            fullName: 'Missing Subtree Org Admin',
            email: 'missing-subtree@sdwa.org',
            isActive: true,
            orgUnit: null,
            role: {
                _id: new mongoose.Types.ObjectId(),
                name: 'Subtree Scope Admin',
                slug: 'subtree-scope-admin',
                authorityRank: 60,
                orgScope: 'subtree',
                isSystemRole: false,
                isActive: true,
                permissions: ['users.create', 'roles.assign'],
            },
        });
        callers.set(staleUnitUserId.toString(), {
            _id: staleUnitUserId,
            fullName: 'Stale Org Admin',
            email: 'stale-org@sdwa.org',
            isActive: true,
            orgUnit: deletedUnitId,
            role: {
                _id: new mongoose.Types.ObjectId(),
                name: 'Stale Subtree Admin',
                slug: 'stale-subtree-admin',
                authorityRank: 60,
                orgScope: 'subtree',
                isSystemRole: false,
                isActive: true,
                permissions: ['users.create', 'roles.assign'],
            },
        });
        callers.set(allScopeNoOrgPermId.toString(), {
            _id: allScopeNoOrgPermId,
            fullName: 'All Scope No Org Perm Admin',
            email: 'all-no-org@sdwa.org',
            isActive: true,
            orgUnit: null,
            role: {
                _id: new mongoose.Types.ObjectId(),
                name: 'All Scope Admin',
                slug: 'all-scope-no-org',
                authorityRank: 80,
                orgScope: 'all',
                isSystemRole: false,
                isActive: true,
                permissions: ['users.create', 'users.field.role.assign'],
            },
        });
        callers.set(specDeletedUnitAdminId.toString(), {
            _id: specDeletedUnitAdminId,
            fullName: 'Specific Deleted Unit Admin',
            email: 'spec-deleted@sdwa.org',
            isActive: true,
            orgUnit: null,
            role: {
                _id: new mongoose.Types.ObjectId(),
                name: 'Specific Deleted Admin',
                slug: 'spec-deleted-admin',
                authorityRank: 60,
                orgScope: 'specific',
                allowedOrgUnits: [deletedUnitId],
                isSystemRole: false,
                isActive: true,
                permissions: ['users.create', 'roles.assign'],
            },
        });

        const missingOwnRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(missingOwnId)}` },
            body: { ...basePayload, email: 'miss-own@sdwa.org' },
        });
        assert.equal(missingOwnRes.status, 403);

        const missingSubRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(missingSubtreeId)}` },
            body: { ...basePayload, email: 'miss-sub@sdwa.org' },
        });
        assert.equal(missingSubRes.status, 403);

        const staleOrgRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(staleUnitUserId)}` },
            body: { ...basePayload, email: 'stale-target@sdwa.org' },
        });
        assert.equal(staleOrgRes.status, 403);

        // 10. all-scope admin without users.field.org.assign cannot assign arbitrary orgUnitId
        const allScopeArbRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(allScopeNoOrgPermId)}` },
            body: { ...basePayload, email: 'all-arb@sdwa.org', orgUnitId: zoneId.toString() },
        });
        assert.equal(allScopeArbRes.status, 403);
        assert.match(allScopeArbRes.body.message, /users\.field\.org\.assign/i);

        const allScopeDefaultRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(allScopeNoOrgPermId)}` },
            body: { ...basePayload, email: 'all-default@sdwa.org' },
        });
        assert.equal(allScopeDefaultRes.status, 201);
        assert.equal(allScopeDefaultRes.body.user.orgUnit, null);

        // 11. Deleted org unit inside specific allowedOrgUnits fails closed safely
        const specDeletedRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(specDeletedUnitAdminId)}` },
            body: { ...basePayload, email: 'spec-del@sdwa.org' },
        });
        assert.equal(specDeletedRes.status, 403);
    } finally {
        Object.defineProperty(mongoose.connection, 'readyState', {
            value: prevReadyState,
            configurable: true,
        });
    }
});

test('DELETE /api/messages/:id records non-PII message.deleted audit logs safely and ignores failed/unauthorised deletes', async (t) => {
    const app = createApp();
    const zoneId = new mongoose.Types.ObjectId();
    const msgId = new mongoose.Types.ObjectId();
    const missingMsgId = new mongoose.Types.ObjectId();
    const authUserId = new mongoose.Types.ObjectId();
    const unauthUserId = new mongoose.Types.ObjectId();

    const zoneUnit = {
        _id: zoneId,
        name: 'Sundargarh Sadar Unit',
        code: 'SDWA-SNG',
        type: 'block',
        parent: null,
        isActive: true,
    };

    t.mock.method(OrganisationUnit, 'findById', (id) => {
        const found = id?.toString() === zoneId.toString() ? zoneUnit : null;
        const p = Promise.resolve(found);
        p.select = () => ({ lean: async () => found });
        p.lean = async () => found;
        return p;
    });

    t.mock.method(User, 'findById', (id) => ({
        populate: () => ({
            lean: async () => {
                if (id.toString() === unauthUserId.toString()) {
                    return {
                        _id: unauthUserId,
                        fullName: 'News Editor',
                        email: 'news@sdwa.org',
                        isActive: true,
                        orgUnit: zoneId,
                        role: {
                            _id: new mongoose.Types.ObjectId(),
                            name: 'Media Editor',
                            slug: 'media-news-gallery-editor',
                            authorityRank: 40,
                            isSystemRole: true,
                            isActive: true,
                            permissions: ['messages.view'],
                        },
                    };
                }
                return {
                    _id: authUserId,
                    fullName: 'Secretariat Desk',
                    email: 'desk@sdwa.org',
                    isActive: true,
                    orgUnit: zoneId,
                    role: {
                        _id: new mongoose.Types.ObjectId(),
                        name: 'Secretariat & Visitor Enquiry Desk',
                        slug: 'secretariat-enquiry-desk',
                        authorityRank: 40,
                        isSystemRole: true,
                        isActive: true,
                        permissions: ['messages.view', 'messages.delete'],
                    },
                };
            },
        }),
    }));

    let failDeleteDb = false;
    t.mock.method(ContactMessage, 'findByIdAndDelete', (id) => ({
        lean: async () => {
            if (failDeleteDb) {
                throw new Error('Simulated DB delete failure');
            }
            if (id.toString() === msgId.toString()) {
                return {
                    _id: msgId,
                    name: 'Private Citizen Name',
                    phone: '+91-9876543210',
                    email: 'private.visitor@example.com',
                    block: 'Sundargarh',
                    topic: 'Training Admission',
                    message: 'Confidential personal enquiry text',
                };
            }
            return null;
        },
    }));

    const auditDocs = [];
    let failAuditWrite = false;
    t.mock.method(AuditLog, 'create', async (doc) => {
        if (failAuditWrite) throw new Error('AuditLog unavailable');
        auditDocs.push(doc);
        return doc;
    });

    process.env.JWT_SECRET = process.env.JWT_SECRET || 'unit-test-secret-do-not-use-in-prod';
    const authToken = jwt.sign({ sub: authUserId.toString(), tv: 0 }, process.env.JWT_SECRET, {
        algorithm: 'HS256',
    });
    const unauthToken = jwt.sign({ sub: unauthUserId.toString(), tv: 0 }, process.env.JWT_SECRET, {
        algorithm: 'HS256',
    });

    const prevReadyState = mongoose.connection.readyState;
    Object.defineProperty(mongoose.connection, 'readyState', { value: 1, configurable: true });
    try {
        // 1. Unauthorised delete -> 403, no message.deleted audit
        const unauthRes = await dispatch(app, {
            method: 'DELETE',
            url: `/api/messages/${msgId.toString()}`,
            headers: { cookie: `${AUTH_COOKIE_NAME}=${unauthToken}` },
        });
        assert.equal(unauthRes.status, 403);
        assert.equal(auditDocs.some((d) => d.action === 'message.deleted'), false);

        // 2. Invalid ID and 404 -> no message.deleted audit
        const badIdRes = await dispatch(app, {
            method: 'DELETE',
            url: '/api/messages/not-an-object-id',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${authToken}` },
        });
        assert.equal(badIdRes.status, 400);

        const missingRes = await dispatch(app, {
            method: 'DELETE',
            url: `/api/messages/${missingMsgId.toString()}`,
            headers: { cookie: `${AUTH_COOKIE_NAME}=${authToken}` },
        });
        assert.equal(missingRes.status, 404);
        assert.equal(auditDocs.some((d) => d.action === 'message.deleted'), false);

        // 3. Successful delete records non-PII message.deleted audit with actor & org context
        const okRes = await dispatch(app, {
            method: 'DELETE',
            url: `/api/messages/${msgId.toString()}`,
            headers: { cookie: `${AUTH_COOKIE_NAME}=${authToken}` },
        });
        assert.equal(okRes.status, 200);
        const delEvent = auditDocs.find((d) => d.action === 'message.deleted');
        assert.ok(delEvent);
        assert.equal(delEvent.targetType, 'ContactMessage');
        assert.equal(delEvent.targetId, msgId.toString());
        assert.equal(delEvent.targetLabel, `Enquiry ${msgId.toString()}`);
        assert.deepEqual(delEvent.details, {});
        assert.equal(delEvent.actor, authUserId.toString());
        assert.equal(delEvent.orgUnit, zoneId.toString());
        const serialized = JSON.stringify(delEvent);
        assert.equal(serialized.includes('Private Citizen Name'), false);
        assert.equal(serialized.includes('9876543210'), false);
        assert.equal(serialized.includes('private.visitor@example.com'), false);
        assert.equal(serialized.includes('Confidential personal enquiry text'), false);
        assert.equal(serialized.includes('Training Admission'), false);
        assert.equal(serialized.includes('Sundargarh'), false);

        // 4. Audit failure does not break successful deletion
        failAuditWrite = true;
        const resilientRes = await dispatch(app, {
            method: 'DELETE',
            url: `/api/messages/${msgId.toString()}`,
            headers: { cookie: `${AUTH_COOKIE_NAME}=${authToken}` },
        });
        assert.equal(resilientRes.status, 200);
        failAuditWrite = false;

        // 5. DB deletion failure -> HTTP 500 and no message.deleted audit event
        const auditCountBeforeDbError = auditDocs.length;
        failDeleteDb = true;
        const dbErrRes = await dispatch(app, {
            method: 'DELETE',
            url: `/api/messages/${msgId.toString()}`,
            headers: { cookie: `${AUTH_COOKIE_NAME}=${authToken}` },
        });
        assert.equal(dbErrRes.status, 500);
        assert.equal(auditDocs.length, auditCountBeforeDbError);
    } finally {
        Object.defineProperty(mongoose.connection, 'readyState', {
            value: prevReadyState,
            configurable: true,
        });
    }
});

test('Inactive OrganisationUnit policy: blocks new assignments & inactive parents while preserving existing users, login, and role scopes', async (t) => {
    const app = createApp();
    const hqId = new mongoose.Types.ObjectId();
    const activeZoneId = new mongoose.Types.ObjectId();
    const inactiveZoneId = new mongoose.Types.ObjectId();
    const otherInactiveZoneId = new mongoose.Types.ObjectId();

    const platId = new mongoose.Types.ObjectId();
    const restrictedInactiveAdminId = new mongoose.Types.ObjectId();
    const existingUserOnInactiveId = new mongoose.Types.ObjectId();
    const targetRoleId = new mongoose.Types.ObjectId();
    const existingScopedRoleId = new mongoose.Types.ObjectId();

    const units = [
        { _id: hqId, name: 'Sundargarh HQ', code: 'SDWA-HQ', type: 'district', parent: null, isActive: true },
        { _id: activeZoneId, name: 'Active Zone', code: 'SDWA-ACT', type: 'block', parent: hqId, isActive: true },
        { _id: inactiveZoneId, name: 'Inactive Zone', code: 'SDWA-INACT', type: 'block', parent: hqId, isActive: false },
        { _id: otherInactiveZoneId, name: 'Other Inactive', code: 'SDWA-INACT2', type: 'block', parent: hqId, isActive: false },
    ];

    const juniorRole = {
        _id: targetRoleId,
        name: 'Club Reporter',
        slug: 'club-reporter',
        authorityRank: 20,
        orgScope: 'own',
        isSystemRole: false,
        isActive: true,
        permissions: ['news.view'],
    };

    const platUser = {
        _id: platId,
        fullName: 'Platform Admin',
        email: 'plat@sdwa.org',
        isActive: true,
        orgUnit: null,
        role: {
            _id: new mongoose.Types.ObjectId(),
            name: 'Platform Admin',
            slug: 'platform-admin',
            authorityRank: 100,
            orgScope: 'all',
            isSystemRole: true,
            isActive: true,
            permissions: ['users.create', 'users.edit', 'roles.create', 'roles.edit', 'orgunits.create'],
        },
    };

    const restrictedCaller = {
        _id: restrictedInactiveAdminId,
        fullName: 'Limited Inactive Unit Admin',
        email: 'limited-inact@sdwa.org',
        isActive: true,
        orgUnit: inactiveZoneId,
        role: {
            _id: new mongoose.Types.ObjectId(),
            name: 'Block Lead',
            slug: 'block-lead',
            authorityRank: 60,
            orgScope: 'own',
            isSystemRole: false,
            isActive: true,
            permissions: ['users.create', 'users.field.role.assign'],
        },
    };

    const existingUserOnInactive = {
        _id: existingUserOnInactiveId,
        fullName: 'Existing Inactive Unit User',
        email: 'existing-inact@sdwa.org',
        isActive: true,
        orgUnit: inactiveZoneId,
        role: juniorRole,
        comparePassword: async () => true,
        save: async function saveSelf() {
            return this;
        },
        populate: async function popSelf() {
            this.role = juniorRole;
            return this;
        },
    };

    const existingScopedRole = {
        _id: existingScopedRoleId,
        name: 'Legacy Specific Role',
        slug: 'legacy-specific-role',
        description: 'Original desc',
        authorityRank: 40,
        orgScope: 'specific',
        allowedOrgUnits: [inactiveZoneId],
        permissions: ['news.view'],
        isSystemRole: false,
        isActive: true,
        save: async function saveRole() {
            return this;
        },
    };

    t.mock.method(User, 'findById', (id) => {
        if (id.toString() === existingUserOnInactiveId.toString()) {
            return {
                populate: (_rel, fields) => {
                    if (typeof fields === 'string' && fields.includes('permissions')) {
                        return { lean: async () => existingUserOnInactive };
                    }
                    const p = Promise.resolve(existingUserOnInactive);
                    p.lean = async () => existingUserOnInactive;
                    return p;
                },
            };
        }
        return {
            populate: () => ({
                lean: async () => {
                    if (id.toString() === restrictedInactiveAdminId.toString()) return restrictedCaller;
                    return platUser;
                },
            }),
        };
    });
    t.mock.method(User, 'findOne', () => ({
        select: () => ({
            populate: async () => existingUserOnInactive,
        }),
    }));
    t.mock.method(User, 'exists', async () => null);
    t.mock.method(User, 'countDocuments', async () => 1);
    t.mock.method(User.prototype, 'save', async function saveProto() {
        return this;
    });
    t.mock.method(User.prototype, 'populate', async function popProto() {
        this.role = juniorRole;
        return this;
    });

    t.mock.method(Role, 'findOne', () => ({
        lean: async () => ({ _id: platUser.role._id, slug: 'platform-admin', authorityRank: 100 }),
    }));
    t.mock.method(Role, 'findById', (id) => {
        if (id.toString() === existingScopedRoleId.toString()) {
            return Promise.resolve(existingScopedRole);
        }
        return {
            lean: async () => juniorRole,
        };
    });
    t.mock.method(Role, 'exists', async () => null);
    t.mock.method(Role, 'create', async (doc) => ({ _id: new mongoose.Types.ObjectId(), ...doc }));

    t.mock.method(OrganisationUnit, 'find', () => ({
        lean: async () => units,
    }));
    t.mock.method(OrganisationUnit, 'findById', (id) => {
        const found = units.find((u) => u._id.toString() === id?.toString()) || null;
        const p = Promise.resolve(found);
        p.select = () => ({ lean: async () => found });
        p.lean = async () => found;
        return p;
    });
    t.mock.method(AuditLog, 'create', async (doc) => doc);

    process.env.JWT_SECRET = process.env.JWT_SECRET || 'unit-test-secret-do-not-use-in-prod';
    const signFor = (id) =>
        jwt.sign({ sub: id.toString(), tv: 0 }, process.env.JWT_SECRET, { algorithm: 'HS256' });

    const prevReadyState = mongoose.connection.readyState;
    Object.defineProperty(mongoose.connection, 'readyState', { value: 1, configurable: true });
    try {
        // 1. New user assignment to inactive unit rejected
        const createInactRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(platId)}` },
            body: {
                fullName: 'New User Inactive',
                email: 'new-inact@sdwa.org',
                password: 'ValidPassword123!',
                roleId: targetRoleId.toString(),
                orgUnitId: inactiveZoneId.toString(),
            },
        });
        assert.equal(createInactRes.status, 400);
        assert.match(createInactRes.body.message, /inactive organisation unit/i);

        // 2. Restricted caller with inactive default unit fails closed
        const restrictedFailRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(restrictedInactiveAdminId)}` },
            body: {
                fullName: 'Subordinate',
                email: 'sub-fail@sdwa.org',
                password: 'ValidPassword123!',
                roleId: targetRoleId.toString(),
            },
        });
        assert.equal(restrictedFailRes.status, 400);
        assert.match(restrictedFailRes.body.message, /currently inactive/i);

        // 3. Moving existing user onto another inactive unit rejected
        const moveToInactiveRes = await dispatch(app, {
            method: 'PATCH',
            url: `/api/admin/users/${existingUserOnInactiveId.toString()}`,
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(platId)}` },
            body: { orgUnitId: otherInactiveZoneId.toString() },
        });
        assert.equal(moveToInactiveRes.status, 400);
        assert.match(moveToInactiveRes.body.message, /inactive organisation unit/i);

        // 4. Editing other fields while retaining current inactive unit succeeds & flags isActive: false
        const keepInactiveEditRes = await dispatch(app, {
            method: 'PATCH',
            url: `/api/admin/users/${existingUserOnInactiveId.toString()}`,
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(platId)}` },
            body: {
                fullName: 'Renamed Inactive User',
                orgUnitId: inactiveZoneId.toString(),
            },
        });
        assert.equal(keepInactiveEditRes.status, 200);
        assert.equal(keepInactiveEditRes.body.user.fullName, 'Renamed Inactive User');
        assert.equal(keepInactiveEditRes.body.user.orgUnit?.id, inactiveZoneId.toString());
        assert.equal(keepInactiveEditRes.body.user.orgUnit?.isActive, false);

        // 5. Moving user from inactive unit to active unit succeeds
        const moveToActiveRes = await dispatch(app, {
            method: 'PATCH',
            url: `/api/admin/users/${existingUserOnInactiveId.toString()}`,
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(platId)}` },
            body: { orgUnitId: activeZoneId.toString() },
        });
        assert.equal(moveToActiveRes.status, 200);
        assert.equal(moveToActiveRes.body.user.orgUnit?.id, activeZoneId.toString());
        assert.equal(moveToActiveRes.body.user.orgUnit?.isActive, true);

        // Reset stubbed user's orgUnit back to inactiveZoneId for login test
        existingUserOnInactive.orgUnit = inactiveZoneId;

        // 6. Existing user assigned to inactive unit can still authenticate (/login and /me)
        const loginRes = await dispatch(app, {
            method: 'POST',
            url: '/api/auth/login',
            body: { email: 'existing-inact@sdwa.org', password: 'ValidPassword123!' },
        });
        assert.equal(loginRes.status, 200);
        assert.equal(loginRes.body.user.orgUnit?.id, inactiveZoneId.toString());
        assert.equal(loginRes.body.user.orgUnit?.isActive, false);

        const meRes = await dispatch(app, {
            method: 'GET',
            url: '/api/auth/me',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(existingUserOnInactiveId)}` },
        });
        assert.equal(meRes.status, 200);
        assert.equal(meRes.body.user.orgUnit?.isActive, false);

        // 7. Existing role scope referencing unit that later became inactive remains valid on edit
        const keepRoleScopeRes = await dispatch(app, {
            method: 'PATCH',
            url: `/api/admin/roles/${existingScopedRoleId.toString()}`,
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(platId)}` },
            body: {
                description: 'Updated description keeping legacy unit',
                allowedOrgUnits: [inactiveZoneId.toString()],
            },
        });
        assert.equal(keepRoleScopeRes.status, 200);
        assert.deepEqual(keepRoleScopeRes.body.role.allowedOrgUnits, [inactiveZoneId.toString()]);

        // 8. Adding new inactive unit to Role.allowedOrgUnits rejected (POST and PATCH)
        const newRoleInactiveScopeRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/roles',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(platId)}` },
            body: {
                name: 'New Scoped Role',
                authorityRank: 35,
                orgScope: 'specific',
                allowedOrgUnits: [inactiveZoneId.toString()],
                permissions: ['news.view'],
            },
        });
        assert.equal(newRoleInactiveScopeRes.status, 400);
        assert.match(newRoleInactiveScopeRes.body.message, /inactive organisation unit/i);

        const patchAddInactiveScopeRes = await dispatch(app, {
            method: 'PATCH',
            url: `/api/admin/roles/${existingScopedRoleId.toString()}`,
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(platId)}` },
            body: {
                allowedOrgUnits: [inactiveZoneId.toString(), otherInactiveZoneId.toString()],
            },
        });
        assert.equal(patchAddInactiveScopeRes.status, 400);
        assert.match(patchAddInactiveScopeRes.body.message, /inactive organisation unit/i);

        // 9. Child unit creation under inactive parent rejected
        const childUnderInactiveRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/org-units',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(platId)}` },
            body: {
                name: 'Nested Club',
                code: 'SDWA-NESTED',
                type: 'club',
                parentId: inactiveZoneId.toString(),
            },
        });
        assert.equal(childUnderInactiveRes.status, 400);
        assert.match(childUnderInactiveRes.body.message, /inactive parent/i);

        // 10. Reactivated unit becomes eligible for new assignments again
        units[2].isActive = true;
        const reactivatedAssignRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${signFor(platId)}` },
            body: {
                fullName: 'Reactivated Unit User',
                email: 'reactivated@sdwa.org',
                password: 'ValidPassword123!',
                roleId: targetRoleId.toString(),
                orgUnitId: inactiveZoneId.toString(),
            },
        });
        assert.equal(reactivatedAssignRes.status, 201);
        assert.equal(reactivatedAssignRes.body.user.orgUnit?.id, inactiveZoneId.toString());
        assert.equal(reactivatedAssignRes.body.user.orgUnit?.isActive, true);
    } finally {
        Object.defineProperty(mongoose.connection, 'readyState', {
            value: prevReadyState,
            configurable: true,
        });
    }
});

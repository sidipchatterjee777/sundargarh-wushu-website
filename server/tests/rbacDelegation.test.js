import assert from 'node:assert/strict';
import { IncomingMessage, ServerResponse } from 'node:http';
import { Duplex } from 'node:stream';
import test from 'node:test';
import cookieParser from 'cookie-parser';
import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { AUTH_COOKIE_NAME } from '../src/config/auth.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import AuditLog from '../src/models/AuditLog.js';
import OrganisationUnit from '../src/models/OrganisationUnit.js';
import Role from '../src/models/Role.js';
import User from '../src/models/User.js';
import adminRouter from '../src/routes/admin.js';
import { canActOnRole } from '../src/utils/rbacHierarchy.js';

function createApp() {
    const app = express();
    app.use(express.json());
    app.use(cookieParser());
    app.use('/api/admin', adminRouter);
    app.use(errorHandler);
    return app;
}

async function dispatch(app, { method = 'GET', url = '/', headers = {}, body } = {}) {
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
    const socket = new Duplex({ read() {}, write(_c, _e, cb) { cb(); } });
    socket.remoteAddress = '127.0.0.1';
    const req = new IncomingMessage(socket);
    req.method = method;
    req.url = url;
    req.headers = reqHeaders;
    const res = new ServerResponse(req);
    res.assignSocket(socket);
    const chunks = [];
    const ow = res.write.bind(res);
    const oe = res.end.bind(res);
    res.write = (c, e, cb) => { if (c) chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c, e)); return ow(c, e, cb); };
    const done = new Promise((resolve) => {
        res.end = (c, e, cb) => {
            if (c) chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c, e));
            const out = oe(c, e, cb);
            const raw = Buffer.concat(chunks).toString('utf8');
            const idx = raw.indexOf('\r\n\r\n');
            const text = idx >= 0 ? raw.slice(idx + 4) : raw;
            let json = null;
            try { json = text ? JSON.parse(text) : null; } catch { json = null; }
            resolve({ status: res.statusCode, body: json });
            return out;
        };
    });
    app(req, res);
    if (payload) req.push(Buffer.from(payload));
    req.push(null);
    return done;
}

test('canActOnRole prevents indirect privilege escalation while allowing legitimate delegation', () => {
    const caller = {
        authorityRank: 60,
        role: { slug: 'zone-manager', isSystemRole: false, authorityRank: 60 },
        permissions: ['users.view', 'users.create', 'users.edit', 'users.reset_password', 'roles.assign', 'dojos.view'],
    };
    const safeLowerRole = {
        slug: 'dojo-viewer',
        isSystemRole: false,
        authorityRank: 30,
        permissions: ['dojos.view'],
    };
    const escalatedLowerRole = {
        slug: 'secretariat-enquiry-desk',
        isSystemRole: true,
        authorityRank: 40,
        permissions: ['messages.view', 'dojos.view'],
    };
    const equalRankRole = {
        slug: 'peer-manager',
        isSystemRole: false,
        authorityRank: 60,
        permissions: ['dojos.view'],
    };
    const platCaller = {
        authorityRank: 100,
        role: { slug: 'platform-admin', isSystemRole: true, authorityRank: 100 },
        permissions: ['*'],
    };

    assert.equal(canActOnRole(caller, safeLowerRole), true);
    assert.equal(canActOnRole(caller, escalatedLowerRole), false);
    assert.equal(canActOnRole(caller, equalRankRole), false);
    assert.equal(canActOnRole(platCaller, escalatedLowerRole), true);
    assert.equal(canActOnRole(platCaller, equalRankRole), true);
});

test('HTTP routes block rank-60 caller from indirect escalation via user/role endpoints', async (t) => {
    process.env.JWT_SECRET = 'unit-test-secret-do-not-use-in-prod';
    const app = createApp();

    const callerRole = {
        _id: new mongoose.Types.ObjectId(),
        name: 'Zone Manager',
        slug: 'zone-manager',
        isSystemRole: false,
        authorityRank: 60,
        orgScope: 'all',
        permissions: [
            'users.view',
            'users.create',
            'users.edit',
            'users.delete',
            'users.reset_password',
            'users.field.email.edit',
            'users.field.role.assign',
            'users.field.org.assign',
            'roles.view',
            'roles.assign',
            'roles.delete',
            'dojos.view',
        ],
        isActive: true,
    };
    const secretariatRole = {
        _id: new mongoose.Types.ObjectId(),
        name: 'Secretariat & Visitor Enquiry Desk',
        slug: 'secretariat-enquiry-desk',
        isSystemRole: true,
        authorityRank: 40,
        orgScope: 'all',
        permissions: ['messages.view', 'messages.delete'],
        isActive: true,
    };
    const newsEditorRole = {
        _id: new mongoose.Types.ObjectId(),
        name: 'News Editor',
        slug: 'custom-news-editor',
        isSystemRole: false,
        authorityRank: 30,
        orgScope: 'all',
        permissions: ['news.view', 'news.create'],
        isActive: true,
    };
    const dojoViewerRole = {
        _id: new mongoose.Types.ObjectId(),
        name: 'Dojo Viewer',
        slug: 'dojo-viewer',
        isSystemRole: false,
        authorityRank: 20,
        orgScope: 'all',
        permissions: ['dojos.view'],
        isActive: true,
    };
    const platRole = {
        _id: new mongoose.Types.ObjectId(),
        name: 'Platform Admin',
        slug: 'platform-admin',
        isSystemRole: true,
        authorityRank: 100,
        orgScope: 'all',
        permissions: [],
        isActive: true,
    };

    const callerUser = {
        _id: new mongoose.Types.ObjectId(),
        fullName: 'Zone Manager',
        email: 'zone@example.com',
        isActive: true,
        tokenVersion: 0,
        role: callerRole,
    };
    const newsUser = {
        _id: new mongoose.Types.ObjectId(),
        fullName: 'News Editor User',
        email: 'news@example.com',
        isActive: true,
        tokenVersion: 0,
        role: newsEditorRole,
        save: async function () { return this; },
        populate: async function () { return this; },
    };
    const viewerUser = {
        _id: new mongoose.Types.ObjectId(),
        fullName: 'Dojo Viewer User',
        email: 'viewer@example.com',
        isActive: true,
        tokenVersion: 0,
        role: dojoViewerRole,
        save: async function () { return this; },
        populate: async function () { return this; },
    };

    const usersById = new Map([
        [callerUser._id.toString(), callerUser],
        [newsUser._id.toString(), newsUser],
        [viewerUser._id.toString(), viewerUser],
    ]);
    const rolesById = new Map([
        [callerRole._id.toString(), callerRole],
        [secretariatRole._id.toString(), secretariatRole],
        [newsEditorRole._id.toString(), newsEditorRole],
        [dojoViewerRole._id.toString(), dojoViewerRole],
        [platRole._id.toString(), platRole],
    ]);

    t.mock.method(User, 'findById', (id) => {
        const doc = usersById.get(id?.toString?.() ?? String(id)) ?? null;
        return {
            populate: () => ({
                lean: async () => (doc ? { ...doc } : null),
                then: (res, rej) => Promise.resolve(doc).then(res, rej),
            }),
            lean: async () => (doc ? { ...doc } : null),
        };
    });
    t.mock.method(User, 'exists', async () => null);
    t.mock.method(User, 'countDocuments', async () => 1);
    t.mock.method(User.prototype, 'save', async function () {
        this._id = this._id || new mongoose.Types.ObjectId();
        return this;
    });
    t.mock.method(User.prototype, 'populate', async function () {
        this.role = rolesById.get(this.role?.toString?.()) ?? this.role;
        return this;
    });
    t.mock.method(Role, 'findById', (id) => {
        const doc = rolesById.get(id?.toString?.() ?? String(id)) ?? null;
        return {
            lean: async () => (doc ? { ...doc } : null),
            then: (res, rej) => Promise.resolve(doc).then(res, rej),
        };
    });
    t.mock.method(Role, 'findOne', () => ({ lean: async () => platRole }));
    t.mock.method(OrganisationUnit, 'find', () => ({ lean: async () => [] }));
    t.mock.method(AuditLog, 'create', async (doc) => doc);

    const token = jwt.sign({ sub: callerUser._id.toString(), tv: 0 }, process.env.JWT_SECRET, {
        algorithm: 'HS256',
    });
    const cookie = `${AUTH_COOKIE_NAME}=${token}`;

    const prevReadyState = mongoose.connection.readyState;
    Object.defineProperty(mongoose.connection, 'readyState', { value: 1, configurable: true });
    try {
        // 1. Rank-60 caller without messages.view CANNOT create a Secretariat user
        const createSecRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie },
            body: {
                fullName: 'Fake Desk',
                email: 'desk@example.com',
                password: 'StrongPassword123!',
                roleId: secretariatRole._id.toString(),
            },
        });
        assert.equal(createSecRes.status, 403);

        // 2. Rank-60 caller without news.* CANNOT reset password of News Editor user
        const resetNewsRes = await dispatch(app, {
            method: 'PATCH',
            url: `/api/admin/users/${newsUser._id.toString()}`,
            headers: { cookie },
            body: { password: 'HijackedPassword123!' },
        });
        assert.equal(resetNewsRes.status, 403);

        // 3. Rank-60 caller without news.* CANNOT change email of News Editor user
        const emailNewsRes = await dispatch(app, {
            method: 'PATCH',
            url: `/api/admin/users/${newsUser._id.toString()}`,
            headers: { cookie },
            body: { email: 'attacker@example.com' },
        });
        assert.equal(emailNewsRes.status, 403);

        // 4. Rank-60 caller CANNOT reassign Dojo Viewer to News Editor role
        const reassignUpRes = await dispatch(app, {
            method: 'PATCH',
            url: `/api/admin/users/${viewerUser._id.toString()}`,
            headers: { cookie },
            body: { roleId: newsEditorRole._id.toString() },
        });
        assert.equal(reassignUpRes.status, 403);

        // 5. Rank-60 caller CANNOT reassign-and-delete involving News Editor role
        const radRes = await dispatch(app, {
            method: 'POST',
            url: `/api/admin/roles/${dojoViewerRole._id.toString()}/reassign-and-delete`,
            headers: { cookie },
            body: { replacementRoleId: newsEditorRole._id.toString() },
        });
        assert.equal(radRes.status, 403);

        // 6. Legitimate delegation: creating and updating Dojo Viewer user succeeds
        const createViewerRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie },
            body: {
                fullName: 'Legit Viewer',
                email: 'legitviewer@example.com',
                password: 'StrongPassword123!',
                roleId: dojoViewerRole._id.toString(),
            },
        });
        assert.equal(createViewerRes.status, 201);

        const resetViewerRes = await dispatch(app, {
            method: 'PATCH',
            url: `/api/admin/users/${viewerUser._id.toString()}`,
            headers: { cookie },
            body: { password: 'NewViewerPassword123!' },
        });
        assert.equal(resetViewerRes.status, 200);
    } finally {
        Object.defineProperty(mongoose.connection, 'readyState', {
            value: prevReadyState,
            configurable: true,
        });
    }
});

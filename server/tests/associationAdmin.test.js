import assert from 'node:assert/strict';
import { IncomingMessage, ServerResponse } from 'node:http';
import { Duplex } from 'node:stream';
import test from 'node:test';
import cookieParser from 'cookie-parser';
import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { DEFAULT_ROLES } from '../scripts/seedRoles.js';
import { AUTH_COOKIE_NAME } from '../src/config/auth.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import AuditLog from '../src/models/AuditLog.js';
import OrganisationUnit from '../src/models/OrganisationUnit.js';
import Role from '../src/models/Role.js';
import User from '../src/models/User.js';
import adminRouter from '../src/routes/admin.js';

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
    for (const [k, v] of Object.entries(headers)) reqHeaders[k.toLowerCase()] = v;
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

test('Association Admin can create, reset password, and toggle subordinate staff while blocked from Platform Admin', async (t) => {
    process.env.JWT_SECRET = 'unit-test-secret-do-not-use-in-prod';
    const app = createApp();

    const bySlug = new Map(DEFAULT_ROLES.map((r) => [r.slug, r]));
    const assocRole = {
        _id: new mongoose.Types.ObjectId(),
        ...bySlug.get('association-admin'),
        authorityRank: 80,
        orgScope: 'all',
        isActive: true,
    };
    const platRole = {
        _id: new mongoose.Types.ObjectId(),
        ...bySlug.get('platform-admin'),
        authorityRank: 100,
        orgScope: 'all',
        isActive: true,
    };
    const mediaRole = {
        _id: new mongoose.Types.ObjectId(),
        ...bySlug.get('media-news-gallery-editor'),
        authorityRank: 40,
        orgScope: 'all',
        isActive: true,
    };

    const assocUser = {
        _id: new mongoose.Types.ObjectId(),
        fullName: 'SDWA Assoc Admin',
        email: 'assoc@example.com',
        isActive: true,
        tokenVersion: 0,
        orgUnit: null,
        role: assocRole,
    };
    const platUser = {
        _id: new mongoose.Types.ObjectId(),
        fullName: 'Platform Owner',
        email: 'owner@example.com',
        isActive: true,
        tokenVersion: 0,
        orgUnit: null,
        role: platRole,
        save: async function () { return this; },
        populate: async function () { return this; },
    };
    const staffUser = {
        _id: new mongoose.Types.ObjectId(),
        fullName: 'Media Volunteer',
        email: 'media@example.com',
        isActive: true,
        tokenVersion: 0,
        orgUnit: null,
        role: mediaRole,
        save: async function () { return this; },
        populate: async function () { this.role = mediaRole; return this; },
    };

    const usersById = new Map([
        [assocUser._id.toString(), assocUser],
        [platUser._id.toString(), platUser],
        [staffUser._id.toString(), staffUser],
    ]);
    const rolesById = new Map([
        [assocRole._id.toString(), assocRole],
        [platRole._id.toString(), platRole],
        [mediaRole._id.toString(), mediaRole],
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
        return { lean: async () => (doc ? { ...doc } : null) };
    });
    t.mock.method(Role, 'findOne', () => ({ lean: async () => platRole }));
    t.mock.method(OrganisationUnit, 'find', () => ({ lean: async () => [] }));
    t.mock.method(AuditLog, 'create', async (doc) => doc);

    const token = jwt.sign({ sub: assocUser._id.toString(), tv: 0 }, process.env.JWT_SECRET, {
        algorithm: 'HS256',
    });
    const cookie = `${AUTH_COOKIE_NAME}=${token}`;

    const prevReadyState = mongoose.connection.readyState;
    Object.defineProperty(mongoose.connection, 'readyState', { value: 1, configurable: true });
    try {
        // 1. Create authorised subordinate staff user
        const createRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie },
            body: {
                fullName: 'New Media Editor',
                email: 'newmedia@example.com',
                password: 'StrongPassword123!',
                roleId: mediaRole._id.toString(),
            },
        });
        assert.equal(createRes.status, 201);
        assert.equal(createRes.body.user.email, 'newmedia@example.com');

        // 2. Reset subordinate password -> increments tokenVersion
        const resetRes = await dispatch(app, {
            method: 'PATCH',
            url: `/api/admin/users/${staffUser._id.toString()}`,
            headers: { cookie },
            body: { password: 'NewSubPassword456!' },
        });
        assert.equal(resetRes.status, 200);
        assert.equal(staffUser.tokenVersion, 1);

        // 3. Deactivate & reactivate subordinate account
        const offRes = await dispatch(app, {
            method: 'PATCH',
            url: `/api/admin/users/${staffUser._id.toString()}`,
            headers: { cookie },
            body: { isActive: false },
        });
        assert.equal(offRes.status, 200);
        assert.equal(staffUser.isActive, false);

        const onRes = await dispatch(app, {
            method: 'PATCH',
            url: `/api/admin/users/${staffUser._id.toString()}`,
            headers: { cookie },
            body: { isActive: true },
        });
        assert.equal(onRes.status, 200);
        assert.equal(staffUser.isActive, true);

        // 4. Cannot create Platform Admin account
        const createPlatRes = await dispatch(app, {
            method: 'POST',
            url: '/api/admin/users',
            headers: { cookie },
            body: {
                fullName: 'Fake Platform Admin',
                email: 'fakeplat@example.com',
                password: 'StrongPassword123!',
                roleId: platRole._id.toString(),
            },
        });
        assert.equal(createPlatRes.status, 403);

        // 5. Cannot modify or reset Platform Admin password
        const touchPlatRes = await dispatch(app, {
            method: 'PATCH',
            url: `/api/admin/users/${platUser._id.toString()}`,
            headers: { cookie },
            body: { password: 'ResetAttempt1234!' },
        });
        assert.equal(touchPlatRes.status, 403);
    } finally {
        Object.defineProperty(mongoose.connection, 'readyState', {
            value: prevReadyState,
            configurable: true,
        });
    }
});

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
import authRouter from '../src/routes/auth.js';

function createApp() {
    const app = express();
    app.use(express.json());
    app.use(cookieParser());
    app.use('/api/auth', authRouter);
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
    if (payload && !reqHeaders['content-type']) {
        reqHeaders['content-type'] = 'application/json';
    }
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
    res.write = (chunk, encoding, cb) => {
        if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
        return origWrite(chunk, encoding, cb);
    };

    const done = new Promise((resolve) => {
        res.end = (chunk, encoding, cb) => {
            if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
            const out = origEnd(chunk, encoding, cb);
            const raw = Buffer.concat(chunks).toString('utf8');
            const idx = raw.indexOf('\r\n\r\n');
            const text = idx >= 0 ? raw.slice(idx + 4) : raw;
            let json = null;
            try {
                json = text ? JSON.parse(text) : null;
            } catch {
                json = null;
            }
            resolve({ status: res.statusCode, headers: res.getHeaders(), body: json, text });
            return out;
        };
    });

    app(req, res);
    if (payload) req.push(Buffer.from(payload));
    req.push(null);
    return done;
}

function extractCookieToken(setCookieHeader) {
    const arr = Array.isArray(setCookieHeader)
        ? setCookieHeader
        : setCookieHeader
          ? [String(setCookieHeader)]
          : [];
    for (const entry of arr) {
        const match = new RegExp(`${AUTH_COOKIE_NAME}=([^;]+)`).exec(entry);
        if (match) return match[1];
    }
    return '';
}

test('Session invalidation: logout, password change, admin reset, legacy users & disabled accounts', async (t) => {
    process.env.JWT_SECRET = 'unit-test-secret-do-not-use-in-prod';
    const app = createApp();

    const platRole = {
        _id: new mongoose.Types.ObjectId(),
        name: 'Platform Admin',
        slug: 'platform-admin',
        isSystemRole: true,
        authorityRank: 100,
        orgScope: 'all',
        permissions: ['users.view', 'users.edit', 'users.reset_password'],
        isActive: true,
    };
    const editorRole = {
        _id: new mongoose.Types.ObjectId(),
        name: 'Media Editor',
        slug: 'media-news-gallery-editor',
        isSystemRole: true,
        authorityRank: 40,
        orgScope: 'all',
        permissions: ['news.view'],
        isActive: true,
    };

    const platUser = {
        _id: new mongoose.Types.ObjectId(),
        fullName: 'Platform Admin',
        email: 'plat@example.com',
        isActive: true,
        role: platRole,
        // Intentionally omit tokenVersion to verify legacy compatibility (defaults to 0)
        passwordHash: 'OldPassword123!',
        comparePassword: async function (candidate) {
            return candidate === this.passwordHash;
        },
        save: async function () {
            return this;
        },
        populate: async function () {
            return this;
        },
    };

    const targetUser = {
        _id: new mongoose.Types.ObjectId(),
        fullName: 'Target Editor',
        email: 'editor@example.com',
        isActive: true,
        tokenVersion: 0,
        role: editorRole,
        passwordHash: 'EditorOldPass123!',
        save: async function () {
            return this;
        },
        populate: async function () {
            this.role = editorRole;
            return this;
        },
    };

    const byId = new Map([
        [platUser._id.toString(), platUser],
        [targetUser._id.toString(), targetUser],
    ]);

    t.mock.method(User, 'findById', (id) => {
        const doc = byId.get(id?.toString?.() ?? String(id)) ?? null;
        return {
            populate: () => ({
                lean: async () => (doc ? { ...doc } : null),
                then: (resolve, reject) => Promise.resolve(doc).then(resolve, reject),
            }),
            select: () => ({
                lean: async () => (doc ? { ...doc } : null),
                then: (resolve, reject) => Promise.resolve(doc).then(resolve, reject),
            }),
            lean: async () => (doc ? { ...doc } : null),
            then: (resolve, reject) => Promise.resolve(doc).then(resolve, reject),
        };
    });

    t.mock.method(User, 'updateOne', async (filter, update) => {
        const doc = byId.get(filter?._id?.toString?.() ?? String(filter?._id));
        if (!doc) return { modifiedCount: 0 };
        const inc = update?.$inc?.tokenVersion ?? 0;
        doc.tokenVersion = (Number.isInteger(doc.tokenVersion) ? doc.tokenVersion : 0) + inc;
        return { modifiedCount: 1 };
    });

    t.mock.method(Role, 'findOne', () => ({ lean: async () => platRole }));
    t.mock.method(OrganisationUnit, 'find', () => ({ lean: async () => [] }));
    t.mock.method(AuditLog, 'create', async (doc) => doc);

    const prevReadyState = mongoose.connection.readyState;
    Object.defineProperty(mongoose.connection, 'readyState', { value: 1, configurable: true });
    try {
        // 1. Legacy user without tokenVersion field accepts tv: 0
        const tokenV0 = jwt.sign({ sub: platUser._id.toString(), tv: 0 }, process.env.JWT_SECRET, {
            algorithm: 'HS256',
        });
        const meV0 = await dispatch(app, {
            url: '/api/auth/me',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${tokenV0}` },
        });
        assert.equal(meV0.status, 200);

        // 2. Token missing tv claim rejected with 401
        const missingTvToken = jwt.sign({ sub: platUser._id.toString() }, process.env.JWT_SECRET, {
            algorithm: 'HS256',
        });
        const meMissingTv = await dispatch(app, {
            url: '/api/auth/me',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${missingTvToken}` },
        });
        assert.equal(meMissingTv.status, 401);

        // 3. Logout increments tokenVersion; old cookie rejected with 401
        const logoutRes = await dispatch(app, {
            method: 'POST',
            url: '/api/auth/logout',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${tokenV0}` },
        });
        assert.equal(logoutRes.status, 200);
        assert.equal(platUser.tokenVersion, 1);

        const afterLogout = await dispatch(app, {
            url: '/api/auth/me',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${tokenV0}` },
        });
        assert.equal(afterLogout.status, 401);

        // 4. Replaying stale logged-out cookie to /logout must NOT bump newer tokenVersion
        await dispatch(app, {
            method: 'POST',
            url: '/api/auth/logout',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${tokenV0}` },
        });
        assert.equal(platUser.tokenVersion, 1);

        // 5. Self-service password change bumps tokenVersion, invalidates old cookie, and issues fresh working cookie
        const tokenV1 = jwt.sign({ sub: platUser._id.toString(), tv: 1 }, process.env.JWT_SECRET, {
            algorithm: 'HS256',
        });
        const pwRes = await dispatch(app, {
            method: 'POST',
            url: '/api/auth/change-password',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${tokenV1}` },
            body: { currentPassword: 'OldPassword123!', newPassword: 'BrandNewPassword456!' },
        });
        assert.equal(pwRes.status, 200);
        assert.equal(platUser.tokenVersion, 2);

        const oldAfterPw = await dispatch(app, {
            url: '/api/auth/me',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${tokenV1}` },
        });
        assert.equal(oldAfterPw.status, 401);

        const freshToken = extractCookieToken(pwRes.headers['set-cookie']);
        assert.ok(freshToken, 'change-password must issue a refreshed auth cookie');
        const meAfterPw = await dispatch(app, {
            url: '/api/auth/me',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${freshToken}` },
        });
        assert.equal(meAfterPw.status, 200);

        // 6. Admin password reset increments target user tokenVersion & invalidates target's active session
        const targetTokenV0 = jwt.sign(
            { sub: targetUser._id.toString(), tv: 0 },
            process.env.JWT_SECRET,
            { algorithm: 'HS256' }
        );
        const targetMeBefore = await dispatch(app, {
            url: '/api/auth/me',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${targetTokenV0}` },
        });
        assert.equal(targetMeBefore.status, 200);

        const resetRes = await dispatch(app, {
            method: 'PATCH',
            url: `/api/admin/users/${targetUser._id.toString()}`,
            headers: { cookie: `${AUTH_COOKIE_NAME}=${freshToken}` },
            body: { password: 'AdminResetPassword789!' },
        });
        assert.equal(resetRes.status, 200);
        assert.equal(targetUser.tokenVersion, 1);

        const targetMeAfter = await dispatch(app, {
            url: '/api/auth/me',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${targetTokenV0}` },
        });
        assert.equal(targetMeAfter.status, 401);

        // 7. Disabled accounts remain blocked with 403 even with matching tokenVersion
        targetUser.isActive = false;
        const targetTokenV1 = jwt.sign(
            { sub: targetUser._id.toString(), tv: 1 },
            process.env.JWT_SECRET,
            { algorithm: 'HS256' }
        );
        const disabledRes = await dispatch(app, {
            url: '/api/auth/me',
            headers: { cookie: `${AUTH_COOKIE_NAME}=${targetTokenV1}` },
        });
        assert.equal(disabledRes.status, 403);
    } finally {
        Object.defineProperty(mongoose.connection, 'readyState', {
            value: prevReadyState,
            configurable: true,
        });
    }
});

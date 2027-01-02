import assert from 'node:assert/strict';
import { IncomingMessage, ServerResponse } from 'node:http';
import { Duplex } from 'node:stream';
import test from 'node:test';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { AUTH_COOKIE_NAME } from '../src/config/auth.js';
import { apiNotFoundHandler, errorHandler } from '../src/middleware/errorHandler.js';
import ContactMessage from '../src/models/ContactMessage.js';
import Role from '../src/models/Role.js';
import User from '../src/models/User.js';
import adminRouter from '../src/routes/admin.js';
import authRouter from '../src/routes/auth.js';
import messagesRouter from '../src/routes/messages.js';

function createTestApp() {
    const app = express();
    app.use(
        cors({
            origin(origin, cb) {
                if (!origin || origin === 'http://localhost:8443') return cb(null, true);
                const err = new Error('Origin not allowed by CORS');
                err.statusCode = 403;
                return cb(err);
            },
            credentials: true,
        })
    );
    app.use(express.json());
    app.use(cookieParser());
    app.use('/api/auth', authRouter);
    app.use('/api/admin', adminRouter);
    app.use('/api/messages', messagesRouter);
    app.use('/api', apiNotFoundHandler);
    app.use(errorHandler);
    return app;
}

/**
 * Dispatches a full HTTP request through Express 5's middleware/router pipeline
 * over an in-memory Duplex stream (no TCP port required).
 */
async function dispatchRequest(app, { method = 'GET', url = '/', headers = {}, body } = {}) {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'unit-test-secret-do-not-use-in-prod';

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
        if (chunk) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
        }
        return origWrite(chunk, encoding, cb);
    };

    const done = new Promise((resolve) => {
        res.end = (chunk, encoding, cb) => {
            if (chunk) {
                chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
            }
            const result = origEnd(chunk, encoding, cb);
            const rawText = Buffer.concat(chunks).toString('utf8');
            const bodyStart = rawText.indexOf('\r\n\r\n');
            const bodyText = bodyStart >= 0 ? rawText.slice(bodyStart + 4) : rawText;
            let json = null;
            try {
                json = bodyText ? JSON.parse(bodyText) : null;
            } catch {
                json = null;
            }
            resolve({
                status: res.statusCode,
                headers: res.getHeaders(),
                body: json,
                text: bodyText,
            });
            return result;
        };
    });

    app(req, res);
    if (payload) {
        req.push(Buffer.from(payload));
    }
    req.push(null);

    return done;
}

test('HTTP integration: CORS, 404, unauthenticated rejections, and logout cookie', async () => {
    const app = createTestApp();

    const notFound = await dispatchRequest(app, { url: '/api/unknown-route' });
    assert.equal(notFound.status, 404);
    assert.equal(notFound.body.status, 'error');

    const corsBad = await dispatchRequest(app, {
        method: 'POST',
        url: '/api/auth/logout',
        headers: { Origin: 'https://untrusted.example' },
    });
    assert.equal(corsBad.status, 403);

    const unauthAdmin = await dispatchRequest(app, { url: '/api/admin/users' });
    assert.equal(unauthAdmin.status, 401);

    const unauthChangePw = await dispatchRequest(app, {
        method: 'POST',
        url: '/api/auth/change-password',
        body: { currentPassword: 'a', newPassword: 'LongEnoughPassword123' },
    });
    assert.equal(unauthChangePw.status, 401);

    const logoutRes = await dispatchRequest(app, {
        method: 'POST',
        url: '/api/auth/logout',
        headers: { Origin: 'http://localhost:8443' },
    });
    assert.equal(logoutRes.status, 200);
    assert.equal(logoutRes.headers['access-control-allow-origin'], 'http://localhost:8443');
    assert.equal(logoutRes.headers['access-control-allow-credentials'], 'true');
    const setCookieHeader = Array.isArray(logoutRes.headers['set-cookie'])
        ? logoutRes.headers['set-cookie'].join(';')
        : String(logoutRes.headers['set-cookie'] || '');
    assert.match(setCookieHeader, /sdwa_auth=;/);
});

test('HTTP integration: adminRouter enforces users.*/roles.* permissions and Platform Admin protection', async (t) => {
    const app = createTestApp();
    const platRoleId = new mongoose.Types.ObjectId();
    const assocRoleId = new mongoose.Types.ObjectId();
    const platUserId = new mongoose.Types.ObjectId();
    const assocUserId = new mongoose.Types.ObjectId();

    const assocUserRecord = {
        _id: assocUserId,
        fullName: 'Assoc Admin',
        email: 'assoc@sdwa.org',
        isActive: true,
        role: {
            _id: assocRoleId,
            name: 'Association Admin',
            slug: 'association-admin',
            isSystemRole: true,
            permissions: ['users.view', 'users.edit', 'users.hide', 'roles.view', 'roles.create'],
        },
    };

    const platUserDoc = {
        _id: platUserId,
        fullName: 'Platform Admin',
        email: 'admin@sdwa.org',
        isActive: true,
        role: {
            _id: platRoleId,
            name: 'Platform Admin',
            slug: 'platform-admin',
            isSystemRole: true,
        },
    };

    t.mock.method(User, 'findById', (id) => {
        if (id === assocUserId.toString()) {
            return {
                populate() {
                    return {
                        lean: async () => assocUserRecord,
                    };
                },
            };
        }
        return {
            populate: async () => platUserDoc,
        };
    });

    t.mock.method(Role, 'findOne', () => ({
        lean: async () => ({
            _id: platRoleId,
            name: 'Platform Admin',
            slug: 'platform-admin',
        }),
    }));

    t.mock.method(User, 'find', () => ({
        select() {
            return {
                populate() {
                    return {
                        sort() {
                            return { lean: async () => [assocUserRecord] };
                        },
                    };
                },
            };
        },
    }));

    process.env.JWT_SECRET = process.env.JWT_SECRET || 'unit-test-secret-do-not-use-in-prod';
    const assocToken = jwt.sign({ sub: assocUserId.toString(), tv: 0 }, process.env.JWT_SECRET, {
        algorithm: 'HS256',
        expiresIn: '5m',
    });
    const cookie = `${AUTH_COOKIE_NAME}=${assocToken}`;

    const listRes = await dispatchRequest(app, {
        url: '/api/admin/users',
        headers: { Cookie: cookie },
    });
    assert.equal(listRes.status, 200);

    const delRes = await dispatchRequest(app, {
        method: 'DELETE',
        url: `/api/admin/users/${platUserId.toString()}`,
        headers: { Cookie: cookie },
    });
    assert.equal(delRes.status, 403);

    const hidePlatRes = await dispatchRequest(app, {
        method: 'PATCH',
        url: `/api/admin/users/${platUserId.toString()}`,
        headers: { Cookie: cookie },
        body: { isActive: false },
    });
    assert.equal(hidePlatRes.status, 403);

    const escalRoleRes = await dispatchRequest(app, {
        method: 'POST',
        url: '/api/admin/roles',
        headers: { Cookie: cookie },
        body: { name: 'Escalated', permissions: ['news.create'] },
    });
    assert.equal(escalRoleRes.status, 403);
});

test('HTTP integration: POST /api/messages saves without status field and GET/DELETE enforce permissions', async (t) => {
    const app = createTestApp();
    const userId = new mongoose.Types.ObjectId();
    const roleId = new mongoose.Types.ObjectId();
    const msgId = new mongoose.Types.ObjectId();

    t.mock.method(User, 'findById', () => ({
        populate() {
            return {
                lean: async () => ({
                    _id: userId,
                    fullName: 'Desk Coordinator',
                    email: 'desk@sdwa.org',
                    isActive: true,
                    role: {
                        _id: roleId,
                        name: 'Secretariat & Visitor Enquiry Desk',
                        slug: 'secretariat-enquiry-desk',
                        isSystemRole: true,
                        permissions: ['messages.view'],
                    },
                }),
            };
        },
    }));

    t.mock.method(ContactMessage, 'create', async (payload) => ({
        _id: msgId,
        ...payload,
        createdAt: new Date('2026-12-14T10:00:00.000Z'),
        updatedAt: new Date('2026-12-14T10:00:00.000Z'),
    }));

    t.mock.method(ContactMessage, 'find', () => ({
        sort() {
            return {
                lean: async () => [
                    {
                        _id: msgId,
                        name: 'Athlete Parent',
                        phone: '+91-90000-00000',
                        email: 'parent@example.com',
                        block: 'Rourkela',
                        topic: 'Training & Dojo Admission',
                        message: 'Enquiring about Sub-Junior batch timings.',
                        createdAt: new Date('2026-12-14T10:00:00.000Z'),
                        updatedAt: new Date('2026-12-14T10:00:00.000Z'),
                    },
                ],
            };
        },
    }));

    const postRes = await dispatchRequest(app, {
        method: 'POST',
        url: '/api/messages',
        body: {
            name: 'Athlete Parent',
            phone: '+91-90000-00000',
            email: 'parent@example.com',
            block: 'Rourkela',
            topic: 'Training & Dojo Admission',
            message: 'Enquiring about Sub-Junior batch timings.',
        },
    });
    assert.equal(postRes.status, 201);
    assert.equal(postRes.body.status, 'ok');
    assert.equal('status' in postRes.body.message, false);

    process.env.JWT_SECRET = process.env.JWT_SECRET || 'unit-test-secret-do-not-use-in-prod';
    const deskToken = jwt.sign({ sub: userId.toString(), tv: 0 }, process.env.JWT_SECRET, {
        algorithm: 'HS256',
        expiresIn: '5m',
    });
    const cookie = `${AUTH_COOKIE_NAME}=${deskToken}`;

    const getRes = await dispatchRequest(app, {
        url: '/api/messages',
        headers: { Cookie: cookie },
    });
    assert.equal(getRes.status, 200);
    assert.equal(getRes.body.messages.length, 1);

    const delRes = await dispatchRequest(app, {
        method: 'DELETE',
        url: `/api/messages/${msgId.toString()}`,
        headers: { Cookie: cookie },
    });
    assert.equal(delRes.status, 403);
});

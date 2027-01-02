import assert from 'node:assert/strict';
import { IncomingMessage, ServerResponse } from 'node:http';
import { Duplex } from 'node:stream';
import test from 'node:test';
import cookieParser from 'cookie-parser';
import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { AUTH_COOKIE_NAME } from '../src/config/auth.js';
import { isKnownPermission } from '../src/config/permissionRegistry.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import AuditLog from '../src/models/AuditLog.js';
import CmsEntry from '../src/models/CmsEntry.js';
import User from '../src/models/User.js';
import cmsRouter from '../src/routes/cms.js';

function createApp() {
    const app = express();
    app.use(express.json());
    app.use(cookieParser());
    app.use('/api/cms', cmsRouter);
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

test('Permission registry uses real schema field names (members.field.role.edit, no coachContact)', () => {
    assert.equal(isKnownPermission('members.field.role.edit'), true);
    assert.equal(isKnownPermission('members.field.roleTitle.edit'), false);
    assert.equal(isKnownPermission('dojos.field.coachContact.view'), false);
    assert.equal(isKnownPermission('dojos.field.coachContact.edit'), false);
});

test('CMS PATCH/PUT merge preserves omitted/restricted fields, protects role & verified, and guards hidden POST', async (t) => {
    process.env.JWT_SECRET = 'unit-test-secret-do-not-use-in-prod';
    const app = createApp();

    const editorRole = {
        _id: new mongoose.Types.ObjectId(),
        name: 'Association Admin',
        slug: 'association-admin',
        isSystemRole: true,
        authorityRank: 80,
        orgScope: 'all',
        permissions: ['members.view', 'members.create', 'members.edit', 'hero.view', 'hero.edit'],
        isActive: true,
    };
    const editorUser = {
        _id: new mongoose.Types.ObjectId(),
        fullName: 'Editor',
        email: 'editor@example.com',
        isActive: true,
        tokenVersion: 0,
        role: editorRole,
    };

    const memberEntry = {
        resourceKey: 'members',
        kind: 'many',
        itemId: 'president-1',
        order: 0,
        isHidden: false,
        data: {
            id: 'president-1',
            category: 'Executive',
            name: 'District President',
            role: 'President',
            verified: true,
            note: 'Original note',
        },
        markModified() {},
        save: async function () {
            return this;
        },
    };

    const heroEntry = {
        resourceKey: 'hero',
        kind: 'one',
        itemId: 'singleton',
        order: 0,
        isHidden: false,
        data: {
            kicker: 'Original Kicker',
            titleLine1: 'Unleash the',
            titleAccent: 'Wushu spirit.',
        },
    };

    t.mock.method(User, 'findById', () => ({
        populate: () => ({
            lean: async () => editorUser,
        }),
    }));
    t.mock.method(CmsEntry, 'findOne', (query) => {
        if (query.resourceKey === 'members') {
            return Promise.resolve(memberEntry);
        }
        if (query.resourceKey === 'hero') {
            return { lean: async () => heroEntry };
        }
        return { lean: async () => null };
    });
    t.mock.method(CmsEntry, 'findOneAndUpdate', (_q, update) => ({
        lean: async () => {
            heroEntry.data = update.$set.data;
            heroEntry.updatedAt = new Date();
            return { ...heroEntry };
        },
    }));
    t.mock.method(CmsEntry, 'exists', async () => null);
    t.mock.method(CmsEntry, 'countDocuments', async () => 1);
    t.mock.method(AuditLog, 'create', async (doc) => doc);

    const token = jwt.sign({ sub: editorUser._id.toString(), tv: 0 }, process.env.JWT_SECRET, {
        algorithm: 'HS256',
    });
    const cookie = `${AUTH_COOKIE_NAME}=${token}`;

    // 1. Changing actual `role` designation without members.field.role.edit -> 403
    const badRoleRes = await dispatch(app, {
        method: 'PATCH',
        url: '/api/cms/members/president-1',
        headers: { cookie },
        body: { data: { role: 'Secretary' } },
    });
    assert.equal(badRoleRes.status, 403);
    assert.match(badRoleRes.body.message, /members\.field\.role\.edit/);

    // 2. Flipping `verified` without approval permission -> 403
    const badVerifyRes = await dispatch(app, {
        method: 'PATCH',
        url: '/api/cms/members/president-1',
        headers: { cookie },
        body: { data: { verified: false } },
    });
    assert.equal(badVerifyRes.status, 403);
    assert.match(badVerifyRes.body.message, /members\.field\.verification\.approve/);

    // 3. Updating permitted field while omitting `verified` & passing `[Restricted]` preserves stored values
    const okPatchRes = await dispatch(app, {
        method: 'PATCH',
        url: '/api/cms/members/president-1',
        headers: { cookie },
        body: { data: { note: 'Updated note', role: '[Restricted]' } },
    });
    assert.equal(okPatchRes.status, 200);
    assert.equal(memberEntry.data.note, 'Updated note');
    assert.equal(memberEntry.data.verified, true);
    assert.equal(memberEntry.data.role, 'President');

    // 4. PUT singleton merges over existing fields instead of wiping omitted keys
    const putHeroRes = await dispatch(app, {
        method: 'PUT',
        url: '/api/cms/hero',
        headers: { cookie },
        body: { data: { titleAccent: 'District spirit.' } },
    });
    assert.equal(putHeroRes.status, 200);
    assert.equal(putHeroRes.body.data.kicker, 'Original Kicker');
    assert.equal(putHeroRes.body.data.titleAccent, 'District spirit.');

    // 5. Creating hidden item without members.hide -> 403
    const hiddenPostRes = await dispatch(app, {
        method: 'POST',
        url: '/api/cms/members',
        headers: { cookie },
        body: { isHidden: true, data: { name: 'Draft Member', role: 'Coach', verified: false } },
    });
    assert.equal(hiddenPostRes.status, 403);

    // 6. Creating pre-verified member without members.field.verification.approve -> 403
    const verifiedPostRes = await dispatch(app, {
        method: 'POST',
        url: '/api/cms/members',
        headers: { cookie },
        body: { data: { name: 'New Member', role: 'Coach', verified: true } },
    });
    assert.equal(verifiedPostRes.status, 403);
});

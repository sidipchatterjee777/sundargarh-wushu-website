import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import cookieParser from 'cookie-parser';
import express from 'express';
import { AUTH_COOKIE_NAME } from '../src/config/auth.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import AuditLog from '../src/models/AuditLog.js';
import CmsEntry from '../src/models/CmsEntry.js';
import ContactMessage from '../src/models/ContactMessage.js';
import OrganisationUnit from '../src/models/OrganisationUnit.js';
import Role from '../src/models/Role.js';
import User from '../src/models/User.js';
import adminRouter from '../src/routes/admin.js';
import auditRouter from '../src/routes/audit.js';
import authRouter from '../src/routes/auth.js';
import cmsRouter from '../src/routes/cms.js';
import messagesRouter from '../src/routes/messages.js';
import orgUnitsRouter from '../src/routes/orgUnits.js';
import { seedDefaultRoles } from '../scripts/seedRoles.js';
import { connectTestDb } from './helpers/db.js';

function buildApp() {
    const app = express();
    app.use(express.json());
    app.use(cookieParser());
    app.use('/api/auth', authRouter);
    app.use('/api/admin/org-units', orgUnitsRouter);
    app.use('/api/admin/audit-logs', auditRouter);
    app.use('/api/admin', adminRouter);
    app.use('/api/cms', cmsRouter);
    app.use('/api/messages', messagesRouter);
    app.use(errorHandler);
    return app;
}

function getCookie(res) {
    const raw = res.headers.get('set-cookie') || '';
    const match = new RegExp(`${AUTH_COOKIE_NAME}=([^;]+)`).exec(raw);
    return match ? `${AUTH_COOKIE_NAME}=${match[1]}` : '';
}

test('Real MongoDB integration: auth tokenVersion, delegation, CMS field merge, enquiry PII & non-PII audit', async (t) => {
    process.env.JWT_SECRET = 'mongo-integration-test-secret-only';

    let dbHandle;
    try {
        dbHandle = await connectTestDb();
    } catch (err) {
        if (process.env.CI || process.env.TEST_MONGODB_URI) {
            throw err;
        }
        t.skip(`Local MongoDB daemon unavailable in this sandbox: ${err.message}`);
        return;
    }

    const app = buildApp();
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    const base = `http://127.0.0.1:${port}`;

    try {
        await dbHandle.clearAll();
        await seedDefaultRoles();

        const hq = await OrganisationUnit.create({
            name: 'Sundargarh HQ',
            code: 'SDWA-HQ',
            type: 'district',
            parent: null,
            isActive: true,
        });
        const zoneA = await OrganisationUnit.create({
            name: 'Rourkela Zone',
            code: 'SDWA-RKL',
            type: 'block',
            parent: hq._id,
            isActive: true,
        });

        const [platRole, assocRole, mediaRole, deskRole] = await Promise.all([
            Role.findOne({ slug: 'platform-admin' }),
            Role.findOne({ slug: 'association-admin' }),
            Role.findOne({ slug: 'media-news-gallery-editor' }),
            Role.findOne({ slug: 'secretariat-enquiry-desk' }),
        ]);

        await User.create({
            fullName: 'Test Platform Admin',
            email: 'plat-int@example.com',
            passwordHash: 'PlatformPass123!',
            role: platRole._id,
            orgUnit: hq._id,
            isActive: true,
        });
        await User.create({
            fullName: 'Test Assoc Admin',
            email: 'assoc-int@example.com',
            passwordHash: 'AssocPass1234!',
            role: assocRole._id,
            orgUnit: hq._id,
            isActive: true,
        });
        await User.create({
            fullName: 'Test Desk',
            email: 'desk-int@example.com',
            passwordHash: 'DeskPass12345!',
            role: deskRole._id,
            orgUnit: zoneA._id,
            isActive: true,
        });

        // 1. Real login + tokenVersion invalidation on logout
        const loginRes = await fetch(`${base}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'assoc-int@example.com', password: 'AssocPass1234!' }),
        });
        assert.equal(loginRes.status, 200);
        const assocCookie = getCookie(loginRes);
        assert.ok(assocCookie);

        const meOk = await fetch(`${base}/api/auth/me`, { headers: { Cookie: assocCookie } });
        assert.equal(meOk.status, 200);

        const logoutRes = await fetch(`${base}/api/auth/logout`, {
            method: 'POST',
            headers: { Cookie: assocCookie },
        });
        assert.equal(logoutRes.status, 200);

        const meAfterLogout = await fetch(`${base}/api/auth/me`, {
            headers: { Cookie: assocCookie },
        });
        assert.equal(meAfterLogout.status, 401);

        // 2. Re-login as Assoc Admin -> creates subordinate Media Editor (B3 + B2)
        const assocLogin2 = await fetch(`${base}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'assoc-int@example.com', password: 'AssocPass1234!' }),
        });
        assert.equal(assocLogin2.status, 200);
        const assocCookie2 = getCookie(assocLogin2);

        const createMediaRes = await fetch(`${base}/api/admin/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Cookie: assocCookie2 },
            body: JSON.stringify({
                fullName: 'Media Int User',
                email: 'media-int@example.com',
                password: 'MediaPassword123!',
                roleId: mediaRole._id.toString(),
            }),
        });
        assert.equal(createMediaRes.status, 201);

        // 3. Assoc Admin CANNOT create Platform Admin
        const createPlatDenied = await fetch(`${base}/api/admin/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Cookie: assocCookie2 },
            body: JSON.stringify({
                fullName: 'Fake Plat',
                email: 'fakeplat-int@example.com',
                password: 'FakePassword123!',
                roleId: platRole._id.toString(),
            }),
        });
        assert.equal(createPlatDenied.status, 403);

        // 4. Real CMS field protection & merge persistence (B4)
        await CmsEntry.create({
            resourceKey: 'members',
            kind: 'many',
            itemId: 'pres-int',
            order: 0,
            isHidden: false,
            data: {
                id: 'pres-int',
                category: 'Executive',
                name: 'District President',
                role: 'President',
                verified: true,
                note: 'Initial',
            },
        });

        const badRolePatch = await fetch(`${base}/api/cms/members/pres-int`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', Cookie: assocCookie2 },
            body: JSON.stringify({ data: { role: 'Treasurer' } }),
        });
        assert.equal(badRolePatch.status, 403);

        const okNotePatch = await fetch(`${base}/api/cms/members/pres-int`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', Cookie: assocCookie2 },
            body: JSON.stringify({ data: { note: 'Verified note update' } }),
        });
        assert.equal(okNotePatch.status, 200);
        const persisted = await CmsEntry.findOne({ resourceKey: 'members', itemId: 'pres-int' }).lean();
        assert.equal(persisted.data.note, 'Verified note update');
        assert.equal(persisted.data.role, 'President');
        assert.equal(persisted.data.verified, true);

        // 5. Public enquiry submit -> desk delete -> non-PII audit log
        const enqRes = await fetch(`${base}/api/messages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Parent Private Name',
                phone: '+91-90000-00000',
                email: 'parent@example.com',
                block: 'Rourkela',
                topic: 'Training & Dojo Admission',
                message: 'Sensitive enquiry body text.',
            }),
        });
        assert.equal(enqRes.status, 201);
        const createdEnq = await enqRes.json();

        const deskLogin = await fetch(`${base}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'desk-int@example.com', password: 'DeskPass12345!' }),
        });
        const deskCookie = getCookie(deskLogin);

        const listEnq = await fetch(`${base}/api/messages`, { headers: { Cookie: deskCookie } });
        assert.equal(listEnq.status, 200);
        const listJson = await listEnq.json();
        assert.equal(listJson.messages[0].phone, '');
        assert.equal(listJson.messages[0].email, '');

        const delEnq = await fetch(`${base}/api/messages/${createdEnq.message.id}`, {
            method: 'DELETE',
            headers: { Cookie: deskCookie },
        });
        assert.equal(delEnq.status, 200);
        assert.equal(await ContactMessage.countDocuments(), 0);

        const auditRow = await AuditLog.findOne({ action: 'message.deleted' }).lean();
        assert.ok(auditRow);
        const serialized = JSON.stringify(auditRow);
        assert.equal(serialized.includes('Parent Private Name'), false);
        assert.equal(serialized.includes('Sensitive enquiry body text'), false);
        assert.equal(serialized.includes('+91-90000-00000'), false);
    } finally {
        await new Promise((resolve) => server.close(resolve));
        await dbHandle.disconnectAndDrop();
    }
});

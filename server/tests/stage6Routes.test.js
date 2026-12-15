import assert from 'node:assert/strict';
import test from 'node:test';
import ContactMessage from '../src/models/ContactMessage.js';
import CmsEntry from '../src/models/CmsEntry.js';
import adminRouter from '../src/routes/admin.js';
import authRouter from '../src/routes/auth.js';
import { getResourceKind, MANY_CMS_RESOURCES, ONE_CMS_RESOURCES } from '../src/routes/cms.js';
import messagesRouter from '../src/routes/messages.js';

test('CMS resource registry classifies all 32 homework CMS keys without navbar/look/calendar', () => {
    assert.equal(ONE_CMS_RESOURCES.size, 13);
    assert.equal(MANY_CMS_RESOURCES.size, 19);
    assert.equal(getResourceKind('hero'), 'one');
    assert.equal(getResourceKind('news'), 'many');
    assert.equal(getResourceKind('navbar'), null);
    assert.equal(getResourceKind('look'), null);
    assert.equal(getResourceKind('calendar'), null);
});

test('ContactMessage schema validates required fields and email format', async () => {
    const validMsg = new ContactMessage({
        name: 'Riya Thakur',
        phone: '+91-90000-00000',
        email: 'RIYA@EXAMPLE.COM ',
        block: 'Rourkela',
        topic: 'Training & Dojo Admission',
        message: 'Looking for Taolu training schedule.',
    });
    await validMsg.validate();
    assert.equal(validMsg.email, 'riya@example.com');
    assert.equal(validMsg.status, undefined);

    const badEmailMsg = new ContactMessage({
        name: 'Test',
        email: 'not-valid',
        block: 'Rourkela',
        topic: 'Media',
        message: 'Hello',
    });
    await assert.rejects(() => badEmailMsg.validate());
});

test('CmsEntry schema validates kind and required fields', async () => {
    const entry = new CmsEntry({
        resourceKey: 'news',
        kind: 'many',
        itemId: 'sample-1',
        order: 0,
        isHidden: false,
        data: { title: 'Test Notice' },
    });
    await entry.validate();
    assert.equal(entry.isHidden, false);

    const badEntry = new CmsEntry({
        resourceKey: 'news',
        kind: 'invalid',
        itemId: 'sample-2',
        data: {},
    });
    await assert.rejects(() => badEntry.validate());
});

test('messagesRouter exposes POST, GET, DELETE only (no PATCH status edits)', () => {
    const methods = messagesRouter.stack
        .filter((layer) => layer.route)
        .flatMap((layer) => Object.keys(layer.route.methods));
    assert.equal(methods.includes('post'), true);
    assert.equal(methods.includes('get'), true);
    assert.equal(methods.includes('delete'), true);
    assert.equal(methods.includes('patch'), false);
});

test('authRouter includes /change-password and no public /register route', () => {
    const paths = authRouter.stack.filter((layer) => layer.route).map((layer) => layer.route.path);
    assert.equal(paths.includes('/login'), true);
    assert.equal(paths.includes('/logout'), true);
    assert.equal(paths.includes('/me'), true);
    assert.equal(paths.includes('/change-password'), true);
    assert.equal(paths.includes('/register'), false);
});

test('adminRouter enforces permission-based middleware (no roleMiddleware)', () => {
    const middlewareNames = adminRouter.stack.map((layer) => layer.name);
    assert.equal(middlewareNames.includes('roleMiddleware'), false);
});

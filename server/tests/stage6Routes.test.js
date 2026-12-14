import assert from 'node:assert/strict';
import test from 'node:test';
import ContactMessage from '../src/models/ContactMessage.js';
import CmsEntry from '../src/models/CmsEntry.js';
import { getResourceKind, MANY_CMS_RESOURCES, ONE_CMS_RESOURCES } from '../src/routes/cms.js';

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
        phone: '+91-9937105403',
        email: 'RIYA@EXAMPLE.COM ',
        block: 'Rourkela',
        topic: 'Training & Dojo Admission',
        message: 'Looking for Taolu training schedule.',
    });
    await validMsg.validate();
    assert.equal(validMsg.email, 'riya@example.com');
    assert.equal(validMsg.status, 'new');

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

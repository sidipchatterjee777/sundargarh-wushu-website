import assert from 'node:assert/strict';
import test from 'node:test';
import mongoose from 'mongoose';
import { DEFAULT_ROLES } from '../scripts/seedRoles.js';
import { requirePermission } from '../src/middleware/requirePermission.js';

function createMockRes() {
    return {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(payload) {
            this.body = payload;
            return this;
        },
    };
}

test('requirePermission throws on empty or non-string permission arguments', () => {
    assert.throws(() => requirePermission(''), TypeError);
    assert.throws(() => requirePermission('   '), TypeError);
    assert.throws(() => requirePermission(null), TypeError);
    assert.throws(() => requirePermission(123), TypeError);
});

test('requirePermission returns 401 when req.user is missing', () => {
    const middleware = requirePermission('news.create');
    const req = {};
    const res = createMockRes();
    let nextCalled = false;

    middleware(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 401);
    assert.deepEqual(res.body, {
        status: 'error',
        message: 'Authentication required',
    });
});

test('requirePermission returns 403 when req.user is inactive', () => {
    const middleware = requirePermission('news.create');
    const req = {
        user: {
            id: '507f1f77bcf86cd799439011',
            isActive: false,
            role: { id: '507f1f77bcf86cd799439012', slug: 'media-news-gallery-editor' },
            permissions: ['news.create'],
        },
    };
    const res = createMockRes();
    let nextCalled = false;

    middleware(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 403);
    assert.equal(res.body.status, 'error');
});

test('requirePermission returns 403 safely when role is missing or unpopulated', () => {
    const middleware = requirePermission('dojos.edit');

    const unpopulatedId = new mongoose.Types.ObjectId();
    const cases = [
        { id: '1', role: null, permissions: ['dojos.edit'] },
        { id: '1', role: undefined, permissions: ['dojos.edit'] },
        { id: '1', role: unpopulatedId.toString(), permissions: ['dojos.edit'] },
        { id: '1', role: unpopulatedId, permissions: ['dojos.edit'] },
        { id: '1', role: { slug: 'association-admin' }, permissions: null },
    ];

    for (const user of cases) {
        const res = createMockRes();
        let nextCalled = false;
        middleware({ user }, res, () => {
            nextCalled = true;
        });
        assert.equal(nextCalled, false);
        assert.equal(res.statusCode, 403);
        assert.equal(res.body.status, 'error');
    }
});

test('requirePermission calls next() when exact permission exists in req.user.permissions', () => {
    const middleware = requirePermission('news.create');
    const req = {
        user: {
            id: '507f1f77bcf86cd799439011',
            fullName: 'Media Editor',
            email: 'media@sdwa.org',
            isActive: true,
            role: {
                id: '507f1f77bcf86cd799439012',
                name: 'Media, News & Gallery Editor',
                slug: 'media-news-gallery-editor',
                isSystemRole: true,
            },
            permissions: ['news.view', 'news.create', 'news.edit'],
        },
    };
    const res = createMockRes();
    let nextCalled = false;

    middleware(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(res.body, null);
});

test('requirePermission also supports permissions stored on populated req.user.role.permissions', () => {
    const middleware = requirePermission('dojos.edit');
    const req = {
        user: {
            id: '507f1f77bcf86cd799439011',
            isActive: true,
            role: {
                slug: 'technical-trials-coordinator',
                permissions: ['dojos.view', 'dojos.edit'],
            },
        },
    };
    const res = createMockRes();
    let nextCalled = false;

    middleware(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, true);
});

test('requirePermission enforces exact string match and ignores client-supplied roles or permissions', () => {
    const middleware = requirePermission('look.edit');
    const req = {
        user: {
            id: '507f1f77bcf86cd799439011',
            isActive: true,
            role: {
                id: '507f1f77bcf86cd799439012',
                name: 'Association Admin',
                slug: 'association-admin',
                isSystemRole: true,
            },
            permissions: ['navbar.view', 'news.create', 'look.*'],
        },
        body: {
            role: 'platform-admin',
            permissions: ['look.edit', 'navbar.edit'],
            userId: 'forged-id',
        },
        query: { permission: 'look.edit' },
        headers: { 'x-user-permissions': 'look.edit' },
    };
    const res = createMockRes();
    let nextCalled = false;

    middleware(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 403);
    assert.deepEqual(res.body, {
        status: 'error',
        message: 'Forbidden: insufficient permissions',
    });
});

test('DEFAULT_ROLES match SDWA RBAC homework restrictions', () => {
    const bySlug = new Map(DEFAULT_ROLES.map((r) => [r.slug, r]));

    const platform = bySlug.get('platform-admin');
    const assoc = bySlug.get('association-admin');
    const tech = bySlug.get('technical-trials-coordinator');
    const media = bySlug.get('media-news-gallery-editor');
    const desk = bySlug.get('secretariat-enquiry-desk');

    assert.ok(platform && assoc && tech && media && desk);

    // Platform-only restrictions
    for (const role of [assoc, tech, media, desk]) {
        assert.equal(role.permissions.includes('look.edit'), false);
        assert.equal(role.permissions.includes('look.view'), false);
        assert.equal(role.permissions.includes('navbar.edit'), false);
    }
    assert.equal(platform.permissions.includes('look.edit'), true);
    assert.equal(platform.permissions.includes('navbar.edit'), true);
    assert.equal(assoc.permissions.includes('navbar.view'), true);

    // Specialist roles must not receive Platform Admin or user/role management privileges
    for (const role of [tech, media, desk]) {
        assert.equal(role.permissions.includes('users.view'), false);
        assert.equal(role.permissions.includes('roles.view'), false);
    }
    assert.equal(platform.permissions.includes('users.view'), true);
    assert.equal(platform.permissions.includes('roles.view'), true);
    assert.equal(assoc.permissions.includes('users.view'), true);
    assert.equal(assoc.permissions.includes('roles.view'), true);
    assert.equal(assoc.permissions.includes('roles.assign'), true);
    assert.equal(assoc.permissions.includes('users.field.role.assign'), true);
    assert.equal(assoc.permissions.includes('users.reset_password'), true);
    assert.equal(assoc.permissions.includes('users.field.email.view'), true);
    assert.equal(assoc.permissions.includes('users.field.email.edit'), true);

    // Calendar read-only and visitor messages view/delete only across all roles
    for (const role of DEFAULT_ROLES) {
        assert.equal(role.permissions.includes('calendar.create'), false);
        assert.equal(role.permissions.includes('calendar.edit'), false);
        assert.equal(role.permissions.includes('calendar.hide'), false);
        assert.equal(role.permissions.includes('calendar.delete'), false);
        assert.equal(role.permissions.includes('messages.create'), false);
        assert.equal(role.permissions.includes('messages.edit'), false);
        assert.equal(role.permissions.includes('messages.hide'), false);
    }

    // Specialist role exact lists
    assert.deepEqual(tech.permissions, [
        'events.view',
        'events.create',
        'events.edit',
        'events.hide',
        'eventcategories.view',
        'calendar.view',
        'subevents.view',
        'subevents.create',
        'subevents.edit',
        'subevents.hide',
        'subevents.delete',
        'dojos.view',
        'dojos.edit',
        'dojos.hide',
        'localities.view',
        'achievements.view',
        'achievements.create',
        'achievements.edit',
        'achievements.hide',
        'faqs.view',
        'faqs.edit',
    ]);

    assert.deepEqual(media.permissions, [
        'news.view',
        'news.create',
        'news.edit',
        'news.hide',
        'newscategories.view',
        'ticker.view',
        'ticker.edit',
        'photos.view',
        'photos.create',
        'photos.edit',
        'photos.hide',
        'photos.delete',
        'videos.view',
        'videos.create',
        'videos.edit',
        'videos.hide',
        'videos.delete',
        'gallerycategories.view',
        'testimonials.view',
        'testimonials.create',
        'testimonials.edit',
        'testimonials.hide',
        'spotlight.view',
        'spotlight.edit',
        'homedisplay.view',
        'homedisplay.edit',
    ]);

    assert.deepEqual(desk.permissions, [
        'messages.view',
        'messages.delete',
        'contact.view',
        'contact.edit',
        'topics.view',
        'topics.create',
        'topics.edit',
        'topics.hide',
        'map.view',
        'map.edit',
        'dojos.view',
        'events.view',
        'calendar.view',
        'members.view',
        'faqs.view',
    ]);
});

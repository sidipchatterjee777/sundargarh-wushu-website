import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_ROLES, seedDefaultRoles } from '../scripts/seedRoles.js';
import Role from '../src/models/Role.js';
import { SYSTEM_ROLE_ORG_SCOPES, SYSTEM_ROLE_RANKS } from '../src/utils/rbacHierarchy.js';

function makeRoleDoc(roleDef, overrides = {}) {
    return {
        _id: `id-${roleDef.slug}`,
        name: roleDef.name,
        slug: roleDef.slug,
        description: roleDef.description,
        permissions: [...roleDef.permissions],
        isSystemRole: true,
        authorityRank: SYSTEM_ROLE_RANKS[roleDef.slug],
        orgScope: SYSTEM_ROLE_ORG_SCOPES[roleDef.slug],
        ...overrides,
    };
}

async function withMockedRoleModel(docsBySlug, fn) {
    const origFindOne = Role.findOne;
    const origUpdateOne = Role.updateOne;
    const origCreate = Role.create;
    const updates = [];
    const creates = [];

    Role.findOne = (query) => ({
        lean: async () => (query.slug ? docsBySlug[query.slug] ?? null : null),
    });
    Role.updateOne = async (filter, update) => {
        updates.push({ filter, update });
        return { acknowledged: true, modifiedCount: 1 };
    };
    Role.create = async (doc) => {
        creates.push(doc);
        return { ...doc, _id: `created-${doc.slug}` };
    };

    try {
        return await fn({ updates, creates });
    } finally {
        Role.findOne = origFindOne;
        Role.updateOne = origUpdateOne;
        Role.create = origCreate;
    }
}

test('DEF-003: syncs authorityRank when permissions match and rank differs', async () => {
    const docs = Object.fromEntries(DEFAULT_ROLES.map((r) => [r.slug, makeRoleDoc(r)]));
    docs['platform-admin'].authorityRank = null;

    await withMockedRoleModel(docs, async ({ updates }) => {
        const summary = await seedDefaultRoles({ syncSystem: true });
        assert.equal(summary.errors.length, 0);
        assert.equal(summary.conflicts.length, 0);
        assert.equal(summary.existing.length, 4);
        assert.equal(summary.updated.length, 1);
        assert.equal(summary.updated[0].slug, 'platform-admin');
        assert.deepEqual(summary.updated[0].addedPermissions, []);
        assert.deepEqual(summary.updated[0].updatedMetadata, ['authorityRank']);
        assert.equal(updates.length, 1);
        assert.deepEqual(updates[0].update, { $set: { authorityRank: 100 } });
    });

    await withMockedRoleModel(docs, async ({ updates }) => {
        const summary = await seedDefaultRoles({ syncSystem: false });
        assert.equal(updates.length, 0);
        assert.equal(summary.conflicts.length, 1);
        assert.equal(summary.conflicts[0].slug, 'platform-admin');
        assert.match(summary.conflicts[0].reason, /metadata/i);
        assert.deepEqual(summary.conflicts[0].metadataDiff, ['authorityRank: null -> 100']);
    });
});

test('DEF-003: syncs orgScope when permissions match and orgScope differs', async () => {
    const docs = Object.fromEntries(DEFAULT_ROLES.map((r) => [r.slug, makeRoleDoc(r)]));
    docs['association-admin'].orgScope = null;

    await withMockedRoleModel(docs, async ({ updates }) => {
        const summary = await seedDefaultRoles({ syncSystem: true });
        assert.equal(summary.errors.length, 0);
        assert.equal(summary.existing.length, 4);
        assert.equal(summary.updated.length, 1);
        assert.equal(summary.updated[0].slug, 'association-admin');
        assert.deepEqual(summary.updated[0].addedPermissions, []);
        assert.deepEqual(summary.updated[0].updatedMetadata, ['orgScope']);
        assert.equal(updates.length, 1);
        assert.deepEqual(updates[0].update, { $set: { orgScope: 'all' } });
    });
});

test('DEF-003: skips updates when both permissions and metadata already match', async () => {
    const docs = Object.fromEntries(DEFAULT_ROLES.map((r) => [r.slug, makeRoleDoc(r)]));

    await withMockedRoleModel(docs, async ({ updates, creates }) => {
        const summary = await seedDefaultRoles({ syncSystem: true });
        assert.equal(summary.errors.length, 0);
        assert.equal(summary.conflicts.length, 0);
        assert.equal(summary.updated.length, 0);
        assert.equal(summary.created.length, 0);
        assert.equal(summary.existing.length, DEFAULT_ROLES.length);
        assert.equal(updates.length, 0);
        assert.equal(creates.length, 0);
    });
});

test('DEF-003: merges missing permissions and syncs metadata when permissions differ', async () => {
    const docs = Object.fromEntries(DEFAULT_ROLES.map((r) => [r.slug, makeRoleDoc(r)]));
    const deskDef = DEFAULT_ROLES.find((r) => r.slug === 'secretariat-enquiry-desk');
    docs['secretariat-enquiry-desk'] = makeRoleDoc(deskDef, {
        permissions: deskDef.permissions.filter((p) => p !== 'map.edit'),
        authorityRank: null,
        orgScope: 'subtree',
    });

    await withMockedRoleModel(docs, async ({ updates }) => {
        const summary = await seedDefaultRoles({ syncSystem: true });
        assert.equal(summary.errors.length, 0);
        assert.equal(summary.existing.length, 4);
        assert.equal(summary.updated.length, 1);
        assert.deepEqual(summary.updated[0].addedPermissions, ['map.edit']);
        assert.deepEqual(summary.updated[0].updatedMetadata, ['authorityRank', 'orgScope']);
        assert.equal(updates.length, 1);
        assert.equal(updates[0].update.$set.authorityRank, 40);
        assert.equal(updates[0].update.$set.orgScope, 'own');
        assert.ok(updates[0].update.$set.permissions.includes('map.edit'));
    });
});

test('DEF-003: protects existing custom role data (isSystemRole=false)', async () => {
    const docs = Object.fromEntries(DEFAULT_ROLES.map((r) => [r.slug, makeRoleDoc(r)]));
    const editorDef = DEFAULT_ROLES.find((r) => r.slug === 'media-news-gallery-editor');
    docs['media-news-gallery-editor'] = makeRoleDoc(editorDef, {
        isSystemRole: false,
        authorityRank: 25,
        orgScope: 'own',
        permissions: ['news.view'],
    });

    await withMockedRoleModel(docs, async ({ updates }) => {
        const summary = await seedDefaultRoles({ syncSystem: true });
        assert.equal(summary.errors.length, 0);
        assert.equal(summary.updated.length, 0);
        assert.equal(summary.existing.length, 4);
        assert.equal(summary.conflicts.length, 1);
        assert.equal(summary.conflicts[0].slug, 'media-news-gallery-editor');
        assert.match(summary.conflicts[0].reason, /custom role/i);
        assert.equal(updates.length, 0);
    });
});

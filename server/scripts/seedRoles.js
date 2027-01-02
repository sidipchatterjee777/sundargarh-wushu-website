import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import '../src/config/env.js';
import { connectDB } from '../src/config/db.js';
import Role from '../src/models/Role.js';
import { SYSTEM_ROLE_ORG_SCOPES, SYSTEM_ROLE_RANKS } from '../src/utils/rbacHierarchy.js';

const __filename = fileURLToPath(import.meta.url);

const manyPermissions = (page) => [
    `${page}.view`,
    `${page}.create`,
    `${page}.edit`,
    `${page}.hide`,
    `${page}.delete`,
];

const onePermissions = (page) => [`${page}.view`, `${page}.edit`];

const ASSOCIATION_ADMIN_PERMISSIONS = [
    'navbar.view',
    ...onePermissions('topbar'),
    ...onePermissions('ticker'),
    ...onePermissions('footer'),
    ...onePermissions('homedisplay'),
    ...onePermissions('hero'),
    ...onePermissions('disciplines'),
    ...onePermissions('spotlight'),
    ...manyPermissions('affiliations'),
    ...manyPermissions('partners'),
    ...manyPermissions('testimonials'),
    ...onePermissions('aboutintro'),
    ...onePermissions('vision'),
    ...onePermissions('values'),
    ...manyPermissions('pathway'),
    ...manyPermissions('members'),
    ...manyPermissions('localities'),
    ...manyPermissions('dojos'),
    ...onePermissions('dojonotes'),
    ...manyPermissions('events'),
    ...manyPermissions('eventcategories'),
    ...manyPermissions('subevents'),
    'calendar.view',
    ...manyPermissions('photos'),
    ...manyPermissions('videos'),
    ...manyPermissions('gallerycategories'),
    ...manyPermissions('achievements'),
    ...manyPermissions('achievementcategories'),
    ...manyPermissions('news'),
    ...manyPermissions('newscategories'),
    ...manyPermissions('faqs'),
    ...onePermissions('contact'),
    ...onePermissions('map'),
    ...manyPermissions('topics'),
    'messages.view',
    'messages.delete',
    ...manyPermissions('users'),
    'users.reset_password',
    'users.field.email.view',
    'users.field.email.edit',
    'users.field.role.assign',
    'roles.view',
    'roles.create',
    'roles.edit',
    'roles.delete',
    'roles.assign',
];

const PLATFORM_ADMIN_PERMISSIONS = [
    ...ASSOCIATION_ADMIN_PERMISSIONS,
    'navbar.edit',
    'look.view',
    'look.edit',
];

const TECHNICAL_TRIALS_COORDINATOR_PERMISSIONS = [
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
];

const MEDIA_NEWS_GALLERY_EDITOR_PERMISSIONS = [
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
];

const SECRETARIAT_ENQUIRY_DESK_PERMISSIONS = [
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
];

export const DEFAULT_ROLES = [
    {
        name: 'Platform Admin',
        slug: 'platform-admin',
        description:
            'Full platform authority including site navigation routes, look, theme, emblem settings, and all Association Admin capabilities.',
        permissions: PLATFORM_ADMIN_PERMISSIONS,
        isSystemRole: true,
    },
    {
        name: 'Association Admin',
        slug: 'association-admin',
        description:
            'Full SDWA operational and editorial access across all association sections with read-only navbar access (platform look and route editing excluded).',
        permissions: ASSOCIATION_ADMIN_PERMISSIONS,
        isSystemRole: true,
    },
    {
        name: 'Technical & Trials Coordinator',
        slug: 'technical-trials-coordinator',
        description:
            'Competition Committee role managing selection trial schedules, Taolu/Sanda sub-events, dojo rosters, verified achievements, and trial eligibility FAQs.',
        permissions: TECHNICAL_TRIALS_COORDINATOR_PERMISSIONS,
        isSystemRole: true,
    },
    {
        name: 'Media, News & Gallery Editor',
        slug: 'media-news-gallery-editor',
        description:
            'Publicity role managing newsroom circulars, navbar ticker, photo albums, video highlights, athlete testimonials, spotlights, and Home display counts.',
        permissions: MEDIA_NEWS_GALLERY_EDITOR_PERMISSIONS,
        isSystemRole: true,
    },
    {
        name: 'Secretariat & Visitor Enquiry Desk',
        slug: 'secretariat-enquiry-desk',
        description:
            'Front-office secretary role triaging visitor contact messages, updating contact/map details and enquiry topics, with read-only reference to dojos, events, members, and FAQs.',
        permissions: SECRETARIAT_ENQUIRY_DESK_PERMISSIONS,
        isSystemRole: true,
    },
];

function diffPermissions(existingPermissions = [], expectedPermissions = []) {
    const existingSet = new Set(existingPermissions);
    const expectedSet = new Set(expectedPermissions);
    const extra = [...existingSet].filter((p) => !expectedSet.has(p)).sort();
    const missing = [...expectedSet].filter((p) => !existingSet.has(p)).sort();
    return { matches: extra.length === 0 && missing.length === 0, extra, missing };
}

function diffMetadata(existing, expectedRank, expectedScope) {
    const patch = {};
    const diffs = [];
    if (existing.authorityRank !== expectedRank) {
        patch.authorityRank = expectedRank;
        diffs.push(`authorityRank: ${existing.authorityRank ?? 'null'} -> ${expectedRank}`);
    }
    if (existing.orgScope !== expectedScope) {
        patch.orgScope = expectedScope;
        diffs.push(`orgScope: ${existing.orgScope ?? 'null'} -> ${expectedScope}`);
    }
    return { matches: diffs.length === 0, patch, diffs };
}

export async function seedDefaultRoles({ syncSystem = false } = {}) {
    const summary = { created: [], existing: [], updated: [], conflicts: [], errors: [] };

    for (const roleDef of DEFAULT_ROLES) {
        const expectedRank = SYSTEM_ROLE_RANKS[roleDef.slug] ?? 30;
        const expectedScope = SYSTEM_ROLE_ORG_SCOPES[roleDef.slug] ?? 'own';
        try {
            const existingBySlug = await Role.findOne({ slug: roleDef.slug }).lean();

            if (!existingBySlug) {
                const existingByName = await Role.findOne({ name: roleDef.name }).lean();
                if (existingByName) {
                    summary.conflicts.push({
                        slug: roleDef.slug,
                        name: roleDef.name,
                        reason: `A role named "${roleDef.name}" already exists with a different slug ("${existingByName.slug}"). Skipped without modifying.`,
                    });
                    continue;
                }
                const createdRole = await Role.create({
                    ...roleDef,
                    authorityRank: expectedRank,
                    orgScope: expectedScope,
                });
                summary.created.push({
                    slug: createdRole.slug,
                    name: createdRole.name,
                    permissionsCount: createdRole.permissions.length,
                    permissions: createdRole.permissions,
                });
                continue;
            }

            if (!existingBySlug.isSystemRole) {
                summary.conflicts.push({
                    slug: roleDef.slug,
                    name: roleDef.name,
                    reason: `Existing role "${existingBySlug.slug}" is marked isSystemRole=false (custom role). Skipped without overwriting.`,
                });
                continue;
            }

            const permDiff = diffPermissions(existingBySlug.permissions, roleDef.permissions);
            const metaDiff = diffMetadata(existingBySlug, expectedRank, expectedScope);
            if (!permDiff.matches || !metaDiff.matches) {
                if (syncSystem) {
                    const $set = { ...metaDiff.patch };
                    let nextCount = existingBySlug.permissions.length;
                    if (!permDiff.matches) {
                        const merged = Array.from(
                            new Set([...existingBySlug.permissions, ...roleDef.permissions])
                        );
                        $set.permissions = merged;
                        nextCount = merged.length;
                    }
                    await Role.updateOne({ _id: existingBySlug._id }, { $set });
                    summary.updated.push({
                        slug: existingBySlug.slug,
                        name: existingBySlug.name,
                        addedPermissions: permDiff.missing,
                        updatedMetadata: Object.keys(metaDiff.patch),
                        permissionsCount: nextCount,
                    });
                    continue;
                }
                summary.conflicts.push({
                    slug: existingBySlug.slug,
                    name: roleDef.name,
                    reason: !permDiff.matches
                        ? 'System role already exists with modified permissions. Skipped to preserve manual changes.'
                        : 'System role already exists with mismatched metadata. Skipped to preserve manual changes.',
                    extraPermissions: permDiff.extra,
                    missingPermissions: permDiff.missing,
                    metadataDiff: metaDiff.diffs,
                });
                continue;
            }

            summary.existing.push({
                slug: existingBySlug.slug,
                name: existingBySlug.name,
                permissionsCount: existingBySlug.permissions.length,
                permissions: existingBySlug.permissions,
            });
        } catch (err) {
            summary.errors.push({ slug: roleDef.slug, name: roleDef.name, error: err.message });
        }
    }

    return summary;
}

function printSummary(summary) {
    console.log('\n=== SDWA Default Roles Seed Summary ===');
    console.log(`\nRoles Created (${summary.created.length}):`);
    if (summary.created.length === 0) console.log('  - None');
    for (const role of summary.created) {
        console.log(`  + ${role.name} [${role.slug}] (${role.permissionsCount} permissions)`);
        console.log(`    Permissions: ${role.permissions.join(', ')}`);
    }
    console.log(`\nRoles Already Existing (${summary.existing.length}):`);
    if (summary.existing.length === 0) console.log('  - None');
    for (const role of summary.existing) {
        console.log(`  = ${role.name} [${role.slug}] (${role.permissionsCount} permissions)`);
        console.log(`    Permissions: ${role.permissions.join(', ')}`);
    }
    if (summary.updated?.length) {
        console.log(`\nSystem Roles Synced (${summary.updated.length}):`);
        for (const role of summary.updated) {
            const metaNote = role.updatedMetadata?.length
                ? `, metadata: ${role.updatedMetadata.join('/')}`
                : '';
            console.log(
                `  ~ ${role.name} [${role.slug}] (+${role.addedPermissions.length} added -> ${role.permissionsCount} total${metaNote})`
            );
        }
    }
    console.log(`\nConflicts (${summary.conflicts.length}):`);
    if (summary.conflicts.length === 0) console.log('  - None');
    for (const conflict of summary.conflicts) {
        console.warn(`  ! ${conflict.name} [${conflict.slug}]: ${conflict.reason}`);
        if (conflict.extraPermissions?.length) console.warn(`    Extra in DB: ${conflict.extraPermissions.join(', ')}`);
        if (conflict.missingPermissions?.length) console.warn(`    Missing from DB: ${conflict.missingPermissions.join(', ')}`);
        if (conflict.metadataDiff?.length) console.warn(`    Metadata diff: ${conflict.metadataDiff.join('; ')}`);
    }
    console.log(`\nErrors (${summary.errors.length}):`);
    if (summary.errors.length === 0) console.log('  - None');
    for (const item of summary.errors) console.error(`  x ${item.name} [${item.slug}]: ${item.error}`);
    console.log('\n=======================================\n');
}

async function run() {
    try {
        const uri = process.env.MONGODB_URI;
        const syncSystem = process.argv.includes('--sync-system');
        const isLocalDb =
            typeof uri === 'string' && /^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//i.test(uri);

        if (syncSystem && !isLocalDb) {
            throw new Error(
                'Refusing --sync-system against a non-local database URI. Point server/.env.local to local MongoDB (127.0.0.1 / localhost).'
            );
        }

        await connectDB(uri);
        const summary = await seedDefaultRoles({ syncSystem });
        printSummary(summary);

        if (summary.errors.length > 0) {
            process.exitCode = 1;
        }
    } catch (err) {
        console.error('Role seeding failed:', err.message);
        process.exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.connection.close();
            console.log('Database connection closed.');
        }
    }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
    run();
}

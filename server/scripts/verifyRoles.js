import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import Role from '../src/models/Role.js';
import { DEFAULT_ROLES } from './seedRoles.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

function findDuplicatePermissions(permissions) {
    const seen = new Set();
    const duplicates = new Set();

    for (const perm of permissions) {
        if (seen.has(perm)) {
            duplicates.add(perm);
        } else {
            seen.add(perm);
        }
    }

    return [...duplicates].sort();
}

export async function verifyRolesInDB() {
    const allRoles = await Role.find().lean();
    const rolesBySlug = new Map();
    const duplicateSlugs = [];

    for (const role of allRoles) {
        if (!role.slug) {
            duplicateSlugs.push(`(missing slug for "${role.name || role._id}")`);
            continue;
        }
        if (rolesBySlug.has(role.slug)) {
            duplicateSlugs.push(role.slug);
        } else {
            rolesBySlug.set(role.slug, role);
        }
    }

    const roleReports = [];
    let hasFailures = duplicateSlugs.length > 0;

    for (const expected of DEFAULT_ROLES) {
        const dbRole = rolesBySlug.get(expected.slug);

        if (!dbRole) {
            hasFailures = true;
            roleReports.push({
                name: expected.name,
                slug: expected.slug,
                permissionsCount: 0,
                status: 'FAIL',
                issues: ['Role missing from MongoDB'],
                missingPermissions: [...expected.permissions],
                unexpectedPermissions: [],
            });
            continue;
        }

        const issues = [];
        if (dbRole.name !== expected.name) {
            issues.push(`Expected name "${expected.name}", found "${dbRole.name}"`);
        }
        if (dbRole.isSystemRole !== true) {
            issues.push('Expected isSystemRole=true');
        }
        if (!Array.isArray(dbRole.permissions)) {
            issues.push('Permissions field is not an array');
        }

        const perms = Array.isArray(dbRole.permissions) ? dbRole.permissions : [];
        const dupPerms = findDuplicatePermissions(perms);
        if (dupPerms.length > 0) {
            issues.push(`Duplicate permissions found: ${dupPerms.join(', ')}`);
        }

        const actualSet = new Set(perms);
        const expectedSet = new Set(expected.permissions);

        const missingPermissions = [...expectedSet]
            .filter((perm) => !actualSet.has(perm))
            .sort();
        const unexpectedPermissions = [...actualSet]
            .filter((perm) => !expectedSet.has(perm))
            .sort();

        if (missingPermissions.length > 0 || unexpectedPermissions.length > 0) {
            issues.push('Permissions do not match SDWA_Permissions_Homework.md');
        }

        const passed = issues.length === 0;
        if (!passed) {
            hasFailures = true;
        }

        roleReports.push({
            name: dbRole.name,
            slug: dbRole.slug,
            permissionsCount: perms.length,
            status: passed ? 'PASS' : 'FAIL',
            issues,
            missingPermissions,
            unexpectedPermissions,
        });
    }

    // Critical permission restriction checks across all roles in MongoDB
    const lookEditHolders = allRoles
        .filter((r) => Array.isArray(r.permissions) && r.permissions.includes('look.edit'))
        .map((r) => r.slug);
    const navbarEditHolders = allRoles
        .filter((r) => Array.isArray(r.permissions) && r.permissions.includes('navbar.edit'))
        .map((r) => r.slug);

    const assocRole = rolesBySlug.get('association-admin');
    const assocPerms = Array.isArray(assocRole?.permissions) ? assocRole.permissions : [];

    const criticalChecks = [
        {
            label: 'Only Platform Admin has look.edit',
            passed:
                lookEditHolders.length === 1 && lookEditHolders[0] === 'platform-admin',
            detail: `Holders: ${lookEditHolders.length ? lookEditHolders.join(', ') : 'none'}`,
        },
        {
            label: 'Only Platform Admin has navbar.edit',
            passed:
                navbarEditHolders.length === 1 && navbarEditHolders[0] === 'platform-admin',
            detail: `Holders: ${navbarEditHolders.length ? navbarEditHolders.join(', ') : 'none'}`,
        },
        {
            label: 'Association Admin has navbar.view',
            passed: Boolean(assocRole) && assocPerms.includes('navbar.view'),
            detail: assocRole ? `navbar.view=${assocPerms.includes('navbar.view')}` : 'Role missing',
        },
        {
            label: 'Association Admin does not have navbar.edit or look.edit',
            passed:
                Boolean(assocRole) &&
                !assocPerms.includes('navbar.edit') &&
                !assocPerms.includes('look.edit'),
            detail: assocRole
                ? `navbar.edit=${assocPerms.includes('navbar.edit')}, look.edit=${assocPerms.includes('look.edit')}`
                : 'Role missing',
        },
        {
            label: 'All role slugs in collection are unique',
            passed: duplicateSlugs.length === 0,
            detail:
                duplicateSlugs.length === 0
                    ? `${allRoles.length} total role record(s) checked`
                    : `Duplicate slugs: ${duplicateSlugs.join(', ')}`,
        },
    ];

    if (criticalChecks.some((check) => !check.passed)) {
        hasFailures = true;
    }

    return {
        passed: !hasFailures,
        totalRecordsInDB: allRoles.length,
        roleReports,
        criticalChecks,
    };
}

function printReport(report) {
    console.log('\n=== SDWA MongoDB Roles Verification Report ===');
    console.log(`Total Role Documents in Collection: ${report.totalRecordsInDB}\n`);

    for (const role of report.roleReports) {
        console.log(
            `[${role.status}] ${role.name} (${role.slug}) — ${role.permissionsCount} permissions`
        );
        if (role.issues.length > 0) {
            console.log(`   Issues: ${role.issues.join(' | ')}`);
        }
        if (role.missingPermissions.length > 0) {
            console.log(`   Missing Permissions: ${role.missingPermissions.join(', ')}`);
        }
        if (role.unexpectedPermissions.length > 0) {
            console.log(`   Unexpected Permissions: ${role.unexpectedPermissions.join(', ')}`);
        }
    }

    console.log('\nCritical Permission Checks:');
    for (const check of report.criticalChecks) {
        console.log(
            `  [${check.passed ? 'PASS' : 'FAIL'}] ${check.label} (${check.detail})`
        );
    }

    console.log(`\nOverall Verification Status: ${report.passed ? 'PASSED' : 'FAILED'}`);
    console.log('=============================================\n');
}

async function run() {
    try {
        await connectDB(process.env.MONGODB_URI);
        const report = await verifyRolesInDB();
        printReport(report);

        if (!report.passed) {
            process.exitCode = 1;
        }
    } catch (err) {
        console.error('Role verification failed:', err.message);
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

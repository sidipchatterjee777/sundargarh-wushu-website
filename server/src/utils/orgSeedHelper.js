import mongoose from 'mongoose';
import OrganisationUnit from '../models/OrganisationUnit.js';

const DEFAULT_DISTRICT_CHILDREN = [
    {
        name: 'Rourkela Zone Unit',
        code: 'SDWA-RKL',
        type: 'block',
        description: 'Urban & Sector-6 / Panposh Wushu training zone in Rourkela.',
    },
    {
        name: 'Sundargarh Sadar Unit',
        code: 'SDWA-SNG',
        type: 'block',
        description: 'Sundargarh town & Sadar block training centers and affiliated clubs.',
    },
    {
        name: 'Rajgangpur & Biramitrapur Unit',
        code: 'SDWA-RGP',
        type: 'block',
        description: 'Western Sundargarh block development and grassroots club network.',
    },
    {
        name: 'Bonai Sub-Division Unit',
        code: 'SDWA-BON',
        type: 'block',
        description: 'Bonai & Lahunipara sub-division athlete outreach and coaching centers.',
    },
    {
        name: 'Technical & Trials Committee',
        code: 'SDWA-TECH',
        type: 'committee',
        description: 'Official district Taolu/Sanda judging, refereeing, and selection trials committee.',
    },
];

let seedPromise = null;

/**
 * Safely seeds initial SDWA Organisation Hierarchy only when the orgunits collection is empty.
 * Never overwrites or deletes existing records.
 */
export async function ensureDefaultOrgHierarchy() {
    if (mongoose.connection.readyState !== 1) return [];
    if (seedPromise) return seedPromise;

    seedPromise = (async () => {
        try {
            const count = await OrganisationUnit.countDocuments();
            if (count > 0) {
                return await OrganisationUnit.find().sort({ type: 1, name: 1 }).lean();
            }

            const root = await OrganisationUnit.create({
                name: 'Sundargarh District Wushu Association HQ',
                code: 'SDWA-HQ',
                type: 'district',
                parent: null,
                description: 'Apex district governing body for Sundargarh District Wushu Association.',
                isActive: true,
            });

            await OrganisationUnit.insertMany(
                DEFAULT_DISTRICT_CHILDREN.map((child) => ({
                    ...child,
                    parent: root._id,
                    isActive: true,
                }))
            );

            return await OrganisationUnit.find().sort({ type: 1, name: 1 }).lean();
        } finally {
            seedPromise = null;
        }
    })();

    return seedPromise;
}

/**
 * Computes descendant organisation unit IDs (including rootUnitId) from a flat unit list.
 */
export function collectSubtreeIds(units, rootUnitId) {
    if (!rootUnitId) return [];
    const target = rootUnitId.toString();
    const childrenByParent = new Map();

    for (const unit of units) {
        const parentId = unit.parent ? unit.parent.toString() : null;
        if (!parentId) continue;
        const list = childrenByParent.get(parentId) ?? [];
        list.push(unit._id.toString());
        childrenByParent.set(parentId, list);
    }

    const visited = new Set([target]);
    const queue = [target];
    while (queue.length > 0) {
        const current = queue.shift();
        const children = childrenByParent.get(current) ?? [];
        for (const childId of children) {
            if (!visited.has(childId)) {
                visited.add(childId);
                queue.push(childId);
            }
        }
    }

    return [...visited];
}

export async function getDescendantOrgUnitIds(rootUnitId) {
    if (!rootUnitId || mongoose.connection.readyState !== 1) {
        return rootUnitId ? [rootUnitId.toString()] : [];
    }
    const units = await OrganisationUnit.find({}, '_id parent').lean();
    return collectSubtreeIds(units, rootUnitId);
}

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import CmsEntry from '../src/models/CmsEntry.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const SEED_PATH = path.resolve(__dirname, './data/defaultCmsSeed.json');

export async function seedCmsData() {
    const raw = fs.readFileSync(SEED_PATH, 'utf8');
    const seed = JSON.parse(raw);

    const summary = {
        created: 0,
        existing: 0,
    };

    for (const [resourceKey, data] of Object.entries(seed.one ?? {})) {
        const exists = await CmsEntry.exists({ resourceKey, itemId: 'singleton' });
        if (exists) {
            summary.existing += 1;
            continue;
        }
        await CmsEntry.create({
            resourceKey,
            kind: 'one',
            itemId: 'singleton',
            order: 0,
            isHidden: false,
            data,
        });
        summary.created += 1;
    }

    for (const [resourceKey, items] of Object.entries(seed.many ?? {})) {
        for (let index = 0; index < items.length; index += 1) {
            const rawItem = items[index];
            const itemId = String(rawItem.id ?? `${resourceKey}-${index + 1}`);
            const exists = await CmsEntry.exists({ resourceKey, itemId });
            if (exists) {
                summary.existing += 1;
                continue;
            }
            const isHidden = Boolean(rawItem.isHidden);
            const data = { ...rawItem, id: itemId };
            delete data.isHidden;

            await CmsEntry.create({
                resourceKey,
                kind: 'many',
                itemId,
                order: index,
                isHidden,
                data,
            });
            summary.created += 1;
        }
    }

    return summary;
}

async function run() {
    try {
        await connectDB(process.env.MONGODB_URI);
        const summary = await seedCmsData();
        console.log(
            `CMS seed completed: ${summary.created} created, ${summary.existing} already existing.`
        );
    } catch (err) {
        console.error('CMS seeding failed:', err.message);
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

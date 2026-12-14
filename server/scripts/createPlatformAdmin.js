import path from 'node:path';
import readline from 'node:readline/promises';
import { Writable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import Role from '../src/models/Role.js';
import User from '../src/models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const PLATFORM_ADMIN_SLUG = 'platform-admin';
const MIN_PASSWORD_LENGTH = 12;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(rawEmail) {
    return typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
}

export function validateAdminInput({ fullName, email, password, confirmPassword }) {
    const trimmedName = typeof fullName === 'string' ? fullName.trim() : '';
    const normalizedEmail = normalizeEmail(email);

    if (!trimmedName) {
        return { valid: false, error: 'Full name is required.' };
    }
    if (!normalizedEmail || !EMAIL_PATTERN.test(normalizedEmail)) {
        return { valid: false, error: 'A valid email address is required.' };
    }
    if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
        return {
            valid: false,
            error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`,
        };
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
        return { valid: false, error: 'Passwords do not match.' };
    }

    return {
        valid: true,
        data: {
            fullName: trimmedName,
            email: normalizedEmail,
            password,
        },
    };
}

async function promptAdminCredentials() {
    const mutableStdout = new Writable({
        write(chunk, encoding, callback) {
            if (!mutableStdout.muted) {
                process.stdout.write(chunk, encoding);
            }
            callback();
        },
    });
    mutableStdout.muted = false;

    const rl = readline.createInterface({
        input: process.stdin,
        output: mutableStdout,
        terminal: Boolean(process.stdin.isTTY),
    });

    const askHidden = async (label) => {
        process.stdout.write(label);
        mutableStdout.muted = true;
        try {
            const answer = await rl.question('');
            return answer;
        } finally {
            mutableStdout.muted = false;
            process.stdout.write('\n');
        }
    };

    try {
        console.log('\nEnter details for the initial Platform Admin account:');
        const fullName = await rl.question('Full name: ');
        const email = await rl.question('Email address: ');
        const password = await askHidden(
            `Password (minimum ${MIN_PASSWORD_LENGTH} characters, input hidden): `
        );
        const confirmPassword = await askHidden('Confirm password (input hidden): ');

        return { fullName, email, password, confirmPassword };
    } finally {
        rl.close();
    }
}

async function run() {
    try {
        await connectDB(process.env.MONGODB_URI);

        const platformAdminRole = await Role.findOne({ slug: PLATFORM_ADMIN_SLUG }).lean();
        if (!platformAdminRole) {
            console.error(
                `Error: Role "${PLATFORM_ADMIN_SLUG}" was not found. Run "npm run seed:roles" first.`
            );
            process.exitCode = 1;
            return;
        }

        const existingAdmin = await User.findOne({ role: platformAdminRole._id })
            .select('fullName email isActive createdAt')
            .lean();

        if (existingAdmin) {
            console.error(
                `Bootstrap aborted: A Platform Admin account already exists (${existingAdmin.email}).`
            );
            console.error(
                'To prevent unauthorized escalation, this script will not silently create another Platform Admin.'
            );
            process.exitCode = 1;
            return;
        }

        const rawInput = await promptAdminCredentials();
        const validation = validateAdminInput(rawInput);

        if (!validation.valid) {
            console.error(`Validation failed: ${validation.error}`);
            process.exitCode = 1;
            return;
        }

        const { fullName, email, password } = validation.data;

        const duplicateUser = await User.exists({ email });
        if (duplicateUser) {
            console.error(
                `Bootstrap aborted: A user with email "${email}" already exists.`
            );
            process.exitCode = 1;
            return;
        }

        // User pre('save') hook hashes plaintext passwordHash via bcryptjs (cost 12) without double hashing
        const adminUser = new User({
            fullName,
            email,
            passwordHash: password,
            role: platformAdminRole._id,
            isActive: true,
        });

        await adminUser.save();

        const safeUser = adminUser.toJSON();
        console.log('\nPlatform Admin account created successfully:');
        console.log(`  ID:        ${safeUser._id}`);
        console.log(`  Full Name: ${safeUser.fullName}`);
        console.log(`  Email:     ${safeUser.email}`);
        console.log(`  Role:      ${platformAdminRole.name} (${platformAdminRole.slug})`);
        console.log(`  Active:    ${safeUser.isActive}`);
        console.log(`  Created:   ${safeUser.createdAt?.toISOString?.() ?? safeUser.createdAt}`);
    } catch (err) {
        if (err?.code === 11000) {
            console.error('Bootstrap aborted: Email address already exists.');
        } else {
            console.error('Platform Admin bootstrap failed:', err.message);
        }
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

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, '../..');
const localEnvPath = path.join(serverRoot, '.env.local');
const defaultEnvPath = path.join(serverRoot, '.env');

if (process.env.NODE_ENV !== 'production' && fs.existsSync(localEnvPath)) {
    dotenv.config({ path: localEnvPath, override: false });
}

if (fs.existsSync(defaultEnvPath)) {
    dotenv.config({ path: defaultEnvPath, override: false });
}

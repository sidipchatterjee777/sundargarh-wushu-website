import './config/env.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { getJwtSecret } from './config/auth.js';
import { connectDB } from './config/db.js';
import { apiNotFoundHandler, errorHandler } from './middleware/errorHandler.js';
import adminRouter from './routes/admin.js';
import auditRouter from './routes/audit.js';
import authRouter from './routes/auth.js';
import cmsRouter from './routes/cms.js';
import healthRouter from './routes/health.js';
import messagesRouter from './routes/messages.js';
import orgUnitsRouter from './routes/orgUnits.js';
import uploadsRouter from './routes/uploads.js';
import { ensureDefaultOrgHierarchy } from './utils/orgSeedHelper.js';

const app = express();
const port = process.env.PORT || 4000;

app.disable('x-powered-by');

// Configure reverse-proxy trust explicitly via TRUST_PROXY (e.g. "1" on Render/Nginx).
// Leave disabled by default in local dev so spoofed X-Forwarded-For headers are ignored.
const rawTrustProxy = process.env.TRUST_PROXY?.trim();
if (rawTrustProxy) {
    if (rawTrustProxy === 'true') {
        app.set('trust proxy', 1);
    } else if (/^\d+$/.test(rawTrustProxy)) {
        app.set('trust proxy', Number(rawTrustProxy));
    } else if (rawTrustProxy !== 'false') {
        app.set('trust proxy', rawTrustProxy);
    }
}

app.use(
    helmet({
        crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
);

const allowedOrigins = new Set(
    (process.env.CLIENT_URL || 'http://localhost:8443')
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean)
);

app.use(
    cors({
        origin(requestOrigin, callback) {
            if (!requestOrigin || allowedOrigins.has(requestOrigin)) {
                return callback(null, true);
            }
            const err = new Error('Origin not allowed by CORS');
            err.statusCode = 403;
            return callback(err);
        },
        credentials: true,
    })
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/admin/org-units', orgUnitsRouter);
app.use('/api/admin/audit-logs', auditRouter);
app.use('/api/admin', adminRouter);
app.use('/api/cms', cmsRouter);
app.use('/api/uploads', uploadsRouter);
app.use('/api/messages', messagesRouter);

app.use('/api', apiNotFoundHandler);
app.use(errorHandler);

try {
    getJwtSecret();
} catch (err) {
    console.error('Authentication configuration error:', err.message);
    process.exit(1);
}

connectDB(process.env.MONGODB_URI)
    .then(async () => {
        await ensureDefaultOrgHierarchy();
        app.listen(port, () => {
            console.log(`Server running on http://localhost:${port}`);
        });
    })
    .catch((err) => {
        console.error('Database connection failed:', err.message);
        process.exit(1);
    });

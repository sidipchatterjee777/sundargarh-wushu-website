import './config/env.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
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
app.use(express.json());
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

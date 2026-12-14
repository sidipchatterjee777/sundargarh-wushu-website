export const AUTH_COOKIE_NAME = 'sdwa_auth';

const DEFAULT_EXPIRES_IN = '7d';
const DEFAULT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function getJwtSecret() {
    const secret = process.env.JWT_SECRET;
    if (typeof secret !== 'string' || !secret.trim()) {
        throw new Error('JWT_SECRET is missing. Check server/.env');
    }
    return secret;
}

export function getJwtExpiresIn() {
    const raw = process.env.JWT_EXPIRES_IN;
    return typeof raw === 'string' && raw.trim() ? raw.trim() : DEFAULT_EXPIRES_IN;
}

function parseDurationMs(expiresIn) {
    if (typeof expiresIn === 'number' && Number.isFinite(expiresIn)) {
        return Math.max(0, expiresIn * 1000);
    }

    const match = /^(\d+)\s*([smhd])$/i.exec(String(expiresIn).trim());
    if (!match) {
        return DEFAULT_MAX_AGE_MS;
    }

    const value = Number(match[1]);
    const unit = match[2].toLowerCase();
    const multipliers = {
        s: 1000,
        m: 60 * 1000,
        h: 60 * 60 * 1000,
        d: 24 * 60 * 60 * 1000,
    };

    return value * multipliers[unit];
}

export function getBaseCookieOptions() {
    const isProduction = process.env.NODE_ENV === 'production';

    return {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
        path: '/',
    };
}

export function getAuthCookieOptions() {
    return {
        ...getBaseCookieOptions(),
        maxAge: parseDurationMs(getJwtExpiresIn()),
    };
}

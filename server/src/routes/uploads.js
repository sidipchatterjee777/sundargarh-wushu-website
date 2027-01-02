import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireAnyPermission } from '../middleware/requirePermission.js';

const router = Router();

export const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024;

const UPLOAD_PERMISSIONS = [
    'hero.edit',
    'spotlight.edit',
    'partners.create',
    'partners.edit',
    'aboutintro.edit',
    'members.create',
    'members.edit',
    'dojos.create',
    'dojos.edit',
    'events.create',
    'events.edit',
    'photos.create',
    'photos.edit',
    'videos.create',
    'videos.edit',
    'achievements.create',
    'achievements.edit',
    'news.create',
    'news.edit',
];

export function isCloudinaryConfigured() {
    return Boolean(
        process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
            process.env.CLOUDINARY_API_KEY?.trim() &&
            process.env.CLOUDINARY_API_SECRET?.trim()
    );
}

router.get(
    '/status',
    requireAuth,
    requireAnyPermission(UPLOAD_PERMISSIONS),
    (_req, res) => {
        const configured = isCloudinaryConfigured();
        return res.status(200).json({
            status: 'ok',
            provider: 'cloudinary',
            configured,
            allowedTypes: [...ALLOWED_IMAGE_MIME_TYPES],
            maxBytes: MAX_IMAGE_UPLOAD_BYTES,
            message: configured
                ? 'Cloudinary image upload is ready.'
                : 'Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are not configured on the server.',
        });
    }
);

router.post(
    '/image',
    requireAuth,
    requireAnyPermission(UPLOAD_PERMISSIONS),
    (req, res) => {
        const altText = typeof req.body?.alt === 'string' ? req.body.alt.trim() : '';
        const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim() : '';
        const sizeBytes = Number(req.body?.sizeBytes ?? 0);

        if (!altText || altText.length > 160) {
            return res.status(400).json({
                status: 'error',
                message: 'Descriptive alt text (1-160 characters) is required for every image.',
                errors: { alt: 'Alt text is required (max 160 characters).' },
            });
        }
        if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
            return res.status(400).json({
                status: 'error',
                message: 'Only JPG, PNG, and WebP images are permitted.',
                errors: { file: 'Unsupported image format. Use JPG, PNG, or WebP.' },
            });
        }
        if (!Number.isFinite(sizeBytes) || sizeBytes <= 0 || sizeBytes > MAX_IMAGE_UPLOAD_BYTES) {
            return res.status(400).json({
                status: 'error',
                message: 'Image size must be between 1 byte and 5 MB.',
                errors: { file: 'Image must be 5 MB or smaller.' },
            });
        }

        if (!isCloudinaryConfigured()) {
            return res.status(503).json({
                status: 'error',
                configured: false,
                message:
                    'Image upload is unavailable because Cloudinary server credentials are not configured yet.',
            });
        }

        return res.status(501).json({
            status: 'error',
            configured: true,
            message:
                'Server-side Cloudinary signed upload adapter awaits live Cloudinary credentials verification.',
        });
    }
);

export default router;

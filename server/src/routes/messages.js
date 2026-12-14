import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import { requireAuth } from '../middleware/requireAuth.js';
import { requirePermission } from '../middleware/requirePermission.js';
import ContactMessage from '../models/ContactMessage.js';

const router = Router();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_STATUSES = new Set(['new', 'reviewed', 'resolved']);

const messageSubmitLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 15,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        status: 'error',
        message: 'Too many enquiries submitted from this IP. Please try again later.',
    },
});

function formatMessage(doc) {
    return {
        id: doc._id.toString(),
        name: doc.name,
        phone: doc.phone ?? '',
        email: doc.email ?? '',
        block: doc.block,
        topic: doc.topic,
        message: doc.message,
        status: doc.status ?? 'new',
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
    };
}

// Public visitor enquiry submission
router.post('/', messageSubmitLimiter, async (req, res, next) => {
    try {
        const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
        const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
        const email =
            typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
        const block = typeof req.body?.block === 'string' ? req.body.block.trim() : '';
        const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : '';
        const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

        if (!name || !block || !topic || !message) {
            return res.status(400).json({
                status: 'error',
                message: 'Name, block, topic, and message are required',
            });
        }

        if (email && !EMAIL_PATTERN.test(email)) {
            return res.status(400).json({
                status: 'error',
                message: 'Please provide a valid email address',
            });
        }

        const created = await ContactMessage.create({
            name,
            phone,
            email,
            block,
            topic,
            message,
            status: 'new',
        });

        return res.status(201).json({
            status: 'ok',
            message: formatMessage(created),
        });
    } catch (err) {
        if (err?.name === 'ValidationError') {
            const firstErr = Object.values(err.errors)[0]?.message || 'Invalid enquiry data';
            return res.status(400).json({
                status: 'error',
                message: firstErr,
            });
        }
        return next(err);
    }
});

// Protected Enquiry Desk inbox list
router.get('/', requireAuth, requirePermission('messages.view'), async (req, res, next) => {
    try {
        const filter = {};
        if (typeof req.query?.status === 'string' && VALID_STATUSES.has(req.query.status)) {
            filter.status = req.query.status;
        }

        const messages = await ContactMessage.find(filter).sort({ createdAt: -1 }).lean();

        return res.status(200).json({
            status: 'ok',
            messages: messages.map(formatMessage),
        });
    } catch (err) {
        return next(err);
    }
});

// Protected triage status update (visitor content remains immutable)
router.patch('/:id', requireAuth, requirePermission('messages.view'), async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid message ID',
            });
        }

        const nextStatus = typeof req.body?.status === 'string' ? req.body.status.trim() : '';
        if (!VALID_STATUSES.has(nextStatus)) {
            return res.status(400).json({
                status: 'error',
                message: 'Status must be new, reviewed, or resolved',
            });
        }

        const updated = await ContactMessage.findByIdAndUpdate(
            id,
            { $set: { status: nextStatus } },
            { new: true }
        ).lean();

        if (!updated) {
            return res.status(404).json({
                status: 'error',
                message: 'Message not found',
            });
        }

        return res.status(200).json({
            status: 'ok',
            message: formatMessage(updated),
        });
    } catch (err) {
        return next(err);
    }
});

// Protected message deletion
router.delete(
    '/:id',
    requireAuth,
    requirePermission('messages.delete'),
    async (req, res, next) => {
        try {
            const { id } = req.params;
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Invalid message ID',
                });
            }

            const deleted = await ContactMessage.findByIdAndDelete(id).lean();
            if (!deleted) {
                return res.status(404).json({
                    status: 'error',
                    message: 'Message not found',
                });
            }

            return res.status(200).json({
                status: 'ok',
                message: 'Enquiry deleted successfully',
            });
        } catch (err) {
            return next(err);
        }
    }
);

export default router;

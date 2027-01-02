import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import { requireAuth } from '../middleware/requireAuth.js';
import { requirePermission } from '../middleware/requirePermission.js';
import CmsEntry from '../models/CmsEntry.js';
import ContactMessage from '../models/ContactMessage.js';
import { recordAuditEvent } from '../utils/auditLogger.js';
import { applyMessageFieldVisibility } from '../utils/rbacHierarchy.js';

const router = Router();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

        // Validate submitted block & topic against approved saved CMS records when present
        if (mongoose.connection.readyState === 1) {
            const [localities, topics] = await Promise.all([
                CmsEntry.find({ resourceKey: 'localities', isHidden: false }, 'data').lean(),
                CmsEntry.find({ resourceKey: 'topics', isHidden: false }, 'data').lean(),
            ]);
            if (localities.length > 0) {
                const validBlocks = new Set(
                    localities.map((e) => String(e.data?.label ?? '').trim().toLowerCase()).filter(Boolean)
                );
                if (!validBlocks.has(block.toLowerCase())) {
                    return res.status(400).json({
                        status: 'error',
                        message: 'Please select a valid district block from the list',
                    });
                }
            }
            if (topics.length > 0) {
                const validTopics = new Set(
                    topics.map((e) => String(e.data?.label ?? '').trim().toLowerCase()).filter(Boolean)
                );
                if (!validTopics.has(topic.toLowerCase())) {
                    return res.status(400).json({
                        status: 'error',
                        message: 'Please select a valid enquiry topic from the list',
                    });
                }
            }
        }

        const created = await ContactMessage.create({
            name,
            phone,
            email,
            block,
            topic,
            message,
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

// Protected Enquiry Desk inbox list (view only; visitor messages are never edited)
router.get('/', requireAuth, requirePermission('messages.view'), async (req, res, next) => {
    try {
        const messages = await ContactMessage.find().sort({ createdAt: -1 }).lean();

        return res.status(200).json({
            status: 'ok',
            messages: messages.map((doc) =>
                applyMessageFieldVisibility(formatMessage(doc), req.user)
            ),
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

            try {
                await recordAuditEvent({
                    req,
                    action: 'message.deleted',
                    targetType: 'ContactMessage',
                    targetId: id,
                    targetLabel: `Enquiry ${id}`,
                    orgUnit: req.user?.orgUnit?.id ?? req.user?.orgUnit ?? null,
                    status: 'success',
                    details: {},
                });
            } catch {
                // Audit logging failures must never prevent returning consistent deletion status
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

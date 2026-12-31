import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
    {
        actor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
            index: true,
        },
        actorName: {
            type: String,
            trim: true,
            default: 'System',
        },
        actorEmail: {
            type: String,
            trim: true,
            lowercase: true,
            default: '',
        },
        actorRole: {
            type: String,
            trim: true,
            default: '',
        },
        actorRank: {
            type: Number,
            default: 0,
        },
        action: {
            type: String,
            required: [true, 'Audit action is required'],
            trim: true,
            index: true,
        },
        targetType: {
            type: String,
            required: true,
            trim: true,
            index: true,
        },
        targetId: {
            type: String,
            trim: true,
            default: '',
        },
        targetLabel: {
            type: String,
            trim: true,
            default: '',
        },
        orgUnit: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'OrganisationUnit',
            default: null,
            index: true,
        },
        status: {
            type: String,
            enum: ['success', 'denied', 'failure'],
            default: 'success',
            index: true,
        },
        details: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
        ipAddress: {
            type: String,
            trim: true,
            default: '',
        },
    },
    {
        timestamps: true,
    }
);

auditLogSchema.index({ createdAt: -1 });

const AuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);

export default AuditLog;

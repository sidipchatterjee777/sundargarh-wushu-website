import mongoose from 'mongoose';

const cmsEntrySchema = new mongoose.Schema(
    {
        resourceKey: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
            index: true,
        },
        kind: {
            type: String,
            enum: ['one', 'many'],
            required: true,
        },
        itemId: {
            type: String,
            required: true,
            trim: true,
        },
        order: {
            type: Number,
            default: 0,
        },
        isHidden: {
            type: Boolean,
            default: false,
        },
        data: {
            type: mongoose.Schema.Types.Mixed,
            required: true,
        },
        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

cmsEntrySchema.index({ resourceKey: 1, itemId: 1 }, { unique: true });

const CmsEntry = mongoose.models.CmsEntry || mongoose.model('CmsEntry', cmsEntrySchema);

export default CmsEntry;

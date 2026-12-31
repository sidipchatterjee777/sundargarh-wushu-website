import mongoose from 'mongoose';

const roleSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Role name is required'],
            unique: true,
            trim: true,
        },
        slug: {
            type: String,
            required: [true, 'Role slug is required'],
            unique: true,
            lowercase: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
            default: '',
        },
        permissions: {
            type: [
                {
                    type: String,
                    trim: true,
                },
            ],
            default: [],
        },
        isSystemRole: {
            type: Boolean,
            default: false,
        },
        authorityRank: {
            type: Number,
            min: [1, 'Authority rank must be at least 1'],
            max: [100, 'Authority rank cannot exceed 100'],
            default: 30,
        },
        orgScope: {
            type: String,
            enum: ['all', 'subtree', 'own', 'specific'],
            default: 'own',
        },
        allowedOrgUnits: {
            type: [
                {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'OrganisationUnit',
                },
            ],
            default: [],
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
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

const Role = mongoose.models.Role || mongoose.model('Role', roleSchema);

export default Role;

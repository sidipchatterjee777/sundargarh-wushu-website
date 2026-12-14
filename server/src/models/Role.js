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
    },
    {
        timestamps: true,
    }
);

const Role = mongoose.models.Role || mongoose.model('Role', roleSchema);

export default Role;

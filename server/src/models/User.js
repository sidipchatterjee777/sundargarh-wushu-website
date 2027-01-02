import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const BCRYPT_HASH_PATTERN = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SALT_ROUNDS = 12;

const stripPasswordHash = (_doc, ret) => {
    delete ret.passwordHash;
    return ret;
};

const userSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: [true, 'Full name is required'],
            trim: true,
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [EMAIL_PATTERN, 'Please provide a valid email address'],
        },
        passwordHash: {
            type: String,
            required: [true, 'Password is required'],
            select: false,
        },
        role: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Role',
            required: [true, 'Role reference is required'],
        },
        orgUnit: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'OrganisationUnit',
            default: null,
            index: true,
        },
        orgScope: {
            type: String,
            enum: ['', 'all', 'subtree', 'own'],
            default: '',
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        tokenVersion: {
            type: Number,
            default: 0,
            min: 0,
        },
    },
    {
        timestamps: true,
        toJSON: {
            transform: stripPasswordHash,
        },
        toObject: {
            transform: stripPasswordHash,
        },
    }
);

userSchema.pre('save', async function () {
    if (!this.isModified('passwordHash') || !this.passwordHash) {
        return;
    }

    if (!BCRYPT_HASH_PATTERN.test(this.passwordHash)) {
        const salt = await bcrypt.genSalt(SALT_ROUNDS);
        this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
    }
});

userSchema.methods.comparePassword = async function (candidatePassword) {
    if (
        typeof candidatePassword !== 'string' ||
        !candidatePassword ||
        !this.passwordHash
    ) {
        return false;
    }

    return bcrypt.compare(candidatePassword, this.passwordHash);
};

const User = mongoose.models.User || mongoose.model('User', userSchema);

export default User;

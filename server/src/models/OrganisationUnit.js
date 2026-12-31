import mongoose from 'mongoose';

export const ORG_UNIT_TYPES = ['district', 'block', 'club', 'committee'];

const organisationUnitSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Organisation unit name is required'],
            trim: true,
            maxlength: [120, 'Unit name cannot exceed 120 characters'],
        },
        code: {
            type: String,
            required: [true, 'Organisation unit code is required'],
            unique: true,
            uppercase: true,
            trim: true,
            match: [
                /^[A-Z0-9][A-Z0-9_-]{1,31}$/,
                'Unit code must be 2–32 uppercase alphanumeric, hyphen, or underscore characters',
            ],
        },
        type: {
            type: String,
            enum: ORG_UNIT_TYPES,
            default: 'block',
        },
        parent: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'OrganisationUnit',
            default: null,
            index: true,
        },
        description: {
            type: String,
            trim: true,
            default: '',
            maxlength: [400, 'Description cannot exceed 400 characters'],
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

const OrganisationUnit =
    mongoose.models.OrganisationUnit ||
    mongoose.model('OrganisationUnit', organisationUnitSchema);

export default OrganisationUnit;

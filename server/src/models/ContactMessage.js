import mongoose from 'mongoose';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const contactMessageSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Full name is required'],
            trim: true,
            maxlength: [120, 'Name cannot exceed 120 characters'],
        },
        phone: {
            type: String,
            trim: true,
            default: '',
            maxlength: [40, 'Phone cannot exceed 40 characters'],
        },
        email: {
            type: String,
            trim: true,
            lowercase: true,
            default: '',
            maxlength: [160, 'Email cannot exceed 160 characters'],
            validate: {
                validator(value) {
                    return !value || EMAIL_PATTERN.test(value);
                },
                message: 'Please provide a valid email address',
            },
        },
        block: {
            type: String,
            required: [true, 'Sundargarh block is required'],
            trim: true,
            maxlength: [80, 'Block cannot exceed 80 characters'],
        },
        topic: {
            type: String,
            required: [true, 'Enquiry topic is required'],
            trim: true,
            maxlength: [160, 'Topic cannot exceed 160 characters'],
        },
        message: {
            type: String,
            required: [true, 'Enquiry message is required'],
            trim: true,
            maxlength: [3000, 'Message cannot exceed 3000 characters'],
        },
        status: {
            type: String,
            enum: ['new', 'reviewed', 'resolved'],
            default: 'new',
        },
    },
    {
        timestamps: true,
    }
);

const ContactMessage =
    mongoose.models.ContactMessage ||
    mongoose.model('ContactMessage', contactMessageSchema);

export default ContactMessage;

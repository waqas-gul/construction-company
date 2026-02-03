import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: 6
    },
    role: {
        type: String,
        enum: ['admin', 'manager', 'engineer', 'foreman', 'worker', 'procurement', 'accountant'],
        default: 'worker'
    },
    phone: {
        type: String,
        trim: true
    },
    avatarUrl: String,
    skills: [{
        name: String,
        level: {
            type: String,
            enum: ['beginner', 'intermediate', 'expert']
        }
    }],
    certifications: [{
        name: String,
        issuingAuthority: String,
        issuedDate: Date,
        expiryDate: Date,
        certificateNumber: String
    }],
    assignedSites: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Site'
    }],
    department: String,
    employmentType: {
        type: String,
        enum: ['full-time', 'part-time', 'contractor', 'subcontractor'],
        default: 'full-time'
    },
    hourlyRate: Number,
    isActive: {
        type: Boolean,
        default: true
    },
    lastLogin: Date,
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Indexes
userSchema.index({ role: 1 });
userSchema.index({ assignedSites: 1 });

userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

userSchema.pre('save', function (next) {
    if (this.isModified('email')) {
        this.email = this.email.toLowerCase();
    }
    next();
});

userSchema.methods.correctPassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function () {
    const user = this.toObject();
    delete user.password;
    return user;
};

// FIXED: Add null check for certifications array
userSchema.virtual('activeCertifications').get(function () {
    const now = new Date();

    // Check if certifications exists and is an array
    if (!this.certifications || !Array.isArray(this.certifications)) {
        return [];
    }

    return this.certifications.filter(cert =>
        !cert.expiryDate || cert.expiryDate > now
    );
});

export default mongoose.model('User', userSchema);
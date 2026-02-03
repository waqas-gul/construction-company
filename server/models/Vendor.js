import mongoose from 'mongoose';

const vendorSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Vendor name is required'],
        trim: true
    },
    type: {
        type: String,
        enum: ['supplier', 'subcontractor', 'service-provider', 'consultant'],
        required: true
    },
    contact: {
        person: String,
        email: String,
        phone: String,
        mobile: String
    },
    address: {
        street: String,
        city: String,
        state: String,
        zipCode: String,
        country: String
    },
    taxId: String,
    paymentTerms: String,
    bankDetails: {
        bankName: String,
        accountNumber: String,
        routingNumber: String,
        iban: String
    },
    rating: {
        type: Number,
        min: 1,
        max: 5,
        default: 3
    },
    specialties: [String],
    certificates: [{
        name: String,
        issuingAuthority: String,
        issueDate: Date,
        expiryDate: Date
    }],
    documents: [{
        filename: String,
        originalName: String,
        path: String,
        fileType: String,
        category: String,
        uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        uploadedAt: { type: Date, default: Date.now }
    }],
    isActive: {
        type: Boolean,
        default: true
    },
    notes: String
}, {
    timestamps: true
});

vendorSchema.index({ name: 1 });
vendorSchema.index({ type: 1 });
vendorSchema.index({ 'contact.email': 1 });

vendorSchema.virtual('activeCertificates').get(function () {
    const now = new Date();
    return this.certificates.filter(cert =>
        !cert.expiryDate || cert.expiryDate > now
    );
});

export default mongoose.model('Vendor', vendorSchema);
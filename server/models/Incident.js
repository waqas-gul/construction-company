import mongoose from 'mongoose';

const incidentSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Incident title is required'],
        trim: true
    },
    siteId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Site',
        required: [true, 'Site ID is required']
    },
    projectId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: [true, 'Project ID is required']
    },
    reportedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Reported by is required']
    },
    date: {
        type: Date,
        required: [true, 'Incident date is required']
    },
    time: String,
    severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        required: [true, 'Severity is required']
    },
    type: {
        type: String,
        enum: ['safety', 'quality', 'environmental', 'security', 'equipment', 'other'],
        required: [true, 'Incident type is required']
    },
    description: {
        type: String,
        required: [true, 'Description is required']
    },
    location: {
        area: String,
        coordinates: {
            lat: Number,
            lng: Number
        }
    },
    personsInvolved: [{
        person: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        role: String,
        injury: String,
        treatment: String
    }],
    immediateActions: String,
    rootCause: String,
    correctiveActions: String,
    preventiveActions: String,
    // Update the attachments field in the incident schema
    attachments: [{
        public_id: { type: String, required: true },
        filename: String,
        originalName: String,
        url: { type: String, required: true },
        fileType: String,
        size: Number,
        uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        uploadedAt: { type: Date, default: Date.now }
    }],
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    status: {
        type: String,
        enum: ['open', 'under-investigation', 'resolved', 'closed'],
        default: 'open'
    },
    investigation: {
        startDate: Date,
        endDate: Date,
        findings: String,
        recommendations: String,
        investigator: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    },
    followUp: {
        required: Boolean,
        date: Date,
        actions: String,
        completed: { type: Boolean, default: false }
    },
    costImpact: {
        estimated: Number,
        actual: Number,
        description: String
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

incidentSchema.index({ siteId: 1 });
incidentSchema.index({ projectId: 1 });
incidentSchema.index({ severity: 1 });
incidentSchema.index({ status: 1 });
incidentSchema.index({ date: 1 });

incidentSchema.virtual('daysOpen').get(function () {
    if (this.status === 'closed') return 0;
    const today = new Date();
    const created = new Date(this.createdAt);
    return Math.ceil((today - created) / (1000 * 60 * 60 * 24));
});

incidentSchema.virtual('requiresImmediateAttention').get(function () {
    return this.severity === 'critical' || this.severity === 'high';
});

export default mongoose.model('Incident', incidentSchema);
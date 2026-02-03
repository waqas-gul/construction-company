import mongoose from 'mongoose';

const siteSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Site name is required'],
        trim: true
    },
    projectId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: [true, 'Project ID is required']
    },
    address: {
        type: String,
        required: [true, 'Address is required']
    },
    geo: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true }
    },
    managerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    status: {
        type: String,
        enum: ['planning', 'active', 'suspended', 'completed'],
        default: 'planning'
    },
    progress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    assignedWorkers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    equipment: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Equipment'
    }],
    materials: [{
        materialId: { type: mongoose.Schema.Types.ObjectId, ref: 'Material' },
        quantity: Number,
        allocatedDate: Date,
        used: { type: Number, default: 0 }
    }],
    // Update the documents field in the site schema
    documents: [{
        public_id: { type: String, required: true },
        filename: String,
        originalName: String,
        url: { type: String, required: true },
        fileType: String,
        category: String,
        size: Number,
        uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        uploadedAt: { type: Date, default: Date.now }
    }],
    dailyLogs: [{
        date: Date,
        weather: String,
        temperature: {
            high: Number,
            low: Number
        },
        workCompleted: String,
        issues: String,
        safetyObservations: String,
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        createdAt: { type: Date, default: Date.now }
    }],
    notes: String,
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

siteSchema.index({ projectId: 1 });
siteSchema.index({ status: 1 });
siteSchema.index({ geo: '2dsphere' });

siteSchema.virtual('workerCount').get(function () {
    return this.assignedWorkers.length;
});

siteSchema.virtual('equipmentCount').get(function () {
    return this.equipment.length;
});

export default mongoose.model('Site', siteSchema);
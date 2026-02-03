import mongoose from 'mongoose';

const equipmentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Equipment name is required'],
        trim: true
    },
    type: {
        type: String,
        required: [true, 'Equipment type is required']
    },
    model: String,
    serialNumber: {
        type: String,
        unique: true,  // This automatically creates an index
        sparse: true
    },
    registrationNumber: String,
    status: {
        type: String,
        enum: ['available', 'in-use', 'maintenance', 'out-of-service', 'retired'],
        default: 'available'
    },
    locationSiteId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Site'
    },
    currentOperator: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    hoursUsed: {
        type: Number,
        default: 0,
        min: 0
    },
    lastMaintenance: Date,
    nextMaintenance: Date,
    purchaseDate: Date,
    purchasePrice: Number,
    vendor: String,
    specifications: mongoose.Schema.Types.Mixed,
    fuelType: String,
    fuelConsumption: Number,
    maintenance: [{
        date: { type: Date, required: true },
        type: {
            type: String,
            enum: ['preventive', 'corrective', 'inspection'],
            required: true
        },
        description: String,
        cost: Number,
        technician: String,
        nextServiceDate: Date,
        nextServiceHours: Number,
        partsReplaced: [{
            name: String,
            partNumber: String,
            cost: Number
        }],
        notes: String,
        performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    }],
    // Update the documents field in the equipment schema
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
    insurance: {
        provider: String,
        policyNumber: String,
        expiryDate: Date,
        coverageAmount: Number
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// REMOVE this duplicate index - serialNumber already has unique: true
// equipmentSchema.index({ serialNumber: 1 });  // ← COMMENT OUT OR DELETE THIS LINE

// Keep these indexes (they're not duplicates)
equipmentSchema.index({ type: 1 });
equipmentSchema.index({ status: 1 });
equipmentSchema.index({ locationSiteId: 1 });

equipmentSchema.virtual('maintenanceCost').get(function () {
    return this.maintenance.reduce((total, record) => total + (record.cost || 0), 0);
});

equipmentSchema.virtual('requiresMaintenance').get(function () {
    if (!this.nextMaintenance) return false;
    const today = new Date();
    const daysUntilMaintenance = (this.nextMaintenance - today) / (1000 * 60 * 60 * 24);
    return daysUntilMaintenance <= 7; // Within 7 days
});

equipmentSchema.virtual('utilizationRate').get(function () {
    // Assuming 8 hours per day as standard working hours
    const standardHours = 8 * 30; // 30 days
    return ((this.hoursUsed / standardHours) * 100).toFixed(2);
});

export default mongoose.model('Equipment', equipmentSchema);
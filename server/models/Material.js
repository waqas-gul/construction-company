import mongoose from 'mongoose';

const materialSchema = new mongoose.Schema({
    sku: {
        type: String,
        required: [true, 'SKU is required'],
        unique: true,  // This automatically creates an index
        uppercase: true,
        trim: true
    },
    name: {
        type: String,
        required: [true, 'Material name is required'],
        trim: true
    },
    description: String,
    category: {
        type: String,
        required: [true, 'Category is required']
    },
    unit: {
        type: String,
        required: [true, 'Unit is required']
    },
    stockLevel: {
        type: Number,
        default: 0,
        min: 0
    },
    reorderPoint: {
        type: Number,
        default: 0,
        min: 0
    },
    pricePerUnit: {
        type: Number,
        required: [true, 'Price per unit is required'],
        min: 0
    },
    supplierId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vendor'
    },
    minOrderQuantity: Number,
    leadTime: Number, // in days
    storageLocation: String,
    barcode: String,
    specifications: mongoose.Schema.Types.Mixed,
    usageHistory: [{
        projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
        siteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Site' },
        quantity: { type: Number, required: true },
        date: { type: Date, default: Date.now },
        issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        type: {
            type: String,
            enum: ['consumption', 'return', 'adjustment'],
            default: 'consumption'
        },
        notes: String
    }],
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// REMOVE this duplicate index - sku already has unique: true
// materialSchema.index({ sku: 1 });  // ← COMMENT OUT OR DELETE THIS LINE

// Keep these indexes (they're not duplicates)
materialSchema.index({ category: 1 });
materialSchema.index({ name: 'text', description: 'text' });

materialSchema.virtual('needsReorder').get(function () {
    return this.stockLevel <= this.reorderPoint;
});

materialSchema.virtual('totalValue').get(function () {
    return this.stockLevel * this.pricePerUnit;
});

materialSchema.virtual('monthlyUsage').get(function () {
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

    return this.usageHistory
        .filter(usage => usage.date >= oneMonthAgo && usage.type === 'consumption')
        .reduce((total, usage) => total + usage.quantity, 0);
});

export default mongoose.model('Material', materialSchema);
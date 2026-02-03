import mongoose from 'mongoose';

const purchaseOrderSchema = new mongoose.Schema({
    poNumber: {
        type: String,
        required: [true, 'PO number is required'],
        unique: true,  // This automatically creates an index
        uppercase: true,
        trim: true
    },
    supplierId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vendor',
        required: [true, 'Supplier is required']
    },
    projectId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: [true, 'Project is required']
    },
    siteId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Site'
    },
    items: [{
        materialId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Material',
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        },
        unitPrice: {
            type: Number,
            required: true,
            min: 0
        },
        description: String,
        receivedQuantity: { type: Number, default: 0 },
        unit: String
    }],
    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },
    status: {
        type: String,
        enum: ['draft', 'submitted', 'approved', 'ordered', 'received', 'cancelled', 'closed'],
        default: 'draft'
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    dates: {
        submitted: Date,
        approved: Date,
        ordered: Date,
        expectedDelivery: Date,
        received: Date,
        closed: Date
    },
    shippingAddress: {
        name: String,
        address: String,
        city: String,
        state: String,
        zipCode: String,
        country: String
    },
    terms: String,
    notes: String,
    attachments: [{
        filename: String,
        originalName: String,
        path: String,
        fileType: String,
        uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        uploadedAt: { type: Date, default: Date.now }
    }],
    grn: {
        number: String,
        date: Date,
        receivedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        notes: String,
        qualityCheck: {
            passed: Boolean,
            notes: String,
            checkedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
        }
    }
}, {
    timestamps: true
});

// REMOVE this duplicate index - poNumber already has unique: true
// purchaseOrderSchema.index({ poNumber: 1 });  // ← COMMENT OUT OR DELETE THIS LINE

// Keep these indexes (they're not duplicates)
purchaseOrderSchema.index({ supplierId: 1 });
purchaseOrderSchema.index({ projectId: 1 });
purchaseOrderSchema.index({ status: 1 });

purchaseOrderSchema.virtual('receivedAmount').get(function () {
    return this.items.reduce((total, item) =>
        total + (item.receivedQuantity * item.unitPrice), 0
    );
});

purchaseOrderSchema.virtual('isFullyReceived').get(function () {
    return this.items.every(item => item.receivedQuantity >= item.quantity);
});

purchaseOrderSchema.virtual('pendingAmount').get(function () {
    return this.totalAmount - this.receivedAmount;
});

purchaseOrderSchema.pre('save', function (next) {
    // Calculate total amount
    if (this.isModified('items')) {
        this.totalAmount = this.items.reduce((total, item) =>
            total + (item.quantity * item.unitPrice), 0
        );
    }
    next();
});

export default mongoose.model('PurchaseOrder', purchaseOrderSchema);
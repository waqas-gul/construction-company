import mongoose from 'mongoose';

const invoiceSchema = new mongoose.Schema({
    invoiceNumber: {
        type: String,
        required: [true, 'Invoice number is required'],
        unique: true,  // This automatically creates an index
        trim: true
    },
    projectId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: [true, 'Project is required']
    },
    vendorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vendor'
    },
    type: {
        type: String,
        enum: ['client', 'vendor', 'expense'],
        required: true
    },
    amount: {
        type: Number,
        required: [true, 'Amount is required'],
        min: 0
    },
    taxAmount: {
        type: Number,
        default: 0
    },
    totalAmount: {
        type: Number,
        required: true
    },
    currency: {
        type: String,
        default: 'USD'
    },
    dueDate: {
        type: Date,
        required: [true, 'Due date is required']
    },
    issueDate: {
        type: Date,
        default: Date.now
    },
    status: {
        type: String,
        enum: ['draft', 'sent', 'paid', 'overdue', 'cancelled'],
        default: 'draft'
    },
    items: [{
        description: String,
        quantity: Number,
        unitPrice: Number,
        amount: Number
    }],
    paymentTerms: String,
    notes: String,
    attachments: [{
        filename: String,
        originalName: String,
        path: String,
        fileType: String,
        uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        uploadedAt: { type: Date, default: Date.now }
    }],
    payments: [{
        date: Date,
        amount: Number,
        method: {
            type: String,
            enum: ['cash', 'check', 'bank-transfer', 'credit-card']
        },
        reference: String,
        notes: String,
        recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    }],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// REMOVE this duplicate index - invoiceNumber already has unique: true
// invoiceSchema.index({ invoiceNumber: 1 });  // ← COMMENT OUT OR DELETE THIS LINE

// Keep these indexes (they're not duplicates)
invoiceSchema.index({ projectId: 1 });
invoiceSchema.index({ status: 1 });
invoiceSchema.index({ dueDate: 1 });

invoiceSchema.virtual('paidAmount').get(function () {
    return this.payments.reduce((total, payment) => total + payment.amount, 0);
});

invoiceSchema.virtual('balanceDue').get(function () {
    return this.totalAmount - this.paidAmount;
});

invoiceSchema.virtual('isOverdue').get(function () {
    if (this.status === 'paid' || this.status === 'cancelled') return false;
    const today = new Date();
    return today > this.dueDate;
});

invoiceSchema.virtual('daysOverdue').get(function () {
    if (!this.isOverdue) return 0;
    const today = new Date();
    return Math.ceil((today - this.dueDate) / (1000 * 60 * 60 * 24));
});

invoiceSchema.pre('save', function (next) {
    // Calculate total amount
    if (this.isModified('amount') || this.isModified('taxAmount')) {
        this.totalAmount = this.amount + this.taxAmount;
    }

    // Update status to overdue if due date passed
    if (this.isOverdue && this.status !== 'paid' && this.status !== 'cancelled') {
        this.status = 'overdue';
    }

    next();
});

export default mongoose.model('Invoice', invoiceSchema);
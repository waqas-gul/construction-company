import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Project name is required'],
        trim: true,
        maxLength: [100, 'Project name cannot exceed 100 characters']
    },
    description: {
        type: String,
        maxLength: [1000, 'Description cannot exceed 1000 characters']
    },
    client: {
        type: String,
        required: [true, 'Client name is required'],
        trim: true
    },
    clientContact: {
        email: {
            type: String,
            lowercase: true,
            match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
        },
        phone: {
            type: String,
            trim: true
        }
    },
    startDate: {
        type: Date,
        required: [true, 'Start date is required']
    },
    endDate: {
        type: Date,
        required: [true, 'End date is required']
    },
    status: {
        type: String,
        enum: {
            values: ['planning', 'active', 'on-hold', 'completed', 'cancelled'],
            message: 'Status must be one of: planning, active, on-hold, completed, cancelled'
        },
        default: 'planning'
    },
    budget: {
        total: {
            type: Number,
            required: [true, 'Total budget is required'],
            min: [0, 'Budget cannot be negative'],
            set: v => parseFloat(v.toFixed(2))
        },
        spent: {
            type: Number,
            default: 0,
            min: [0, 'Spent amount cannot be negative'],
            set: v => parseFloat(v.toFixed(2))
        },
        contingency: {
            type: Number,
            default: 0,
            min: [0, 'Contingency cannot be negative'],
            set: v => parseFloat(v.toFixed(2))
        },
        currency: {
            type: String,
            default: 'USD',
            enum: ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD'],
            uppercase: true
        }
    },
    managers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'At least one project manager is required']
    }],
    sites: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Site'
    }],
    workers: [{
        worker: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        startDate: {
            type: Date,
            default: Date.now
        },
        isActive: {
            type: Boolean,
            default: true
        }
    }],
    milestones: [{
        title: {
            type: String,
            required: true,
            trim: true,
            maxLength: [100, 'Milestone title cannot exceed 100 characters']
        },
        description: {
            type: String,
            maxLength: [500, 'Milestone description cannot exceed 500 characters']
        },
        startDate: {
            type: Date,
            required: true
        },
        endDate: {
            type: Date,
            required: true
        },
        status: {
            type: String,
            enum: ['pending', 'in-progress', 'completed', 'delayed'],
            default: 'pending'
        },
        completionDate: Date,
        dependencies: [{
            type: String,
            trim: true
        }],
        progress: {
            type: Number,
            default: 0,
            min: 0,
            max: 100,
        },
        weightage: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        }
    }],
    attachments: [{
        public_id: {
            type: String,
            required: true
        },
        filename: {
            type: String,
            required: true
        },
        originalName: {
            type: String,
            required: true
        },
        url: {
            type: String,
            required: true
        },
        fileType: {
            type: String,
            required: true
        },
        size: {
            type: Number,
            required: true,
            min: 0
        },
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        uploadedAt: {
            type: Date,
            default: Date.now
        },
        category: {
            type: String,
            enum: ['document', 'image', 'contract', 'report', 'other'],
            default: 'document'
        }
    }],
    progress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
        set: v => Math.round(v)
    },
    location: {
        address: {
            type: String,
            trim: true
        },
        city: {
            type: String,
            trim: true
        },
        state: {
            type: String,
            trim: true
        },
        country: {
            type: String,
            trim: true
        },
        coordinates: {
            lat: {
                type: Number,
                min: -90,
                max: 90
            },
            lng: {
                type: Number,
                min: -180,
                max: 180
            }
        }
    },
    projectType: {
        type: String,
        enum: [
            'construction',
            'software-development',
            'marketing',
            'research',
            'consulting',
            'event',
            'manufacturing',
            'infrastructure',
            'other'
        ],
        default: 'other'
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        default: 'medium'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Compound indexes for better query performance
projectSchema.index({ name: 1 });
projectSchema.index({ status: 1, isActive: 1 });
projectSchema.index({ client: 1 });
projectSchema.index({ startDate: 1, endDate: 1 });
projectSchema.index({ managers: 1 });
projectSchema.index({ 'workers.worker': 1 });
projectSchema.index({ createdAt: -1 });

// Text search index
projectSchema.index({
    name: 'text',
    description: 'text',
    client: 'text'
});

// Virtual fields
projectSchema.virtual('daysRemaining').get(function () {
    if (!this.endDate) return null;
    const today = new Date();
    const end = new Date(this.endDate);
    const diffTime = end - today;
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
});

projectSchema.virtual('daysElapsed').get(function () {
    if (!this.startDate) return 0;
    const today = new Date();
    const start = new Date(this.startDate);
    const diffTime = today - start;
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
});

projectSchema.virtual('totalDuration').get(function () {
    if (!this.startDate || !this.endDate) return 0;
    const diffTime = this.endDate - this.startDate;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

projectSchema.virtual('budgetRemaining').get(function () {
    return parseFloat((this.budget.total - this.budget.spent).toFixed(2));
});

projectSchema.virtual('budgetUtilization').get(function () {
    if (this.budget.total === 0) return 0;
    return parseFloat(((this.budget.spent / this.budget.total) * 100).toFixed(2));
});

projectSchema.virtual('isOverBudget').get(function () {
    return this.budget.spent > this.budget.total;
});

projectSchema.virtual('totalBudgetWithContingency').get(function () {
    return parseFloat((this.budget.total + this.budget.contingency).toFixed(2));
});

projectSchema.virtual('isDelayed').get(function () {
    if (this.status === 'completed' || this.status === 'cancelled') return false;
    const today = new Date();
    return today > this.endDate && this.progress < 100;
});

// Instance methods
projectSchema.methods.updateProgress = function () {
    if (this.milestones.length === 0) {
        this.progress = 0;
        return;
    }

    const totalWeightage = this.milestones.reduce((sum, milestone) => sum + (milestone.weightage || 0), 0);

    if (totalWeightage === 0) {
        const completedCount = this.milestones.filter(m => m.status === 'completed').length;
        this.progress = Math.round((completedCount / this.milestones.length) * 100);
    } else {
        const weightedProgress = this.milestones.reduce((sum, milestone) => {
            const milestoneProgress = milestone.status === 'completed' ? 100 : milestone.progress;
            return sum + (milestoneProgress * (milestone.weightage || 0) / 100);
        }, 0);

        this.progress = Math.round(weightedProgress);
    }
};

projectSchema.methods.addWorker = function (workerId, startDate = new Date()) {
    const existingWorker = this.workers.find(worker =>
        worker.worker.toString() === workerId.toString() && worker.isActive
    );

    if (existingWorker) {
        throw new Error('Worker is already assigned to this project');
    }

    this.workers.push({
        worker: workerId,
        startDate,
        isActive: true
    });
};

projectSchema.methods.deactivateWorker = function (workerId) {
    const worker = this.workers.find(w =>
        w.worker.toString() === workerId.toString() && w.isActive
    );

    if (worker) {
        worker.isActive = false;
    }
};

// Static methods
projectSchema.statics.findByStatus = function (status) {
    return this.find({ status, isActive: true }).populate('managers', 'name email');
};

projectSchema.statics.findByClient = function (clientName) {
    return this.find({
        client: new RegExp(clientName, 'i'),
        isActive: true
    });
};

projectSchema.statics.getOverdueProjects = function () {
    const today = new Date();
    return this.find({
        endDate: { $lt: today },
        status: { $in: ['planning', 'active'] },
        isActive: true
    });
};

// Middleware
projectSchema.pre('save', function (next) {
    if (this.managers.length === 0) {
        next(new Error('At least one project manager is required'));
        return;
    }

    if (this.startDate && this.endDate && this.startDate > this.endDate) {
        next(new Error('End date must be after start date'));
        return;
    }

    next();
});

projectSchema.pre('find', function (next) {
    this.where({ isActive: true });
    next();
});

export default mongoose.model('Project', projectSchema);
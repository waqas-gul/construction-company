import mongoose from 'mongoose';

const timesheetSchema = new mongoose.Schema({
    workerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Worker ID is required']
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
    date: {
        type: Date,
        required: [true, 'Date is required']
    },
    hours: {
        type: Number,
        required: [true, 'Hours are required'],
        min: 0,
        max: 24
    },
    overtime: {
        type: Number,
        default: 0,
        min: 0
    },
    tasks: [{
        description: String,
        hours: Number,
        completed: { type: Boolean, default: false }
    }],
    notes: String,
    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'paid'],
        default: 'pending'
    },
    hourlyRate: {
        type: Number,
        required: [true, 'Hourly rate is required']
    },
    breakTime: {
        type: Number,
        default: 0
    },
    startTime: Date,
    endTime: Date,
    location: {
        type: {
            type: String,
            enum: ['Point'],
            default: 'Point'
        },
        coordinates: {
            type: [Number],
            default: [0, 0]
        }
    }
}, {
    timestamps: true
});

timesheetSchema.index({ workerId: 1, date: 1 });
timesheetSchema.index({ projectId: 1 });
timesheetSchema.index({ siteId: 1 });
timesheetSchema.index({ status: 1 });
timesheetSchema.index({ location: '2dsphere' });

timesheetSchema.virtual('regularHours').get(function () {
    return Math.min(this.hours, 8);
});

timesheetSchema.virtual('overtimeHours').get(function () {
    const regularOvertime = Math.max(this.hours - 8, 0);
    return regularOvertime + this.overtime;
});

timesheetSchema.virtual('totalPay').get(function () {
    const regularPay = this.regularHours * this.hourlyRate;
    const overtimePay = this.overtimeHours * this.hourlyRate * 1.5;
    return regularPay + overtimePay;
});

timesheetSchema.virtual('isWeekend').get(function () {
    const day = this.date.getDay();
    return day === 0 || day === 6; // 0 is Sunday, 6 is Saturday
});

export default mongoose.model('Timesheet', timesheetSchema);
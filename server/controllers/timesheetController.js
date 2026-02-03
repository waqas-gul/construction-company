import Timesheet from '../models/Timesheet.js';

// @desc    Get all timesheets
// @route   GET /api/timesheets
// @access  Private
export const getTimesheets = async (req, res) => {
    try {
        const { workerId, projectId, siteId, status, startDate, endDate, page = 1, limit = 10 } = req.query;

        const query = {};

        // Role-based filtering
        if (req.user.role === 'worker') {
            query.workerId = req.user.id;
        } else if (['foreman', 'engineer'].includes(req.user.role)) {
            // Can see timesheets for their sites
        } else if (req.user.role === 'manager') {
            // Can see timesheets for their projects
        }

        if (workerId) query.workerId = workerId;
        if (projectId) query.projectId = projectId;
        if (siteId) query.siteId = siteId;
        if (status && status !== 'all') query.status = status;

        if (startDate && endDate) {
            query.date = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        const timesheets = await Timesheet.find(query)
            .populate('workerId', 'name role')
            .populate('projectId', 'name code')
            .populate('siteId', 'name')
            .populate('approvedBy', 'name')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ date: -1 });

        const total = await Timesheet.countDocuments(query);

        res.json({
            success: true,
            data: timesheets,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalItems: total,
                itemsPerPage: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get timesheets error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching timesheets',
            error: error.message
        });
    }
};

// @desc    Get single timesheet
// @route   GET /api/timesheets/:id
// @access  Private
export const getTimesheet = async (req, res) => {
    try {
        const timesheet = await Timesheet.findById(req.params.id)
            .populate('workerId', 'name email role hourlyRate')
            .populate('projectId', 'name code client')
            .populate('siteId', 'name address')
            .populate('approvedBy', 'name');

        if (!timesheet) {
            return res.status(404).json({
                success: false,
                message: 'Timesheet not found'
            });
        }

        res.json({
            success: true,
            data: timesheet
        });
    } catch (error) {
        console.error('Get timesheet error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching timesheet',
            error: error.message
        });
    }
};

// @desc    Create timesheet
// @route   POST /api/timesheets
// @access  Private
export const createTimesheet = async (req, res) => {
    try {
        // Workers can only create their own timesheets
        if (req.user.role === 'worker') {
            req.body.workerId = req.user.id;
        }

        const timesheet = await Timesheet.create(req.body);

        res.status(201).json({
            success: true,
            data: timesheet,
            message: 'Timesheet created successfully'
        });
    } catch (error) {
        console.error('Create timesheet error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating timesheet',
            error: error.message
        });
    }
};

// @desc    Update timesheet
// @route   PUT /api/timesheets/:id
// @access  Private
export const updateTimesheet = async (req, res) => {
    try {
        const timesheet = await Timesheet.findById(req.params.id);

        if (!timesheet) {
            return res.status(404).json({
                success: false,
                message: 'Timesheet not found'
            });
        }

        // Workers can only update their own pending timesheets
        if (req.user.role === 'worker' && timesheet.workerId.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        const updatedTimesheet = await Timesheet.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            data: updatedTimesheet,
            message: 'Timesheet updated successfully'
        });
    } catch (error) {
        console.error('Update timesheet error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating timesheet',
            error: error.message
        });
    }
};

// @desc    Delete timesheet
// @route   DELETE /api/timesheets/:id
// @access  Private
export const deleteTimesheet = async (req, res) => {
    try {
        const timesheet = await Timesheet.findById(req.params.id);

        if (!timesheet) {
            return res.status(404).json({
                success: false,
                message: 'Timesheet not found'
            });
        }

        // Workers can only delete their own pending timesheets
        if (req.user.role === 'worker' &&
            (timesheet.workerId.toString() !== req.user.id || timesheet.status !== 'pending')) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        await Timesheet.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Timesheet deleted successfully'
        });
    } catch (error) {
        console.error('Delete timesheet error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting timesheet',
            error: error.message
        });
    }
};

// @desc    Approve timesheet
// @route   PUT /api/timesheets/:id/approve
// @access  Private/Admin/Manager/Foreman
export const approveTimesheet = async (req, res) => {
    try {
        const timesheet = await Timesheet.findById(req.params.id);

        if (!timesheet) {
            return res.status(404).json({
                success: false,
                message: 'Timesheet not found'
            });
        }

        timesheet.status = 'approved';
        timesheet.approvedBy = req.user.id;
        await timesheet.save();

        res.json({
            success: true,
            data: timesheet,
            message: 'Timesheet approved successfully'
        });
    } catch (error) {
        console.error('Approve timesheet error:', error);
        res.status(500).json({
            success: false,
            message: 'Error approving timesheet',
            error: error.message
        });
    }
};
import Incident from '../models/Incident.js';
import CloudinaryService from '../services/cloudinary.js';

// @desc    Get all incidents
// @route   GET /api/incidents
// @access  Private
export const getIncidents = async (req, res) => {
    try {
        const { severity, status, projectId, siteId, page = 1, limit = 10 } = req.query;

        const query = {};

        if (severity && severity !== 'all') {
            query.severity = severity;
        }

        if (status && status !== 'all') {
            query.status = status;
        }

        if (projectId) {
            query.projectId = projectId;
        }

        if (siteId) {
            query.siteId = siteId;
        }

        // Role-based filtering
        if (['engineer', 'foreman', 'worker'].includes(req.user.role)) {
            query.$or = [
                { reportedBy: req.user.id },
                { assignedTo: req.user.id },
                { siteId: { $in: await getUsersSites(req.user.id) } }
            ];
        }

        const incidents = await Incident.find(query)
            .populate('siteId', 'name projectId')
            .populate('projectId', 'name code')
            .populate('reportedBy', 'name email')
            .populate('assignedTo', 'name email')
            .populate('investigation.investigator', 'name')
            .populate('personsInvolved.person', 'name role')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ date: -1 });

        const total = await Incident.countDocuments(query);

        res.json({
            success: true,
            data: incidents,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalItems: total,
                itemsPerPage: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get incidents error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching incidents',
            error: error.message
        });
    }
};

// @desc    Get single incident
// @route   GET /api/incidents/:id
// @access  Private
export const getIncident = async (req, res) => {
    try {
        const incident = await Incident.findById(req.params.id)
            .populate('siteId', 'name address projectId')
            .populate('projectId', 'name code client')
            .populate('reportedBy', 'name email phone')
            .populate('assignedTo', 'name email phone')
            .populate('investigation.investigator', 'name email')
            .populate('personsInvolved.person', 'name email phone role')
            .populate('attachments.uploadedBy', 'name');

        if (!incident) {
            return res.status(404).json({
                success: false,
                message: 'Incident not found'
            });
        }

        res.json({
            success: true,
            data: incident
        });
    } catch (error) {
        console.error('Get incident error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching incident',
            error: error.message
        });
    }
};

// @desc    Create incident
// @route   POST /api/incidents
// @access  Private
export const createIncident = async (req, res) => {
    try {
        const incidentData = {
            ...req.body,
            reportedBy: req.user.id
        };

        const incident = await Incident.create(incidentData);

        res.status(201).json({
            success: true,
            data: incident,
            message: 'Incident reported successfully'
        });
    } catch (error) {
        console.error('Create incident error:', error);
        res.status(500).json({
            success: false,
            message: 'Error reporting incident',
            error: error.message
        });
    }
};

// @desc    Update incident
// @route   PUT /api/incidents/:id
// @access  Private
export const updateIncident = async (req, res) => {
    try {
        const incident = await Incident.findById(req.params.id);

        if (!incident) {
            return res.status(404).json({
                success: false,
                message: 'Incident not found'
            });
        }

        // Check access
        if (!hasIncidentAccess(req.user, incident)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        const updatedIncident = await Incident.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            data: updatedIncident,
            message: 'Incident updated successfully'
        });
    } catch (error) {
        console.error('Update incident error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating incident',
            error: error.message
        });
    }
};

// @desc    Delete incident
// @route   DELETE /api/incidents/:id
// @access  Private/Admin/Manager
export const deleteIncident = async (req, res) => {
    try {
        const incident = await Incident.findByIdAndDelete(req.params.id);

        if (!incident) {
            return res.status(404).json({
                success: false,
                message: 'Incident not found'
            });
        }

        res.json({
            success: true,
            message: 'Incident deleted successfully'
        });
    } catch (error) {
        console.error('Delete incident error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting incident',
            error: error.message
        });
    }
};

// @desc    Add incident attachment
// @route   POST /api/incidents/:id/attachments
// @access  Private
export const addIncidentAttachment = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const incident = await Incident.findById(req.params.id);

        if (!incident) {
            return res.status(404).json({
                success: false,
                message: 'Incident not found'
            });
        }

        // Check access
        if (!hasIncidentAccess(req.user, incident)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        // Upload to Cloudinary
        const folder = `construction-dashboard/incidents/${incident._id}/attachments`;
        const result = await CloudinaryService.uploadFile(req.file, folder);

        const attachment = {
            public_id: result.public_id,
            filename: result.url.split('/').pop(),
            originalName: req.file.originalname,
            url: result.url,
            fileType: req.file.mimetype,
            uploadedBy: req.user.id,
            uploadedAt: new Date(),
            size: result.bytes
        };

        incident.attachments.push(attachment);
        await incident.save();

        res.json({
            success: true,
            data: attachment,
            message: 'Attachment added successfully'
        });

    } catch (error) {
        console.error('Add incident attachment error:', error);
        res.status(500).json({
            success: false,
            message: 'Error adding attachment',
            error: error.message
        });
    }
};

// Helper functions
const hasIncidentAccess = (user, incident) => {
    if (user.role === 'admin') return true;
    if (user.role === 'manager') return true;
    if (incident.reportedBy.toString() === user.id) return true;
    if (incident.assignedTo && incident.assignedTo.toString() === user.id) return true;
    return false;
};

const getUsersSites = async (userId) => {
    // This would typically query the database for sites the user is assigned to
    // For now, return empty array
    return [];
};
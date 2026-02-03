import Site from '../models/Site.js';
import CloudinaryService from '../services/cloudinary.js';

// @desc    Get all sites
// @route   GET /api/sites
// @access  Private
export const getSites = async (req, res) => {
    try {
        const { projectId, status, page = 1, limit = 10 } = req.query;

        const query = {};

        if (projectId) {
            query.projectId = projectId;
        }

        if (status && status !== 'all') {
            query.status = status;
        }

        // Role-based filtering
        if (['engineer', 'foreman', 'worker'].includes(req.user.role)) {
            query.assignedWorkers = req.user.id;
        }

        const sites = await Site.find(query)
            .populate('projectId', 'name code')
            .populate('managerId', 'name email')
            .populate('assignedWorkers', 'name role')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 });

        const total = await Site.countDocuments(query);

        res.json({
            success: true,
            data: sites,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalItems: total,
                itemsPerPage: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get sites error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching sites',
            error: error.message
        });
    }
};

// @desc    Get single site
// @route   GET /api/sites/:id
// @access  Private
export const getSite = async (req, res) => {
    try {
        const site = await Site.findById(req.params.id)
            .populate('projectId', 'name code client')
            .populate('managerId', 'name email phone')
            .populate('assignedWorkers', 'name email role')
            .populate('equipment', 'name type status')
            .populate('documents.uploadedBy', 'name');

        if (!site) {
            return res.status(404).json({
                success: false,
                message: 'Site not found'
            });
        }

        res.json({
            success: true,
            data: site
        });
    } catch (error) {
        console.error('Get site error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching site',
            error: error.message
        });
    }
};

// @desc    Create site
// @route   POST /api/sites
// @access  Private/Admin/Manager
export const createSite = async (req, res) => {
    try {
        const site = await Site.create(req.body);

        res.status(201).json({
            success: true,
            data: site,
            message: 'Site created successfully'
        });
    } catch (error) {
        console.error('Create site error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating site',
            error: error.message
        });
    }
};

// @desc    Update site
// @route   PUT /api/sites/:id
// @access  Private/Admin/Manager
export const updateSite = async (req, res) => {
    try {
        const site = await Site.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('projectId', 'name code');

        if (!site) {
            return res.status(404).json({
                success: false,
                message: 'Site not found'
            });
        }

        res.json({
            success: true,
            data: site,
            message: 'Site updated successfully'
        });
    } catch (error) {
        console.error('Update site error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating site',
            error: error.message
        });
    }
};

// @desc    Delete site
// @route   DELETE /api/sites/:id
// @access  Private/Admin
export const deleteSite = async (req, res) => {
    try {
        const site = await Site.findByIdAndDelete(req.params.id);

        if (!site) {
            return res.status(404).json({
                success: false,
                message: 'Site not found'
            });
        }

        res.json({
            success: true,
            message: 'Site deleted successfully'
        });
    } catch (error) {
        console.error('Delete site error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting site',
            error: error.message
        });
    }
};

// @desc    Add document to site
// @route   POST /api/sites/:id/documents
// @access  Private/Admin/Manager/Engineer
export const addSiteDocument = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const site = await Site.findById(req.params.id);

        if (!site) {
            return res.status(404).json({
                success: false,
                message: 'Site not found'
            });
        }

        // Upload to Cloudinary
        const folder = `construction-dashboard/sites/${site._id}/documents`;
        const result = await CloudinaryService.uploadFile(req.file, folder);

        const document = {
            public_id: result.public_id,
            filename: result.url.split('/').pop(),
            originalName: req.file.originalname,
            url: result.url,
            fileType: req.file.mimetype,
            uploadedBy: req.user.id,
            uploadedAt: new Date(),
            size: result.bytes
        };

        site.documents.push(document);
        await site.save();

        res.json({
            success: true,
            data: document,
            message: 'Document added successfully'
        });

    } catch (error) {
        console.error('Add site document error:', error);
        res.status(500).json({
            success: false,
            message: 'Error adding document',
            error: error.message
        });
    }
};

// @desc    Delete site document
// @route   DELETE /api/sites/:id/documents/:documentId
// @access  Private/Admin/Manager
export const deleteSiteDocument = async (req, res) => {
    try {
        const { id, documentId } = req.params;

        const site = await Site.findById(id);

        if (!site) {
            return res.status(404).json({
                success: false,
                message: 'Site not found'
            });
        }

        const document = site.documents.id(documentId);
        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document not found'
            });
        }

        // Delete from Cloudinary
        await CloudinaryService.deleteFile(document.public_id);

        // Remove from site
        site.documents.pull(documentId);
        await site.save();

        res.json({
            success: true,
            message: 'Document deleted successfully'
        });

    } catch (error) {
        console.error('Delete site document error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting document',
            error: error.message
        });
    }
};
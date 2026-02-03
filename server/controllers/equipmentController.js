import Equipment from '../models/Equipment.js';
import CloudinaryService from '../services/cloudinary.js';

// @desc    Get all equipment
// @route   GET /api/equipment
// @access  Private
export const getEquipment = async (req, res) => {
    try {
        const { type, status, page = 1, limit = 10, search } = req.query;

        const query = {};

        if (type && type !== 'all') {
            query.type = type;
        }

        if (status && status !== 'all') {
            query.status = status;
        }

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { model: { $regex: search, $options: 'i' } },
                { serialNumber: { $regex: search, $options: 'i' } }
            ];
        }

        const equipment = await Equipment.find(query)
            .populate('locationSiteId', 'name projectId')
            .populate('currentOperator', 'name')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ name: 1 });

        const total = await Equipment.countDocuments(query);

        res.json({
            success: true,
            data: equipment,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalItems: total,
                itemsPerPage: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get equipment error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching equipment',
            error: error.message
        });
    }
};

// @desc    Get single equipment item
// @route   GET /api/equipment/:id
// @access  Private
export const getEquipmentItem = async (req, res) => {
    try {
        const equipment = await Equipment.findById(req.params.id)
            .populate('locationSiteId', 'name projectId address')
            .populate('currentOperator', 'name email phone')
            .populate('maintenance.performedBy', 'name')
            .populate('documents.uploadedBy', 'name');

        if (!equipment) {
            return res.status(404).json({
                success: false,
                message: 'Equipment not found'
            });
        }

        res.json({
            success: true,
            data: equipment
        });
    } catch (error) {
        console.error('Get equipment item error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching equipment',
            error: error.message
        });
    }
};

// @desc    Create equipment
// @route   POST /api/equipment
// @access  Private/Admin/Manager
export const createEquipment = async (req, res) => {
    try {
        const equipment = await Equipment.create(req.body);

        res.status(201).json({
            success: true,
            data: equipment,
            message: 'Equipment created successfully'
        });
    } catch (error) {
        console.error('Create equipment error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating equipment',
            error: error.message
        });
    }
};

// @desc    Update equipment
// @route   PUT /api/equipment/:id
// @access  Private/Admin/Manager
export const updateEquipment = async (req, res) => {
    try {
        const equipment = await Equipment.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!equipment) {
            return res.status(404).json({
                success: false,
                message: 'Equipment not found'
            });
        }

        res.json({
            success: true,
            data: equipment,
            message: 'Equipment updated successfully'
        });
    } catch (error) {
        console.error('Update equipment error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating equipment',
            error: error.message
        });
    }
};

// @desc    Delete equipment
// @route   DELETE /api/equipment/:id
// @access  Private/Admin
export const deleteEquipment = async (req, res) => {
    try {
        const equipment = await Equipment.findByIdAndDelete(req.params.id);

        if (!equipment) {
            return res.status(404).json({
                success: false,
                message: 'Equipment not found'
            });
        }

        res.json({
            success: true,
            message: 'Equipment deleted successfully'
        });
    } catch (error) {
        console.error('Delete equipment error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting equipment',
            error: error.message
        });
    }
};

// @desc    Add maintenance record
// @route   POST /api/equipment/:id/maintenance
// @access  Private/Admin/Manager
export const addMaintenance = async (req, res) => {
    try {
        const equipment = await Equipment.findById(req.params.id);

        if (!equipment) {
            return res.status(404).json({
                success: false,
                message: 'Equipment not found'
            });
        }

        const maintenanceRecord = {
            ...req.body,
            performedBy: req.user.id,
            date: new Date()
        };

        equipment.maintenance.push(maintenanceRecord);

        // Update last maintenance date
        equipment.lastMaintenance = new Date();

        if (req.body.nextServiceDate) {
            equipment.nextMaintenance = new Date(req.body.nextServiceDate);
        }

        await equipment.save();

        res.json({
            success: true,
            data: equipment,
            message: 'Maintenance record added successfully'
        });
    } catch (error) {
        console.error('Add maintenance error:', error);
        res.status(500).json({
            success: false,
            message: 'Error adding maintenance record',
            error: error.message
        });
    }
};

// @desc    Add equipment document
// @route   POST /api/equipment/:id/documents
// @access  Private/Admin/Manager
export const addEquipmentDocument = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const equipment = await Equipment.findById(req.params.id);

        if (!equipment) {
            return res.status(404).json({
                success: false,
                message: 'Equipment not found'
            });
        }

        // Upload to Cloudinary
        const folder = `construction-dashboard/equipment/${equipment._id}/documents`;
        const result = await CloudinaryService.uploadFile(req.file, folder);

        const document = {
            public_id: result.public_id,
            filename: result.url.split('/').pop(),
            originalName: req.file.originalname,
            url: result.url,
            fileType: req.file.mimetype,
            category: req.body.category || 'general',
            uploadedBy: req.user.id,
            uploadedAt: new Date(),
            size: result.bytes
        };

        equipment.documents.push(document);
        await equipment.save();

        res.json({
            success: true,
            data: document,
            message: 'Document added successfully'
        });

    } catch (error) {
        console.error('Add equipment document error:', error);
        res.status(500).json({
            success: false,
            message: 'Error adding document',
            error: error.message
        });
    }
};
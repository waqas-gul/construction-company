import Material from '../models/Material.js';

// @desc    Get all materials
// @route   GET /api/materials
// @access  Private
export const getMaterials = async (req, res) => {
    try {
        const { category, lowStock, page = 1, limit = 10, search } = req.query;

        const query = {};

        if (category && category !== 'all') {
            query.category = category;
        }

        if (lowStock === 'true') {
            query.$expr = { $lte: ['$stockLevel', '$reorderPoint'] };
        }

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { sku: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        const materials = await Material.find(query)
            .populate('supplierId', 'name contact')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ name: 1 });

        const total = await Material.countDocuments(query);

        res.json({
            success: true,
            data: materials,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalItems: total,
                itemsPerPage: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get materials error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching materials',
            error: error.message
        });
    }
};

// @desc    Get single material
// @route   GET /api/materials/:id
// @access  Private
export const getMaterial = async (req, res) => {
    try {
        const material = await Material.findById(req.params.id)
            .populate('supplierId')
            .populate('usageHistory.projectId', 'name code')
            .populate('usageHistory.siteId', 'name')
            .populate('usageHistory.issuedBy', 'name');

        if (!material) {
            return res.status(404).json({
                success: false,
                message: 'Material not found'
            });
        }

        res.json({
            success: true,
            data: material
        });
    } catch (error) {
        console.error('Get material error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching material',
            error: error.message
        });
    }
};

// @desc    Create material
// @route   POST /api/materials
// @access  Private/Admin/Manager/Procurement
export const createMaterial = async (req, res) => {
    try {
        const material = await Material.create(req.body);

        res.status(201).json({
            success: true,
            data: material,
            message: 'Material created successfully'
        });
    } catch (error) {
        console.error('Create material error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating material',
            error: error.message
        });
    }
};

// @desc    Update material
// @route   PUT /api/materials/:id
// @access  Private/Admin/Manager/Procurement
export const updateMaterial = async (req, res) => {
    try {
        const material = await Material.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!material) {
            return res.status(404).json({
                success: false,
                message: 'Material not found'
            });
        }

        res.json({
            success: true,
            data: material,
            message: 'Material updated successfully'
        });
    } catch (error) {
        console.error('Update material error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating material',
            error: error.message
        });
    }
};

// @desc    Delete material
// @route   DELETE /api/materials/:id
// @access  Private/Admin/Procurement
export const deleteMaterial = async (req, res) => {
    try {
        const material = await Material.findByIdAndDelete(req.params.id);

        if (!material) {
            return res.status(404).json({
                success: false,
                message: 'Material not found'
            });
        }

        res.json({
            success: true,
            message: 'Material deleted successfully'
        });
    } catch (error) {
        console.error('Delete material error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting material',
            error: error.message
        });
    }
};

// @desc    Consume material
// @route   POST /api/materials/:id/consume
// @access  Private/Admin/Manager/Engineer
export const consumeMaterial = async (req, res) => {
    try {
        const { quantity, projectId, siteId, notes } = req.body;

        const material = await Material.findById(req.params.id);

        if (!material) {
            return res.status(404).json({
                success: false,
                message: 'Material not found'
            });
        }

        if (material.stockLevel < quantity) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient stock'
            });
        }

        // Update stock level
        material.stockLevel -= quantity;

        // Add to usage history
        material.usageHistory.push({
            projectId,
            siteId,
            quantity,
            date: new Date(),
            issuedBy: req.user.id,
            type: 'consumption',
            notes
        });

        await material.save();

        res.json({
            success: true,
            data: material,
            message: 'Material consumed successfully'
        });
    } catch (error) {
        console.error('Consume material error:', error);
        res.status(500).json({
            success: false,
            message: 'Error consuming material',
            error: error.message
        });
    }
};
import Vendor from '../models/Vendor.js';

// @desc    Get all vendors
// @route   GET /api/vendors
// @access  Private
export const getVendors = async (req, res) => {
    try {
        const { type, page = 1, limit = 10, search } = req.query;

        const query = {};

        if (type && type !== 'all') {
            query.type = type;
        }

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { 'contact.person': { $regex: search, $options: 'i' } },
                { 'contact.email': { $regex: search, $options: 'i' } }
            ];
        }

        const vendors = await Vendor.find(query)
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ name: 1 });

        const total = await Vendor.countDocuments(query);

        res.json({
            success: true,
            data: vendors,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalItems: total,
                itemsPerPage: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get vendors error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching vendors',
            error: error.message
        });
    }
};

// @desc    Get single vendor
// @route   GET /api/vendors/:id
// @access  Private
export const getVendor = async (req, res) => {
    try {
        const vendor = await Vendor.findById(req.params.id);

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found'
            });
        }

        res.json({
            success: true,
            data: vendor
        });
    } catch (error) {
        console.error('Get vendor error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching vendor',
            error: error.message
        });
    }
};

// @desc    Create vendor
// @route   POST /api/vendors
// @access  Private/Admin/Manager/Procurement
export const createVendor = async (req, res) => {
    try {
        const vendor = await Vendor.create(req.body);

        res.status(201).json({
            success: true,
            data: vendor,
            message: 'Vendor created successfully'
        });
    } catch (error) {
        console.error('Create vendor error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating vendor',
            error: error.message
        });
    }
};

// @desc    Update vendor
// @route   PUT /api/vendors/:id
// @access  Private/Admin/Manager/Procurement
export const updateVendor = async (req, res) => {
    try {
        const vendor = await Vendor.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found'
            });
        }

        res.json({
            success: true,
            data: vendor,
            message: 'Vendor updated successfully'
        });
    } catch (error) {
        console.error('Update vendor error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating vendor',
            error: error.message
        });
    }
};

// @desc    Delete vendor
// @route   DELETE /api/vendors/:id
// @access  Private/Admin/Procurement
export const deleteVendor = async (req, res) => {
    try {
        const vendor = await Vendor.findByIdAndDelete(req.params.id);

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found'
            });
        }

        res.json({
            success: true,
            message: 'Vendor deleted successfully'
        });
    } catch (error) {
        console.error('Delete vendor error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting vendor',
            error: error.message
        });
    }
};
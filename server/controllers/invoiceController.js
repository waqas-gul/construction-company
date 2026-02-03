import Invoice from '../models/Invoice.js';

// @desc    Get all invoices
// @route   GET /api/invoices
// @access  Private
export const getInvoices = async (req, res) => {
    try {
        const { status, type, projectId, page = 1, limit = 10 } = req.query;

        const query = {};

        if (status && status !== 'all') {
            query.status = status;
        }

        if (type && type !== 'all') {
            query.type = type;
        }

        if (projectId) {
            query.projectId = projectId;
        }

        const invoices = await Invoice.find(query)
            .populate('projectId', 'name code client')
            .populate('vendorId', 'name contact')
            .populate('createdBy', 'name')
            .populate('approvedBy', 'name')
            .populate('payments.recordedBy', 'name')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ issueDate: -1 });

        const total = await Invoice.countDocuments(query);

        res.json({
            success: true,
            data: invoices,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalItems: total,
                itemsPerPage: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get invoices error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching invoices',
            error: error.message
        });
    }
};

// @desc    Get single invoice
// @route   GET /api/invoices/:id
// @access  Private
export const getInvoice = async (req, res) => {
    try {
        const invoice = await Invoice.findById(req.params.id)
            .populate('projectId', 'name code client')
            .populate('vendorId')
            .populate('createdBy', 'name email')
            .populate('approvedBy', 'name')
            .populate('payments.recordedBy', 'name');

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: 'Invoice not found'
            });
        }

        res.json({
            success: true,
            data: invoice
        });
    } catch (error) {
        console.error('Get invoice error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching invoice',
            error: error.message
        });
    }
};

// @desc    Create invoice
// @route   POST /api/invoices
// @access  Private/Admin/Manager/Accountant
export const createInvoice = async (req, res) => {
    try {
        const invoiceData = {
            ...req.body,
            createdBy: req.user.id
        };

        const invoice = await Invoice.create(invoiceData);

        res.status(201).json({
            success: true,
            data: invoice,
            message: 'Invoice created successfully'
        });
    } catch (error) {
        console.error('Create invoice error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating invoice',
            error: error.message
        });
    }
};

// @desc    Update invoice
// @route   PUT /api/invoices/:id
// @access  Private/Admin/Manager/Accountant
export const updateInvoice = async (req, res) => {
    try {
        const invoice = await Invoice.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: 'Invoice not found'
            });
        }

        res.json({
            success: true,
            data: invoice,
            message: 'Invoice updated successfully'
        });
    } catch (error) {
        console.error('Update invoice error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating invoice',
            error: error.message
        });
    }
};

// @desc    Delete invoice
// @route   DELETE /api/invoices/:id
// @access  Private/Admin/Accountant
export const deleteInvoice = async (req, res) => {
    try {
        const invoice = await Invoice.findByIdAndDelete(req.params.id);

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: 'Invoice not found'
            });
        }

        res.json({
            success: true,
            message: 'Invoice deleted successfully'
        });
    } catch (error) {
        console.error('Delete invoice error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting invoice',
            error: error.message
        });
    }
};

// @desc    Record payment
// @route   POST /api/invoices/:id/payments
// @access  Private/Admin/Accountant
export const recordPayment = async (req, res) => {
    try {
        const { amount, method, reference, notes } = req.body;

        const invoice = await Invoice.findById(req.params.id);

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: 'Invoice not found'
            });
        }

        const payment = {
            date: new Date(),
            amount,
            method,
            reference,
            notes,
            recordedBy: req.user.id
        };

        invoice.payments.push(payment);

        // Update status if fully paid
        if (invoice.balanceDue <= 0) {
            invoice.status = 'paid';
        }

        await invoice.save();

        res.json({
            success: true,
            data: invoice,
            message: 'Payment recorded successfully'
        });
    } catch (error) {
        console.error('Record payment error:', error);
        res.status(500).json({
            success: false,
            message: 'Error recording payment',
            error: error.message
        });
    }
};
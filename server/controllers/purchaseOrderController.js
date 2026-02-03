import PurchaseOrder from '../models/PurchaseOrder.js';

// @desc    Get all purchase orders
// @route   GET /api/purchase-orders
// @access  Private
export const getPurchaseOrders = async (req, res) => {
  try {
    const { status, supplierId, projectId, page = 1, limit = 10 } = req.query;
    
    const query = {};
    
    if (status && status !== 'all') {
      query.status = status;
    }
    
    if (supplierId) {
      query.supplierId = supplierId;
    }
    
    if (projectId) {
      query.projectId = projectId;
    }

    const purchaseOrders = await PurchaseOrder.find(query)
      .populate('supplierId', 'name contact')
      .populate('projectId', 'name code')
      .populate('siteId', 'name')
      .populate('createdBy', 'name')
      .populate('approvedBy', 'name')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await PurchaseOrder.countDocuments(query);

    res.json({
      success: true,
      data: purchaseOrders,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get purchase orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching purchase orders',
      error: error.message
    });
  }
};

// @desc    Get single purchase order
// @route   GET /api/purchase-orders/:id
// @access  Private
export const getPurchaseOrder = async (req, res) => {
  try {
    const purchaseOrder = await PurchaseOrder.findById(req.params.id)
      .populate('supplierId')
      .populate('projectId', 'name code client')
      .populate('siteId', 'name')
      .populate('createdBy', 'name email')
      .populate('approvedBy', 'name')
      .populate('items.materialId', 'name sku unit')
      .populate('grn.receivedBy', 'name')
      .populate('grn.qualityCheck.checkedBy', 'name');

    if (!purchaseOrder) {
      return res.status(404).json({
        success: false,
        message: 'Purchase order not found'
      });
    }

    res.json({
      success: true,
      data: purchaseOrder
    });
  } catch (error) {
    console.error('Get purchase order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching purchase order',
      error: error.message
    });
  }
};

// @desc    Create purchase order
// @route   POST /api/purchase-orders
// @access  Private/Admin/Manager/Procurement
export const createPurchaseOrder = async (req, res) => {
  try {
    const purchaseOrderData = {
      ...req.body,
      createdBy: req.user.id
    };

    const purchaseOrder = await PurchaseOrder.create(purchaseOrderData);

    res.status(201).json({
      success: true,
      data: purchaseOrder,
      message: 'Purchase order created successfully'
    });
  } catch (error) {
    console.error('Create purchase order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating purchase order',
      error: error.message
    });
  }
};

// @desc    Update purchase order
// @route   PUT /api/purchase-orders/:id
// @access  Private/Admin/Manager/Procurement
export const updatePurchaseOrder = async (req, res) => {
  try {
    const purchaseOrder = await PurchaseOrder.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!purchaseOrder) {
      return res.status(404).json({
        success: false,
        message: 'Purchase order not found'
      });
    }

    res.json({
      success: true,
      data: purchaseOrder,
      message: 'Purchase order updated successfully'
    });
  } catch (error) {
    console.error('Update purchase order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating purchase order',
      error: error.message
    });
  }
};

// @desc    Delete purchase order
// @route   DELETE /api/purchase-orders/:id
// @access  Private/Admin/Procurement
export const deletePurchaseOrder = async (req, res) => {
  try {
    const purchaseOrder = await PurchaseOrder.findByIdAndDelete(req.params.id);

    if (!purchaseOrder) {
      return res.status(404).json({
        success: false,
        message: 'Purchase order not found'
      });
    }

    res.json({
      success: true,
      message: 'Purchase order deleted successfully'
    });
  } catch (error) {
    console.error('Delete purchase order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting purchase order',
      error: error.message
    });
  }
};

// @desc    Approve purchase order
// @route   PUT /api/purchase-orders/:id/approve
// @access  Private/Admin/Manager
export const approvePurchaseOrder = async (req, res) => {
  try {
    const purchaseOrder = await PurchaseOrder.findById(req.params.id);

    if (!purchaseOrder) {
      return res.status(404).json({
        success: false,
        message: 'Purchase order not found'
      });
    }

    purchaseOrder.status = 'approved';
    purchaseOrder.approvedBy = req.user.id;
    purchaseOrder.dates.approved = new Date();
    await purchaseOrder.save();

    res.json({
      success: true,
      data: purchaseOrder,
      message: 'Purchase order approved successfully'
    });
  } catch (error) {
    console.error('Approve purchase order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error approving purchase order',
      error: error.message
    });
  }
};

// @desc    Receive purchase order
// @route   PUT /api/purchase-orders/:id/receive
// @access  Private/Admin/Manager/Procurement
export const receivePurchaseOrder = async (req, res) => {
  try {
    const { receivedItems, qualityCheck } = req.body;
    
    const purchaseOrder = await PurchaseOrder.findById(req.params.id);

    if (!purchaseOrder) {
      return res.status(404).json({
        success: false,
        message: 'Purchase order not found'
      });
    }

    // Update received quantities
    if (receivedItems) {
      receivedItems.forEach(receivedItem => {
        const item = purchaseOrder.items.id(receivedItem.itemId);
        if (item) {
          item.receivedQuantity = receivedItem.quantity;
        }
      });
    }

    // Update GRN
    purchaseOrder.grn = {
      number: `GRN-${Date.now()}`,
      date: new Date(),
      receivedBy: req.user.id,
      qualityCheck: qualityCheck || {},
      ...req.body.grn
    };

    // Check if all items are received
    if (purchaseOrder.items.every(item => item.receivedQuantity >= item.quantity)) {
      purchaseOrder.status = 'received';
      purchaseOrder.dates.received = new Date();
    }

    await purchaseOrder.save();

    res.json({
      success: true,
      data: purchaseOrder,
      message: 'Purchase order received successfully'
    });
  } catch (error) {
    console.error('Receive purchase order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error receiving purchase order',
      error: error.message
    });
  }
};
import express from 'express';
import {
    getPurchaseOrders,
    getPurchaseOrder,
    createPurchaseOrder,
    updatePurchaseOrder,
    deletePurchaseOrder,
    approvePurchaseOrder,
    receivePurchaseOrder
} from '../controllers/purchaseOrderController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/', getPurchaseOrders);
router.get('/:id', getPurchaseOrder);
router.post('/', authorize('admin', 'manager', 'procurement'), createPurchaseOrder);
router.put('/:id', authorize('admin', 'manager', 'procurement'), updatePurchaseOrder);
router.delete('/:id', authorize('admin', 'procurement'), deletePurchaseOrder);
router.put('/:id/approve', authorize('admin', 'manager'), approvePurchaseOrder);
router.put('/:id/receive', authorize('admin', 'manager', 'procurement'), receivePurchaseOrder);

export default router;
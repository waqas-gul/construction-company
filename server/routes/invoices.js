import express from 'express';
import {
    getInvoices,
    getInvoice,
    createInvoice,
    updateInvoice,
    deleteInvoice,
    recordPayment
} from '../controllers/invoiceController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/', getInvoices);
router.get('/:id', getInvoice);
router.post('/', authorize('admin', 'manager', 'accountant'), createInvoice);
router.put('/:id', authorize('admin', 'manager', 'accountant'), updateInvoice);
router.delete('/:id', authorize('admin', 'accountant'), deleteInvoice);
router.post('/:id/payments', authorize('admin', 'accountant'), recordPayment);

export default router;
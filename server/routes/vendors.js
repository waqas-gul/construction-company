import express from 'express';
import {
    getVendors,
    getVendor,
    createVendor,
    updateVendor,
    deleteVendor
} from '../controllers/vendorController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/', getVendors);
router.get('/:id', getVendor);
router.post('/', authorize('admin', 'manager', 'procurement'), createVendor);
router.put('/:id', authorize('admin', 'manager', 'procurement'), updateVendor);
router.delete('/:id', authorize('admin', 'procurement'), deleteVendor);

export default router;
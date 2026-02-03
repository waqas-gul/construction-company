import express from 'express';
import {
    getMaterials,
    getMaterial,
    createMaterial,
    updateMaterial,
    deleteMaterial,
    consumeMaterial
} from '../controllers/materialController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/', getMaterials);
router.get('/:id', getMaterial);
router.post('/', authorize('admin', 'manager', 'procurement'), createMaterial);
router.put('/:id', authorize('admin', 'manager', 'procurement'), updateMaterial);
router.delete('/:id', authorize('admin', 'procurement'), deleteMaterial);
router.post('/:id/consume', authorize('admin', 'manager', 'engineer'), consumeMaterial);

export default router;
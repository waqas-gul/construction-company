import express from 'express';
import multer from 'multer';
import {
    getEquipment,
    getEquipmentItem,
    createEquipment,
    updateEquipment,
    deleteEquipment,
    addMaintenance,
    addEquipmentDocument
} from '../controllers/equipmentController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
    }
});

// All routes are protected
router.use(protect);

router.get('/', getEquipment);
router.get('/:id', getEquipmentItem);
router.post('/', authorize('admin', 'manager'), createEquipment);
router.put('/:id', authorize('admin', 'manager'), updateEquipment);
router.delete('/:id', authorize('admin'), deleteEquipment);
router.post('/:id/maintenance', authorize('admin', 'manager'), addMaintenance);
router.post('/:id/documents', authorize('admin', 'manager'), upload.single('file'), addEquipmentDocument);

export default router;
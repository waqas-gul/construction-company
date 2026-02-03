import express from 'express';
import multer from 'multer';
import {
    getIncidents,
    getIncident,
    createIncident,
    updateIncident,
    deleteIncident,
    addIncidentAttachment
} from '../controllers/incidentController.js';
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

router.get('/', getIncidents);
router.get('/:id', getIncident);
router.post('/', createIncident);
router.put('/:id', updateIncident);
router.delete('/:id', authorize('admin', 'manager'), deleteIncident);
router.post('/:id/attachments', upload.single('file'), addIncidentAttachment);

export default router;
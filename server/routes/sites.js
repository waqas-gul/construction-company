import express from 'express';
import multer from 'multer';
import {
    getSites,
    getSite,
    createSite,
    updateSite,
    deleteSite,
    addSiteDocument,
    deleteSiteDocument
} from '../controllers/siteController.js';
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

router.get('/', getSites);
router.get('/:id', getSite);
router.post('/', authorize('admin', 'manager'), createSite);
router.put('/:id', authorize('admin', 'manager'), updateSite);
router.delete('/:id', authorize('admin'), deleteSite);

// File upload routes
router.post(
    '/:id/documents',
    authorize('admin', 'manager', 'engineer'),
    upload.single('file'),
    addSiteDocument
);

router.delete(
    '/:id/documents/:documentId',
    authorize('admin', 'manager'),
    deleteSiteDocument
);

export default router;
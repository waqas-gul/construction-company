import express from 'express';
import { body } from 'express-validator';
import multer from 'multer';
import {
    getProjects,
    getProject,
    createProject,
    updateProject,
    deleteProject,
    getProjectProgress,
    addWorker,
    addProjectAttachment,
    deleteProjectAttachment
} from '../controllers/projectController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Updated validation rules (removed code field)
const projectValidation = [
    body('name').notEmpty().withMessage('Project name is required'),
    body('client').notEmpty().withMessage('Client name is required'),
    body('startDate').isISO8601().withMessage('Valid start date is required'),
    body('endDate').isISO8601().withMessage('Valid end date is required'),
    body('budget.total').isNumeric().withMessage('Total budget must be a number'),
    body('managers').isArray({ min: 1 }).withMessage('At least one manager is required')
];

const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024,
    }
});

router.use(protect);

router.get('/', getProjects);
router.get('/:id', getProject);
router.get('/:id/progress', getProjectProgress);

router.post('/', authorize('admin', 'manager'), projectValidation, createProject);
router.put('/:id', authorize('admin', 'manager'), projectValidation, updateProject);
router.delete('/:id', authorize('admin'), deleteProject);
router.post('/:id/workers', authorize('admin', 'manager'), addWorker);

router.post(
    '/:id/attachments',
    authorize('admin', 'manager'),
    upload.single('file'),
    addProjectAttachment
);

router.delete(
    '/:id/attachments/:attachmentId',
    authorize('admin', 'manager'),
    deleteProjectAttachment
);

export default router;
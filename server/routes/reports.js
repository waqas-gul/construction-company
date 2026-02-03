import express from 'express';
import {
    getProjectProgressReport,
    getCostReport,
    getTimesheetReport,
    getMaterialReport,
    getEquipmentReport,
    getSafetyReport
} from '../controllers/reportController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/project-progress', getProjectProgressReport);
router.get('/costs', getCostReport);
router.get('/timesheets', getTimesheetReport);
router.get('/materials', getMaterialReport);
router.get('/equipment', getEquipmentReport);
router.get('/safety', getSafetyReport);

export default router;
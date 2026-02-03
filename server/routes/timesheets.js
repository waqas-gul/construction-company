import express from 'express';
import {
  getTimesheets,
  getTimesheet,
  createTimesheet,
  updateTimesheet,
  deleteTimesheet,
  approveTimesheet
} from '../controllers/timesheetController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/', getTimesheets);
router.get('/:id', getTimesheet);
router.post('/', createTimesheet);
router.put('/:id', updateTimesheet);
router.delete('/:id', deleteTimesheet);
router.put('/:id/approve', authorize('admin', 'manager', 'foreman'), approveTimesheet);

export default router;
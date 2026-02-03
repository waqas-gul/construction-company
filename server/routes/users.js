import express from 'express';
import { body } from 'express-validator';
import {
    getUsers,
    getUser,
    createUser,
    updateUser,
    deleteUser,
    updateUserProfile
} from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Validation rules
const userValidation = [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please include a valid email'),
    body('role').isIn(['admin', 'manager', 'engineer', 'foreman', 'worker', 'procurement', 'accountant'])
        .withMessage('Invalid role')
];

const updateValidation = [
    body('name').optional().notEmpty().withMessage('Name cannot be empty'),
    body('email').optional().isEmail().withMessage('Please include a valid email'),
    body('role').optional().isIn(['admin', 'manager', 'engineer', 'foreman', 'worker', 'procurement', 'accountant'])
        .withMessage('Invalid role')
];

// All routes are protected
router.use(protect);

router.get('/', getUsers);
router.get('/:id', getUser);
router.post('/', authorize('admin'), userValidation, createUser);
router.put('/:id', authorize('admin'), updateValidation, updateUser);
router.delete('/:id', authorize('admin'), deleteUser);
router.put('/:id/profile', updateUserProfile);

export default router;
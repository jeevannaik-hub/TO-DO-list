import express from 'express';
import { body, param, query } from 'express-validator';
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
} from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { TASK_STATUSES } from '../models/Task.js';

const router = express.Router();

const listTasksValidation = [
  query('status')
    .optional()
    .isIn(['All', ...TASK_STATUSES])
    .withMessage('Status filter must be All, Pending, In-Progress, or Completed'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'dueDate', 'title', 'status'])
    .withMessage('sortBy must be createdAt, dueDate, title, or status'),
  query('order')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('order must be asc or desc'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('limit must be between 1 and 50')
];

const taskIdValidation = [
  param('id').isMongoId().withMessage('Invalid task ID format')
];

const createTaskValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Task title is required')
    .isLength({ max: 120 })
    .withMessage('Task title cannot exceed 120 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('status')
    .optional()
    .isIn(TASK_STATUSES)
    .withMessage('Status must be Pending, In-Progress, or Completed'),
  body('dueDate')
    .optional({ values: 'null' })
    .isISO8601()
    .withMessage('Due date must be a valid date')
];

const updateTaskValidation = [
  ...taskIdValidation,
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Task title cannot be empty')
    .isLength({ max: 120 })
    .withMessage('Task title cannot exceed 120 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('status')
    .optional()
    .isIn(TASK_STATUSES)
    .withMessage('Status must be Pending, In-Progress, or Completed'),
  body('dueDate')
    .optional({ values: 'null' })
    .isISO8601()
    .withMessage('Due date must be a valid date')
];

router.use(protect);

router.get('/', listTasksValidation, validateRequest, getTasks);
router.get('/:id', taskIdValidation, validateRequest, getTaskById);
router.post('/', createTaskValidation, validateRequest, createTask);
router.put('/:id', updateTaskValidation, validateRequest, updateTask);
router.delete('/:id', taskIdValidation, validateRequest, deleteTask);

export default router;

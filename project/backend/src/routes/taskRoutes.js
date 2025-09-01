import express from 'express';
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getTaskById,
  getTasksStats,
  toggleTaskCompletion,
  bulkUpdateTasks,
  bulkDeleteTasks,
} from '../controllers/taskController.js';

const router = express.Router();

// @route   GET /api/tasks
// @desc    Get all tasks
router.get('/', getTasks);

// @route   GET /api/tasks/stats
// @desc    Get tasks statistics
router.get('/stats', getTasksStats);

// @route   PATCH /api/tasks/bulk
// @desc    Bulk update tasks
router.patch('/bulk', bulkUpdateTasks);

// @route   DELETE /api/tasks/bulk
// @desc    Bulk delete tasks
router.delete('/bulk', bulkDeleteTasks);

// @route   POST /api/tasks
// @desc    Create a new task
router.post('/', createTask);

// @route   GET /api/tasks/:id
// @desc    Get task by ID
router.get('/:id', getTaskById);

// @route   PATCH /api/tasks/:id
// @desc    Update a task (mark as completed, edit title/description)
router.patch('/:id', updateTask);

// @route   PATCH /api/tasks/:id/toggle
// @desc    Toggle task completion status
router.patch('/:id/toggle', toggleTaskCompletion);

// @route   DELETE /api/tasks/:id
// @desc    Delete a task
router.delete('/:id', deleteTask);

export default router;
import { Router } from 'express';
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  moveTask,
  createTaskValidation,
  updateTaskValidation,
} from '../controllers/task.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/project/:projectId', getTasks);
router.post('/', createTaskValidation, createTask);
router.put('/:id', updateTaskValidation, updateTask);
router.delete('/:id', deleteTask);
router.patch('/:id/move', moveTask);

export default router;


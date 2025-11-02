import { Router } from 'express';
import {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  createProjectValidation,
} from '../controllers/project.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/', getProjects);
router.get('/:id', getProject);
router.post('/', createProjectValidation, createProject);
router.put('/:id', createProjectValidation, updateProject);
router.delete('/:id', deleteProject);

export default router;


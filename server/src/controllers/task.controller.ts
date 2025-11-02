import { Response } from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../config/database';
import { AuthRequest } from '../types';

export const createTaskValidation = [
  body('title').notEmpty().withMessage('Title is required'),
  body('description').optional().isString(),
  body('columnId').notEmpty().withMessage('Column ID is required'),
  body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
  body('dueDate').optional().isISO8601(),
  body('assigneeId').optional().isString(),
];

export const updateTaskValidation = [
  body('title').optional().notEmpty(),
  body('description').optional().isString(),
  body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
  body('dueDate').optional().isISO8601(),
  body('assigneeId').optional().isString(),
];

export const getTasks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { projectId } = req.params;

    // Check if user has access to project
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        members: true,
      },
    });

    if (!project) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }

    const hasAccess =
      project.ownerId === req.user!.id ||
      project.members.some((member) => member.userId === req.user!.id);

    if (!hasAccess) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    const columns = await prisma.column.findMany({
      where: { projectId },
      include: {
        tasks: {
          include: {
            assignee: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true,
              },
            },
          },
          orderBy: {
            position: 'asc',
          },
        },
      },
      orderBy: {
        position: 'asc',
      },
    });

    res.json({ columns });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
};

export const createTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { title, description, columnId, priority, dueDate, assigneeId } = req.body;

    // Check if column exists and user has access
    const column = await prisma.column.findUnique({
      where: { id: columnId },
      include: {
        project: {
          include: {
            members: true,
          },
        },
      },
    });

    if (!column) {
      res.status(404).json({ error: 'Column not found' });
      return;
    }

    const hasAccess =
      column.project.ownerId === req.user!.id ||
      column.project.members.some((member) => member.userId === req.user!.id);

    if (!hasAccess) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    // Get max position
    const maxPositionTask = await prisma.task.findFirst({
      where: { columnId },
      orderBy: { position: 'desc' },
    });

    const position = maxPositionTask ? maxPositionTask.position + 1 : 0;

    const task = await prisma.task.create({
      data: {
        title,
        description,
        columnId,
        priority,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        assigneeId,
        position,
      },
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    });

    res.status(201).json({
      message: 'Task created successfully',
      task,
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
};

export const updateTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { id } = req.params;
    const { title, description, priority, dueDate, assigneeId } = req.body;

    // Check if task exists and user has access
    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        column: {
          include: {
            project: {
              include: {
                members: true,
              },
            },
          },
        },
      },
    });

    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    const hasAccess =
      task.column.project.ownerId === req.user!.id ||
      task.column.project.members.some((member) => member.userId === req.user!.id);

    if (!hasAccess) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(priority && { priority }),
        ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
        ...(assigneeId !== undefined && { assigneeId }),
      },
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    });

    res.json({
      message: 'Task updated successfully',
      task: updatedTask,
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
};

export const deleteTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { id } = req.params;

    // Check if task exists and user has access
    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        column: {
          include: {
            project: {
              include: {
                members: true,
              },
            },
          },
        },
      },
    });

    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    const hasAccess =
      task.column.project.ownerId === req.user!.id ||
      task.column.project.members.some((member) => member.userId === req.user!.id);

    if (!hasAccess) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    await prisma.task.delete({
      where: { id },
    });

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
};

export const moveTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { id } = req.params;
    const { columnId, position } = req.body;

    // Check if task exists and user has access
    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        column: {
          include: {
            project: {
              include: {
                members: true,
              },
            },
          },
        },
      },
    });

    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    const hasAccess =
      task.column.project.ownerId === req.user!.id ||
      task.column.project.members.some((member) => member.userId === req.user!.id);

    if (!hasAccess) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    // Verify new column belongs to same project
    if (columnId && columnId !== task.columnId) {
      const newColumn = await prisma.column.findUnique({
        where: { id: columnId },
      });

      if (!newColumn || newColumn.projectId !== task.column.projectId) {
        res.status(400).json({ error: 'Invalid column' });
        return;
      }
    }

    // Update task position and column
    const updatedTask = await prisma.task.update({
      where: { id },
      data: {
        ...(columnId && { columnId }),
        ...(position !== undefined && { position }),
      },
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    });

    res.json({
      message: 'Task moved successfully',
      task: updatedTask,
    });
  } catch (error) {
    console.error('Move task error:', error);
    res.status(500).json({ error: 'Failed to move task' });
  }
};


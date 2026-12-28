import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';
import {
  idParamSchema,
  createAssignmentSchema,
  updateAssignmentSchema,
  assignmentQuerySchema,
} from '../validation/schemas.js';

const router = Router();

function formatAssignment(item) {
  return {
    ...item,
    type: item.type === 'ExamPrep' ? 'Exam Prep' : item.type,
    dueDate: item.dueDate.toISOString().split('T')[0],
  };
}

function getUtcToday() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

// GET /api/assignments
router.get('/', async (req, res) => {
  const query = assignmentQuerySchema.parse(req.query);
  const where = {};

  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: 'insensitive' } },
      { notes: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  if (query.moduleId) {
    where.moduleId = query.moduleId;
  }

  if (query.priority) {
    where.priority = query.priority;
  }

  if (typeof query.completed === 'boolean') {
    where.completed = query.completed;
  }

  if (query.deadline) {
    const today = getUtcToday();
    const inSevenDays = new Date(today);
    inSevenDays.setUTCDate(inSevenDays.getUTCDate() + 7);

    where.completed = false;
    if (query.deadline === 'overdue') {
      where.dueDate = { lt: today };
    } else if (query.deadline === 'due-soon') {
      where.dueDate = { gte: today, lte: inSevenDays };
    } else if (query.deadline === 'upcoming') {
      where.dueDate = { gt: inSevenDays };
    }
  }

  const skip = (query.page - 1) * query.limit;

  const [total, items] = await Promise.all([
    prisma.assignment.count({ where }),
    prisma.assignment.findMany({
      where,
      include: { module: true },
      orderBy: [{ completed: 'asc' }, { [query.sortBy]: query.order }],
      skip,
      take: query.limit,
    }),
  ]);

  res.json({
    data: items.map(formatAssignment),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  });
});

// GET /api/assignments/:id
router.get('/:id', async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const assignment = await prisma.assignment.findUnique({
    where: { id },
    include: { module: true, revisionSessions: true },
  });

  if (!assignment) {
    throw new HttpError(404, 'Assignment not found');
  }

  res.json({ data: formatAssignment(assignment) });
});

// POST /api/assignments
router.post('/', async (req, res) => {
  const payload = createAssignmentSchema.parse(req.body);

  const moduleExists = await prisma.module.findUnique({ where: { id: payload.moduleId } });
  if (!moduleExists) {
    throw new HttpError(400, 'Selected module does not exist');
  }

  const created = await prisma.assignment.create({
    data: {
      ...payload,
      dueDate: new Date(`${payload.dueDate}T00:00:00.000Z`),
    },
    include: { module: true },
  });

  res.status(201).json({ data: formatAssignment(created) });
});

// PUT /api/assignments/:id
router.put('/:id', async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const payload = updateAssignmentSchema.parse(req.body);

  if (payload.moduleId) {
    const moduleExists = await prisma.module.findUnique({ where: { id: payload.moduleId } });
    if (!moduleExists) {
      throw new HttpError(400, 'Selected module does not exist');
    }
  }

  const data = { ...payload };
  if (payload.dueDate) {
    data.dueDate = new Date(`${payload.dueDate}T00:00:00.000Z`);
  }

  const updated = await prisma.assignment.update({
    where: { id },
    data,
    include: { module: true },
  });

  res.json({ data: formatAssignment(updated) });
});

// PATCH /api/assignments/:id/toggle (Transaction: toggles assignment & syncs linked revision sessions when completed)
router.patch('/:id/toggle', async (req, res) => {
  const { id } = idParamSchema.parse(req.params);

  const updated = await prisma.$transaction(async (tx) => {
    const existing = await tx.assignment.findUnique({ where: { id } });
    if (!existing) {
      throw new HttpError(404, 'Assignment not found');
    }

    const nextCompleted = !existing.completed;
    const item = await tx.assignment.update({
      where: { id },
      data: { completed: nextCompleted },
      include: { module: true },
    });

    if (nextCompleted) {
      await tx.revisionSession.updateMany({
        where: { assignmentId: id, completed: false },
        data: { completed: true },
      });
    }

    return item;
  });

  res.json({ data: formatAssignment(updated) });
});

// DELETE /api/assignments/:id
router.delete('/:id', async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  await prisma.assignment.delete({ where: { id } });
  res.status(204).send();
});

export default router;
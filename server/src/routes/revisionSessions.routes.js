import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';
import {
  idParamSchema,
  createRevisionSessionSchema,
  updateRevisionSessionSchema,
  revisionSessionQuerySchema,
} from '../validation/schemas.js';

const router = Router();

function formatSession(item) {
  return {
    ...item,
    scheduledDate: item.scheduledDate.toISOString().split('T')[0],
  };
}

// GET /api/revision-sessions
router.get('/', async (req, res) => {
  const query = revisionSessionQuerySchema.parse(req.query);
  const where = {};

  if (query.moduleId) where.moduleId = query.moduleId;
  if (query.assignmentId) where.assignmentId = query.assignmentId;
  if (typeof query.completed === 'boolean') where.completed = query.completed;

  const skip = (query.page - 1) * query.limit;

  const [total, items] = await Promise.all([
    prisma.revisionSession.count({ where }),
    prisma.revisionSession.findMany({
      where,
      include: { module: true, assignment: true },
      orderBy: [{ completed: 'asc' }, { scheduledDate: 'asc' }],
      skip,
      take: query.limit,
    }),
  ]);

  res.json({
    data: items.map(formatSession),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  });
});

// GET /api/revision-sessions/:id
router.get('/:id', async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const session = await prisma.revisionSession.findUnique({
    where: { id },
    include: { module: true, assignment: true },
  });

  if (!session) {
    throw new HttpError(404, 'Revision session not found');
  }

  res.json({ data: formatSession(session) });
});

// POST /api/revision-sessions
router.post('/', async (req, res) => {
  const payload = createRevisionSessionSchema.parse(req.body);

  const moduleExists = await prisma.module.findUnique({ where: { id: payload.moduleId } });
  if (!moduleExists) {
    throw new HttpError(400, 'Selected module does not exist');
  }

  if (payload.assignmentId) {
    const assignmentExists = await prisma.assignment.findUnique({
      where: { id: payload.assignmentId },
    });
    if (!assignmentExists) {
      throw new HttpError(400, 'Selected assignment does not exist');
    }
  }

  const created = await prisma.revisionSession.create({
    data: {
      ...payload,
      scheduledDate: new Date(`${payload.scheduledDate}T00:00:00.000Z`),
    },
    include: { module: true, assignment: true },
  });

  res.status(201).json({ data: formatSession(created) });
});

// PUT /api/revision-sessions/:id
router.put('/:id', async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const payload = updateRevisionSessionSchema.parse(req.body);

  const data = { ...payload };
  if (payload.scheduledDate) {
    data.scheduledDate = new Date(`${payload.scheduledDate}T00:00:00.000Z`);
  }

  const updated = await prisma.revisionSession.update({
    where: { id },
    data,
    include: { module: true, assignment: true },
  });

  res.json({ data: formatSession(updated) });
});

// PATCH /api/revision-sessions/:id/toggle
router.patch('/:id/toggle', async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const existing = await prisma.revisionSession.findUnique({ where: { id } });

  if (!existing) {
    throw new HttpError(404, 'Revision session not found');
  }

  const updated = await prisma.revisionSession.update({
    where: { id },
    data: { completed: !existing.completed },
    include: { module: true, assignment: true },
  });

  res.json({ data: formatSession(updated) });
});

// DELETE /api/revision-sessions/:id
router.delete('/:id', async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  await prisma.revisionSession.delete({ where: { id } });
  res.status(204).send();
});

export default router;
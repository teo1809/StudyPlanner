import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';
import {
  idParamSchema,
  createModuleSchema,
  updateModuleSchema,
} from '../validation/schemas.js';

const router = Router();

// GET /api/modules
router.get('/', async (req, res) => {
  const modules = await prisma.module.findMany({
    orderBy: { code: 'asc' },
    include: {
      _count: {
        select: { assignments: true, revisionSessions: true },
      },
    },
  });
  res.json({ data: modules });
});

// GET /api/modules/:id
router.get('/:id', async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const module = await prisma.module.findUnique({
    where: { id },
    include: {
      assignments: { orderBy: { dueDate: 'asc' } },
      revisionSessions: { orderBy: { scheduledDate: 'asc' } },
    },
  });

  if (!module) {
    throw new HttpError(404, 'Module not found');
  }

  res.json({ data: module });
});

// POST /api/modules
router.post('/', async (req, res) => {
  const payload = createModuleSchema.parse(req.body);
  const created = await prisma.module.create({ data: payload });
  res.status(201).json({ data: created });
});

// PUT /api/modules/:id
router.put('/:id', async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const payload = updateModuleSchema.parse(req.body);

  const updated = await prisma.module.update({
    where: { id },
    data: payload,
  });

  res.json({ data: updated });
});

// DELETE /api/modules/:id
router.delete('/:id', async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  await prisma.module.delete({ where: { id } });
  res.status(204).send();
});

export default router;
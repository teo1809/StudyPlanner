import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { seedDatabase } from '../../prisma/seed.js';

const router = Router();

function getUtcToday() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

// GET /api/dashboard/summary
router.get('/summary', async (req, res) => {
  const today = getUtcToday();
  const inSevenDays = new Date(today);
  inSevenDays.setUTCDate(inSevenDays.getUTCDate() + 7);

  const [totalAssignments, completedAssignments, overdueCount, dueSoonCount, modules, sessions] =
    await Promise.all([
      prisma.assignment.count(),
      prisma.assignment.count({ where: { completed: true } }),
      prisma.assignment.count({ where: { completed: false, dueDate: { lt: today } } }),
      prisma.assignment.count({
        where: { completed: false, dueDate: { gte: today, lte: inSevenDays } },
      }),
      prisma.module.findMany({
        orderBy: { code: 'asc' },
        include: {
          assignments: { select: { id: true, completed: true } },
        },
      }),
      prisma.revisionSession.findMany({
        select: { durationMinutes: true, completed: true },
      }),
    ]);

  const completionRate =
    totalAssignments > 0 ? Math.round((completedAssignments / totalAssignments) * 100) : 0;

  const moduleBreakdown = modules.map((mod) => {
    const total = mod.assignments.length;
    const completed = mod.assignments.filter((a) => a.completed).length;
    return {
      id: mod.id,
      code: mod.code,
      title: mod.title,
      color: mod.color,
      total,
      completed,
      percent: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  });

  const totalRevisionMinutes = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const completedRevisionMinutes = sessions
    .filter((s) => s.completed)
    .reduce((acc, s) => acc + s.durationMinutes, 0);

  res.json({
    data: {
      totalAssignments,
      completedAssignments,
      overdueCount,
      dueSoonCount,
      completionRate,
      totalRevisionSessions: sessions.length,
      completedRevisionSessions: sessions.filter((s) => s.completed).length,
      totalRevisionMinutes,
      completedRevisionMinutes,
      moduleBreakdown,
    },
  });
});

// POST /api/dashboard/reset-demo (Atomic transaction to restore demo term)
router.post('/reset-demo', async (req, res) => {
  await prisma.$transaction(async (tx) => {
    await seedDatabase(tx);
  });
  res.json({ message: 'Demo academic term restored successfully.' });
});

// DELETE /api/dashboard/clear-all (Atomic transaction to clear all user records)
router.delete('/clear-all', async (req, res) => {
  await prisma.$transaction(async (tx) => {
    await tx.revisionSession.deleteMany();
    await tx.assignment.deleteMany();
    await tx.module.deleteMany();
  });
  res.status(204).send();
});

export default router;
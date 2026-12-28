import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { PrismaPg } from '@prisma/adapter-pg';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const getRelativeDate = (daysOffset) => {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + daysOffset);
  return date;
};

export async function seedDatabase(client = prisma) {
  await client.revisionSession.deleteMany();
  await client.assignment.deleteMany();
  await client.module.deleteMany();

  const cs301 = await client.module.create({
    data: {
      code: 'CS301',
      title: 'Web Application Development',
      credits: 15,
      color: '#3f51b5',
    },
  });

  const cs304 = await client.module.create({
    data: {
      code: 'CS304',
      title: 'Database Systems & SQL',
      credits: 15,
      color: '#00897b',
    },
  });

  const cs310 = await client.module.create({
    data: {
      code: 'CS310',
      title: 'Software Engineering',
      credits: 15,
      color: '#e65100',
    },
  });

  const cs315 = await client.module.create({
    data: {
      code: 'CS315',
      title: 'Artificial Intelligence',
      credits: 15,
      color: '#6a1b9a',
    },
  });

  const a1 = await client.assignment.create({
    data: {
      title: 'Submit React SPA Architecture Plan',
      moduleId: cs301.id,
      type: 'Assignment',
      priority: 'High',
      dueDate: getRelativeDate(-2),
      completed: false,
      notes: 'Include component tree, state architecture, and accessibility checklist.',
    },
  });

  const a2 = await client.assignment.create({
    data: {
      title: 'Normalize Relational Schema to 3NF',
      moduleId: cs304.id,
      type: 'Assignment',
      priority: 'High',
      dueDate: getRelativeDate(2),
      completed: false,
      notes: 'Verify functional dependencies and write SQL DDL scripts.',
    },
  });

  await client.assignment.create({
    data: {
      title: 'Revise Agile Sprint Ceremonies & Metrics',
      moduleId: cs310.id,
      type: 'Revision',
      priority: 'Medium',
      dueDate: getRelativeDate(5),
      completed: false,
      notes: 'Review lecture slides 4-6 and practice past exam questions.',
    },
  });

  await client.assignment.create({
    data: {
      title: 'Implement A* Search Heuristic Lab',
      moduleId: cs315.id,
      type: 'Lab',
      priority: 'Medium',
      dueDate: getRelativeDate(12),
      completed: false,
      notes: 'Compare Manhattan vs Euclidean distance performance.',
    },
  });

  await client.assignment.create({
    data: {
      title: 'Complete React Hooks & Router Exercises',
      moduleId: cs301.id,
      type: 'Revision',
      priority: 'Low',
      dueDate: getRelativeDate(-5),
      completed: true,
      notes: 'Practice useReducer and custom storage hooks.',
    },
  });

  await client.revisionSession.createMany({
    data: [
      {
        topic: 'Express 5 Middleware & REST Status Codes',
        scheduledDate: getRelativeDate(1),
        durationMinutes: 90,
        completed: false,
        notes: 'Review centralized error handling and Zod validation.',
        moduleId: cs301.id,
        assignmentId: a1.id,
      },
      {
        topic: 'SQL Indexing & Query Execution Plans',
        scheduledDate: getRelativeDate(3),
        durationMinutes: 60,
        completed: false,
        notes: 'Practice B-tree indexes on foreign keys and date columns.',
        moduleId: cs304.id,
        assignmentId: a2.id,
      },
      {
        topic: 'Heuristic Search & State Space Trees',
        scheduledDate: getRelativeDate(-1),
        durationMinutes: 75,
        completed: true,
        notes: 'Completed past paper problems.',
        moduleId: cs315.id,
        assignmentId: null,
      },
    ],
  });
}
const currentFile = fileURLToPath(import.meta.url);
const entryFile = path.resolve(process.argv[1]);

if (currentFile === entryFile) {
  seedDatabase()
    .then(() => {
      console.log('Seed completed successfully.');
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
      await pool.end();
    });
}
import { z } from 'zod';

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

const dateStringSchema = z
  .string()
  .regex(isoDateRegex, 'Date must be formatted as YYYY-MM-DD')
  .refine((val) => !Number.isNaN(Date.parse(`${val}T00:00:00.000Z`)), 'Invalid calendar date');

export const idParamSchema = z.object({
  id: z.string().trim().min(1, 'Resource ID is required'),
});

// --- Modules ---
export const createModuleSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, 'Module code must be at least 2 characters')
    .max(12, 'Module code must be at most 12 characters')
    .transform((val) => val.toUpperCase()),
  title: z
    .string()
    .trim()
    .min(3, 'Module title must be at least 3 characters')
    .max(120, 'Module title is too long'),
  credits: z.coerce.number().int().min(0).max(120).default(15),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex code (e.g. #3f51b5)')
    .default('#3f51b5'),
});

export const updateModuleSchema = createModuleSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for update' }
);

// --- Assignments ---
const assignmentTypeEnum = z.enum(['Assignment', 'Revision', 'ExamPrep', 'Lab', 'Exam Prep']).transform((val) =>
  val === 'Exam Prep' ? 'ExamPrep' : val
);

export const createAssignmentSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title is too long'),
  moduleId: z.string().trim().min(1, 'Module ID is required'),
  type: assignmentTypeEnum.default('Assignment'),
  priority: z.enum(['High', 'Medium', 'Low']).default('Medium'),
  dueDate: dateStringSchema,
  completed: z.boolean().default(false),
  notes: z.string().trim().max(2000).default(''),
});

export const updateAssignmentSchema = z
  .object({
    title: z.string().trim().min(3).max(200).optional(),
    moduleId: z.string().trim().min(1).optional(),
    type: assignmentTypeEnum.optional(),
    priority: z.enum(['High', 'Medium', 'Low']).optional(),
    dueDate: dateStringSchema.optional(),
    completed: z.boolean().optional(),
    notes: z.string().trim().max(2000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const assignmentQuerySchema = z.object({
  search: z.string().trim().optional(),
  moduleId: z.string().trim().optional(),
  priority: z.enum(['High', 'Medium', 'Low']).optional(),
  completed: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
  deadline: z.enum(['overdue', 'due-soon', 'upcoming']).optional(),
  sortBy: z.enum(['dueDate', 'priority', 'createdAt', 'title']).default('dueDate'),
  order: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

// --- Revision Sessions ---
export const createRevisionSessionSchema = z.object({
  topic: z
    .string()
    .trim()
    .min(3, 'Topic must be at least 3 characters')
    .max(200, 'Topic is too long'),
  moduleId: z.string().trim().min(1, 'Module ID is required'),
  assignmentId: z.string().trim().min(1).nullable().optional().default(null),
  scheduledDate: dateStringSchema,
  durationMinutes: z.coerce.number().int().min(10).max(600).default(60),
  completed: z.boolean().default(false),
  notes: z.string().trim().max(2000).default(''),
});

export const updateRevisionSessionSchema = z
  .object({
    topic: z.string().trim().min(3).max(200).optional(),
    moduleId: z.string().trim().min(1).optional(),
    assignmentId: z.string().trim().min(1).nullable().optional(),
    scheduledDate: dateStringSchema.optional(),
    durationMinutes: z.coerce.number().int().min(10).max(600).optional(),
    completed: z.boolean().optional(),
    notes: z.string().trim().max(2000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const revisionSessionQuerySchema = z.object({
  moduleId: z.string().trim().optional(),
  assignmentId: z.string().trim().optional(),
  completed: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});
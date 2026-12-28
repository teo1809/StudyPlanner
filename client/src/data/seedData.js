// Helper pentru a genera date relative la ziua curenta (YYYY-MM-DD)
const getRelativeDate = (daysOffset) => {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split('T')[0];
};

export const initialModules = [
  {
    id: 'mod-1',
    code: 'CS301',
    title: 'Web Application Development',
    color: '#3f51b5',
  },
  {
    id: 'mod-2',
    code: 'CS304',
    title: 'Database Systems & SQL',
    color: '#00897b',
  },
  {
    id: 'mod-3',
    code: 'CS310',
    title: 'Software Engineering',
    color: '#e65100',
  },
  {
    id: 'mod-4',
    code: 'CS315',
    title: 'Artificial Intelligence',
    color: '#6a1b9a',
  },
];

export const getInitialTasks = () => [
  {
    id: 'task-1',
    title: 'Submit React SPA Architecture Plan',
    moduleId: 'mod-1',
    type: 'Assignment',
    priority: 'High',
    dueDate: getRelativeDate(-2), // Overdue (acum 2 zile)
    completed: false,
    notes: 'Include component tree, state architecture, and accessibility checklist.',
  },
  {
    id: 'task-2',
    title: 'Normalize Relational Schema to 3NF',
    moduleId: 'mod-2',
    type: 'Assignment',
    priority: 'High',
    dueDate: getRelativeDate(2), // Due Soon (peste 2 zile)
    completed: false,
    notes: 'Verify functional dependencies and write SQL DDL scripts.',
  },
  {
    id: 'task-3',
    title: 'Revise Agile Sprint Ceremonies & Metrics',
    moduleId: 'mod-3',
    type: 'Revision',
    priority: 'Medium',
    dueDate: getRelativeDate(5), // Due Soon (peste 5 zile)
    completed: false,
    notes: 'Review lecture slides 4-6 and practice past exam questions.',
  },
  {
    id: 'task-4',
    title: 'Implement A* Search Heuristic Lab',
    moduleId: 'mod-4',
    type: 'Assignment',
    priority: 'Medium',
    dueDate: getRelativeDate(12), // Upcoming (peste 12 zile)
    completed: false,
    notes: 'Compare Manhattan vs Euclidean distance performance.',
  },
  {
    id: 'task-5',
    title: 'Complete React Hooks & Router Exercises',
    moduleId: 'mod-1',
    type: 'Revision',
    priority: 'Low',
    dueDate: getRelativeDate(-5),
    completed: true,
    notes: 'Practice useReducer and custom storage hooks.',
  },
];
import { addDays, isOverdue } from './dates.js';

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

function matchesDue(task, due, today) {
  switch (due) {
    case 'overdue':
      return isOverdue(task, today);
    case 'today':
      return task.dueDate === today;
    case 'week':
      return task.dueDate !== null && task.dueDate >= today && task.dueDate <= addDays(today, 6);
    case 'none':
      return task.dueDate === null;
    default:
      return true;
  }
}

function matchesStatus(task, status) {
  if (status === 'all') return true;
  if (status === 'open') return task.status !== 'done';
  return task.status === status;
}

export function filterTasks(tasks, filters, today) {
  const search = filters.search.trim().toLowerCase();
  return tasks.filter(
    (task) =>
      matchesStatus(task, filters.status) &&
      (filters.priority === 'all' || task.priority === filters.priority) &&
      matchesDue(task, filters.due, today) &&
      (task.title.toLowerCase().includes(search) ||
        task.description.toLowerCase().includes(search)),
  );
}

const byDue = (a, b) => {
  if (a.dueDate === b.dueDate) return 0;
  if (a.dueDate === null) return 1;
  if (b.dueDate === null) return -1;
  return a.dueDate < b.dueDate ? -1 : 1;
};
const byPriority = (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
const byNewest = (a, b) =>
  a.createdAt === b.createdAt ? 0 : a.createdAt > b.createdAt ? -1 : 1;

const COMPARATORS = {
  dueDate: [byDue, byPriority, byNewest],
  priority: [byPriority, byDue, byNewest],
  createdAt: [byNewest],
};

export function sortTasks(tasks, sort) {
  return [...tasks].sort((a, b) => {
    for (const compare of COMPARATORS[sort]) {
      const result = compare(a, b);
      if (result !== 0) return result;
    }
    return 0;
  });
}

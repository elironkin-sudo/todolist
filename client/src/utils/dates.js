const pad = (n) => String(n).padStart(2, '0');

/** Local calendar date as YYYY-MM-DD. These strings compare correctly with < and >. */
export function toDateString(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(dateString, days) {
  const [y, m, d] = dateString.split('-').map(Number);
  return toDateString(new Date(y, m - 1, d + days));
}

export function isDateString(value) {
  return (
    typeof value === 'string' && /^[1-9]\d{3}-\d{2}-\d{2}$/.test(value) && addDays(value, 0) === value
  );
}

export function formatDate(dateString) {
  return dateString.split('-').reverse().join('.');
}

export function isOverdue(task, today) {
  return task.dueDate !== null && task.dueDate < today && task.status !== 'done';
}

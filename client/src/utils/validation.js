import { CONTEXTS, DESCRIPTION_MAX, PRIORITIES, STATUSES, TITLE_MAX } from '../constants.js';
import { isDateString } from './dates.js';

/** Returns { field: message } for the user-editable fields; empty when valid. */
export function validateFields({ title, description, dueDate }) {
  const errors = {};
  const length = title.trim().length;
  if (length === 0) errors.title = 'צריך להזין כותרת.';
  else if (length > TITLE_MAX) {
    errors.title = `הכותרת ארוכה מדי: ${length} תווים מתוך ${TITLE_MAX} מותרים.`;
  }
  if (description.length > DESCRIPTION_MAX) {
    errors.description = `התיאור ארוך מדי: ${description.length} תווים מתוך ${DESCRIPTION_MAX} מותרים.`;
  }
  if (dueDate !== null && !isDateString(dueDate)) {
    errors.dueDate = 'התאריך אינו תקין. בחרו תאריך מלא או השאירו ריק.';
  }
  return errors;
}

const isTimestamp = (value) => typeof value === 'string' && !Number.isNaN(Date.parse(value));

/** Checks a task read from storage. */
export function isValidTask(task) {
  return (
    task !== null &&
    typeof task === 'object' &&
    typeof task.id === 'string' &&
    typeof task.title === 'string' &&
    typeof task.description === 'string' &&
    Object.hasOwn(CONTEXTS, task.context) &&
    Object.hasOwn(PRIORITIES, task.priority) &&
    Object.hasOwn(STATUSES, task.status) &&
    isTimestamp(task.createdAt) &&
    isTimestamp(task.updatedAt) &&
    Object.keys(validateFields(task)).length === 0
  );
}

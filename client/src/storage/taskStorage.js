import { CONTEXTS, VIEWS } from '../constants.js';
import { isValidTask } from '../utils/validation.js';

const DATA_KEY = 'taskboard.data';
const BACKUP_KEY = 'taskboard.backup';
const CONTEXT_KEY = 'taskboard.activeContext';
const VIEW_KEY = 'taskboard.view';
const VERSION = 1;

function parse(raw) {
  try {
    const data = JSON.parse(raw);
    if (data?.version === VERSION && Array.isArray(data.tasks) && data.tasks.every(isValidTask)) {
      return data.tasks;
    }
  } catch {
    // Not JSON: handled as damaged data by the caller.
  }
  return null;
}

/**
 * Returns { tasks, problem }. problem is null, 'corrupt' (original copied to the
 * backup key) or 'unavailable' (nothing can be saved without risking data loss).
 */
export function loadTasks() {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (raw === null) return { tasks: [], problem: null };
    const tasks = parse(raw);
    if (tasks) return { tasks, problem: null };
    localStorage.setItem(BACKUP_KEY, raw);
    return { tasks: [], problem: 'corrupt' };
  } catch {
    return { tasks: [], problem: 'unavailable' };
  }
}

/** Throws when the browser refuses to store the data, e.g. when storage is full. */
export function saveTasks(tasks) {
  localStorage.setItem(DATA_KEY, JSON.stringify({ version: VERSION, tasks }));
}

function loadChoice(key, options, fallback) {
  try {
    const value = localStorage.getItem(key);
    return Object.hasOwn(options, value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function saveChoice(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Only a convenience: the switch still works for this visit.
  }
}

export const loadActiveContext = () => loadChoice(CONTEXT_KEY, CONTEXTS, 'business');
export const saveActiveContext = (context) => saveChoice(CONTEXT_KEY, context);

export const loadView = () => loadChoice(VIEW_KEY, VIEWS, 'list');
export const saveView = (view) => saveChoice(VIEW_KEY, view);

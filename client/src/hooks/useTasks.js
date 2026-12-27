import { useState } from 'react';
import { loadTasks, saveTasks } from '../storage/taskStorage.js';

/** Every change returns true when saved; on failure it returns false and changes nothing. */
export function useTasks() {
  const [{ tasks, problem }, setState] = useState(loadTasks);

  function commit(next) {
    if (problem === 'unavailable') return false;
    try {
      saveTasks(next);
    } catch {
      return false;
    }
    setState({ tasks: next, problem });
    return true;
  }

  function createTask(fields) {
    const now = new Date().toISOString();
    return commit([...tasks, { ...fields, id: crypto.randomUUID(), createdAt: now, updatedAt: now }]);
  }

  function updateTask(id, fields) {
    const updatedAt = new Date().toISOString();
    return commit(tasks.map((task) => (task.id === id ? { ...task, ...fields, updatedAt } : task)));
  }

  function deleteTask(id) {
    return commit(tasks.filter((task) => task.id !== id));
  }

  return { tasks, problem, createTask, updateTask, deleteTask };
}

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EMPTY_FILTERS } from '../constants.js';
import { addDays, isDateString, isOverdue } from './dates.js';
import { filterTasks, sortTasks } from './taskList.js';
import { validateFields } from './validation.js';

const TODAY = '2026-12-27';
const make = (id, extra) => ({
  id, title: id, description: '', priority: 'medium', status: 'todo', dueDate: null,
  createdAt: '2026-01-01T00:00:00.000Z', ...extra,
});
const ids = (tasks) => tasks.map((task) => task.id).join();
const filter = (tasks, extra) => ids(filterTasks(tasks, { ...EMPTY_FILTERS, ...extra }, TODAY));

test('due filters respect their boundaries', () => {
  const tasks = [
    make('past', { dueDate: '2026-12-26' }),
    make('pastDone', { dueDate: '2026-12-26', status: 'done' }),
    make('today', { dueDate: TODAY }),
    make('day7', { dueDate: '2027-01-02' }),
    make('day8', { dueDate: '2027-01-03' }),
    make('none'),
  ];
  assert.equal(filter(tasks, { due: 'overdue' }), 'past');
  assert.equal(filter(tasks, { due: 'today' }), 'today');
  assert.equal(filter(tasks, { due: 'week' }), 'today,day7');
  assert.equal(filter(tasks, { due: 'none' }), 'none');
  assert.equal(isOverdue(tasks[2], TODAY), false);
});

test('filters combine, and search is case-insensitive in title and description', () => {
  const tasks = [
    make('a', { title: 'Call Bank', priority: 'high' }),
    make('b', { description: 'the BANK form' }),
    make('c', { title: 'bank', priority: 'high', status: 'done' }),
  ];
  assert.equal(filter(tasks, { search: ' bank ' }), 'a,b,c');
  assert.equal(filter(tasks, { search: 'bank', priority: 'high', status: 'open' }), 'a');
});

test('sorting puts undated tasks last and high priority first', () => {
  const tasks = [
    make('none', { priority: 'high' }),
    make('late', { dueDate: '2027-01-01', priority: 'low' }),
    make('early', { dueDate: '2026-12-01', createdAt: '2026-02-01T00:00:00.000Z' }),
  ];
  assert.equal(ids(sortTasks(tasks, 'dueDate')), 'early,late,none');
  assert.equal(ids(sortTasks(tasks, 'priority')), 'none,early,late');
  assert.equal(sortTasks(tasks, 'createdAt')[0].id, 'early');
});

test('dates and field limits are validated', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(isDateString('2026-02-30'), false);
  const valid = { title: 'x'.repeat(120), description: '', dueDate: null };
  assert.deepEqual(validateFields(valid), {});
  assert.ok(validateFields({ ...valid, title: '   ' }).title);
  assert.ok(validateFields({ ...valid, title: 'x'.repeat(121) }).title);
  assert.ok(validateFields({ ...valid, description: 'x'.repeat(2001) }).description);
});

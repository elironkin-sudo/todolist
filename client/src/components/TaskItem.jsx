import { useRef } from 'react';
import { PRIORITIES, STATUSES } from '../constants.js';
import { formatDate, isOverdue } from '../utils/dates.js';

export default function TaskItem({ task, today, onOpen, onStatusChange }) {
  const titleRef = useRef(null);
  const overdue = isOverdue(task, today);

  function handleRowClick(event) {
    if (event.target.closest('select')) return;
    // Focus returns here when the dialog closes, even after a click elsewhere in the row.
    titleRef.current.focus();
    onOpen(task);
  }

  return (
    <tr role="row" data-status={task.status} onClick={handleRowClick}>
      <td role="cell" className="cell-title">
        <button ref={titleRef} type="button" className="task-title" aria-haspopup="dialog">
          <bdi>{task.title}</bdi>
        </button>
      </td>
      <td role="cell">
        <span className="badge" data-priority={task.priority}>
          {PRIORITIES[task.priority]}
        </span>
      </td>
      <td role="cell" className={overdue ? 'due overdue' : 'due'}>
        {task.dueDate ? <time dateTime={task.dueDate}>{formatDate(task.dueDate)}</time> : 'ללא תאריך'}
        {overdue && <span className="overdue-label">באיחור</span>}
      </td>
      <td role="cell" className="cell-status">
        <select
          aria-label={`סטטוס: ${task.title}`}
          data-status={task.status}
          value={task.status}
          onChange={(e) => onStatusChange(task, e.target.value)}
        >
          {Object.entries(STATUSES).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </td>
    </tr>
  );
}

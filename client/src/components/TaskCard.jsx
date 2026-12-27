import { useRef } from 'react';
import { PRIORITIES } from '../constants.js';
import { formatDate, isOverdue } from '../utils/dates.js';
import StatusSelect from './StatusSelect.jsx';

export default function TaskCard({ task, today, dragging, onDragStart, onDragEnd, onOpen, onStatusChange }) {
  const titleRef = useRef(null);
  const overdue = isOverdue(task, today);

  function handleClick(event) {
    if (event.target.closest('select')) return;
    titleRef.current.focus();
    onOpen(task);
  }

  function handleDragStart(event) {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', task.title); // Firefox needs data to start a drag.
    onDragStart(task);
  }

  return (
    <li
      className={dragging ? 'task-card dragging' : 'task-card'}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={onDragEnd}
      onClick={handleClick}
    >
      <button ref={titleRef} type="button" className="task-title" aria-haspopup="dialog">
        <bdi>{task.title}</bdi>
      </button>
      <div className="card-details">
        <span className="badge" data-priority={task.priority}>
          {PRIORITIES[task.priority]}
        </span>
        <span className={overdue ? 'due overdue' : 'due'}>
          {task.dueDate ? <time dateTime={task.dueDate}>{formatDate(task.dueDate)}</time> : 'ללא תאריך'}
          {overdue && <span className="overdue-label">באיחור</span>}
        </span>
      </div>
      <StatusSelect task={task} onChange={onStatusChange} />
    </li>
  );
}

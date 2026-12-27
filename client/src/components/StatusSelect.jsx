import { STATUSES } from '../constants.js';

export default function StatusSelect({ task, onChange }) {
  return (
    <select
      className="status-select"
      aria-label={`סטטוס: ${task.title}`}
      data-task-id={task.id}
      data-status={task.status}
      value={task.status}
      onChange={(e) => onChange(task, e.target.value)}
    >
      {Object.entries(STATUSES).map(([key, label]) => (
        <option key={key} value={key}>
          {label}
        </option>
      ))}
    </select>
  );
}

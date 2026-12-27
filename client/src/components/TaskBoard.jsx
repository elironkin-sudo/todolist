import { useState } from 'react';
import { STATUSES } from '../constants.js';
import TaskCard from './TaskCard.jsx';

export default function TaskBoard({ tasks, today, onOpen, onStatusChange, onDropTask }) {
  const [dragged, setDragged] = useState(null);
  const [target, setTarget] = useState(null);

  function endDrag() {
    setDragged(null);
    setTarget(null);
  }

  function handleDragOver(event, status) {
    if (!dragged) return; // Ignore files and text dragged in from elsewhere.
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    setTarget(status);
  }

  function handleDrop(event, status) {
    if (!dragged) return;
    event.preventDefault();
    endDrag();
    if (dragged.status !== status) onDropTask(dragged, status);
  }

  return (
    <div className="board">
      {Object.entries(STATUSES).map(([status, label]) => {
        const column = tasks.filter((task) => task.status === status);
        const isTarget = target === status && dragged?.status !== status;
        return (
          <section
            key={status}
            className={isTarget ? 'column drop-target' : 'column'}
            data-status={status}
            aria-labelledby={`column-${status}`}
            onDragOver={(e) => handleDragOver(e, status)}
            onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget) && setTarget(null)}
            onDrop={(e) => handleDrop(e, status)}
          >
            <h2 id={`column-${status}`}>
              {label} <span className="column-count">{column.length}</span>
            </h2>
            {column.length > 0 ? (
              <ul role="list">
                {column.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    today={today}
                    dragging={dragged?.id === task.id}
                    onDragStart={setDragged}
                    onDragEnd={endDrag}
                    onOpen={onOpen}
                    onStatusChange={onStatusChange}
                  />
                ))}
              </ul>
            ) : (
              <p className="column-empty">אין משימות בעמודה</p>
            )}
          </section>
        );
      })}
    </div>
  );
}

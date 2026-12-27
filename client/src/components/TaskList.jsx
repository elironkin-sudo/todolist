import TaskItem from './TaskItem.jsx';

// Explicit roles keep the table semantics when the narrow layout changes `display`.
export default function TaskList({ tasks, today, onOpen, onStatusChange }) {
  return (
    <table className="card tasks" role="table" aria-labelledby="list-title">
      <thead role="rowgroup">
        <tr role="row">
          <th role="columnheader" scope="col">משימה</th>
          <th role="columnheader" scope="col">עדיפות</th>
          <th role="columnheader" scope="col">תאריך יעד</th>
          <th role="columnheader" scope="col">סטטוס</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            today={today}
            onOpen={onOpen}
            onStatusChange={onStatusChange}
          />
        ))}
      </tbody>
    </table>
  );
}

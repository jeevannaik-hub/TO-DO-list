import { useState } from 'react';

const STATUS_OPTIONS = ['Pending', 'In-Progress', 'Completed'];

const STATUS_CLASS_MAP = {
  Pending: 'badge-pending',
  'In-Progress': 'badge-progress',
  Completed: 'badge-completed'
};

const formatDisplayDate = (value) => {
  if (!value) {
    return null;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

const TaskCard = ({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  disabled = false
}) => {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const formattedDue = formatDisplayDate(task.dueDate);
  const formattedCreated = formatDisplayDate(task.createdAt);
  const isOverdue =
    task.dueDate &&
    task.status !== 'Completed' &&
    new Date(task.dueDate).getTime() < Date.now();

  return (
    <article className="task-card card">
      <div className="task-card-top">
        <span className={`badge ${STATUS_CLASS_MAP[task.status] || ''}`}>
          {task.status}
        </span>

        <div className="task-status-select-wrap">
          <label htmlFor={`status-${task._id}`} className="sr-only">
            Change status
          </label>
          <select
            id={`status-${task._id}`}
            className="status-select"
            value={task.status}
            disabled={disabled}
            onChange={(e) => onStatusChange(task._id, e.target.value)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <h3
        className={`task-title ${
          task.status === 'Completed' ? 'task-title-completed' : ''
        }`}
      >
        {task.title}
      </h3>

      <p className="task-description">
        {task.description || 'No description provided.'}
      </p>

      <div className="task-meta">
        {formattedDue && (
          <span className={`meta-chip ${isOverdue ? 'meta-chip-overdue' : ''}`}>
            Due: {formattedDue}
          </span>
        )}
        {formattedCreated && (
          <span className="meta-chip">Created: {formattedCreated}</span>
        )}
      </div>

      <div className="task-card-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onEdit(task)}
          disabled={disabled}
        >
          Edit
        </button>

        {confirmingDelete ? (
          <div className="delete-confirm">
            <button
              type="button"
              className="btn btn-danger btn-sm"
              disabled={disabled}
              onClick={() => onDelete(task._id)}
            >
              Confirm
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={disabled}
              onClick={() => setConfirmingDelete(false)}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => setConfirmingDelete(true)}
            disabled={disabled}
          >
            Delete
          </button>
        )}
      </div>
    </article>
  );
};

export default TaskCard;

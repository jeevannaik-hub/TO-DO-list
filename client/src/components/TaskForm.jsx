import { useEffect, useState } from 'react';

const STATUS_OPTIONS = ['Pending', 'In-Progress', 'Completed'];

const formatDateInput = (value) => {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toISOString().split('T')[0];
};

const TaskForm = ({
  initialTask = null,
  onSubmit,
  onCancel,
  submitting = false,
  serverError = null
}) => {
  const [title, setTitle] = useState(initialTask?.title || '');
  const [description, setDescription] = useState(initialTask?.description || '');
  const [status, setStatus] = useState(initialTask?.status || 'Pending');
  const [dueDate, setDueDate] = useState(formatDateInput(initialTask?.dueDate));
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    setTitle(initialTask?.title || '');
    setDescription(initialTask?.description || '');
    setStatus(initialTask?.status || 'Pending');
    setDueDate(formatDateInput(initialTask?.dueDate));
    setFieldErrors({});
  }, [initialTask]);

  useEffect(() => {
    if (serverError?.errors?.length) {
      const mapped = {};
      for (const item of serverError.errors) {
        if (item.field) {
          mapped[item.field] = item.message;
        }
      }
      setFieldErrors(mapped);
    }
  }, [serverError]);

  const validate = () => {
    const errors = {};
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      errors.title = 'Task title is required';
    } else if (trimmedTitle.length > 120) {
      errors.title = 'Task title cannot exceed 120 characters';
    }

    if (description.trim().length > 1000) {
      errors.description = 'Description cannot exceed 1000 characters';
    }

    if (!STATUS_OPTIONS.includes(status)) {
      errors.status = 'Please choose a valid status';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      return;
    }

    await onSubmit({
      title: title.trim(),
      description: description.trim(),
      status,
      dueDate: dueDate ? new Date(`${dueDate}T00:00:00.000Z`).toISOString() : null
    });
  };

  const isEditing = Boolean(initialTask);

  return (
    <form className="task-form card" onSubmit={handleSubmit} noValidate>
      <div className="task-form-header">
        <h2>{isEditing ? 'Edit Task' : 'Create New Task'}</h2>
        {onCancel && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </button>
        )}
      </div>

      {serverError?.message && (
        <div className="alert alert-error" role="alert">
          {serverError.message}
        </div>
      )}

      <div className="form-grid">
        <div className="form-group form-group-full">
          <label htmlFor="task-title">Title *</label>
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Finalize quarterly roadmap"
            maxLength={120}
            aria-invalid={Boolean(fieldErrors.title)}
          />
          {fieldErrors.title && (
            <span className="field-error">{fieldErrors.title}</span>
          )}
        </div>

        <div className="form-group form-group-full">
          <label htmlFor="task-description">Description</label>
          <textarea
            id="task-description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add context, notes, or acceptance criteria..."
            maxLength={1000}
            aria-invalid={Boolean(fieldErrors.description)}
          />
          {fieldErrors.description && (
            <span className="field-error">{fieldErrors.description}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="task-status">Status</label>
          <select
            id="task-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-invalid={Boolean(fieldErrors.status)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {fieldErrors.status && (
            <span className="field-error">{fieldErrors.status}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="task-due-date">Due Date</label>
          <input
            id="task-due-date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            aria-invalid={Boolean(fieldErrors.dueDate)}
          />
          {fieldErrors.dueDate && (
            <span className="field-error">{fieldErrors.dueDate}</span>
          )}
        </div>
      </div>

      <div className="task-form-actions">
        {onCancel && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting
            ? isEditing
              ? 'Saving...'
              : 'Creating...'
            : isEditing
              ? 'Save Changes'
              : 'Add Task'}
        </button>
      </div>
    </form>
  );
};

export default TaskForm;

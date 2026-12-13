import { useState } from 'react';
import Pagination from '../components/Pagination';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import useAuth from '../hooks/useAuth';
import useTasks from '../hooks/useTasks';

const STATUS_FILTERS = ['All', 'Pending', 'In-Progress', 'Completed'];

const SORT_FIELDS = [
  { value: 'createdAt', label: 'Created Date' },
  { value: 'dueDate', label: 'Due Date' },
  { value: 'title', label: 'Title' },
  { value: 'status', label: 'Status' }
];

const DashboardPage = () => {
  const { user } = useAuth();
  const {
    tasks,
    pagination,
    stats,
    filters,
    loading,
    submitting,
    error,
    setStatusFilter,
    setSort,
    setPage,
    createTask,
    updateTask,
    deleteTask
  } = useTasks(true);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formServerError, setFormServerError] = useState(null);
  const [actionError, setActionError] = useState('');

  const handleOpenCreate = () => {
    setEditingTask(null);
    setFormServerError(null);
    setShowCreateForm((prev) => !prev);
  };

  const handleStartEdit = (task) => {
    setShowCreateForm(false);
    setFormServerError(null);
    setEditingTask(task);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelForm = () => {
    setShowCreateForm(false);
    setEditingTask(null);
    setFormServerError(null);
  };

  const handleFormSubmit = async (payload) => {
    setFormServerError(null);
    setActionError('');
    try {
      if (editingTask) {
        await updateTask(editingTask._id, payload);
        setEditingTask(null);
      } else {
        await createTask(payload);
        setShowCreateForm(false);
      }
    } catch (err) {
      const data = err.response?.data;
      setFormServerError({
        message: data?.message || 'Could not save task. Please check your input.',
        errors: data?.errors || []
      });
    }
  };

  const handleStatusChange = async (taskId, nextStatus) => {
    setActionError('');
    try {
      await updateTask(taskId, { status: nextStatus });
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to update task status');
    }
  };

  const handleDeleteTask = async (taskId) => {
    setActionError('');
    try {
      await deleteTask(taskId);
      if (editingTask?._id === taskId) {
        setEditingTask(null);
      }
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to delete task');
    }
  };

  return (
    <section className="dashboard container">
      <div className="dashboard-header">
        <div>
          <h1>Hello, {user?.name}</h1>
          <p className="subtitle">
            Track priorities, update progress, and stay on top of deadlines.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={handleOpenCreate}
        >
          {showCreateForm ? 'Close Form' : '+ New Task'}
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card card">
          <span className="stat-label">Total Tasks</span>
          <strong className="stat-value">{stats.total}</strong>
        </div>
        <div className="stat-card card stat-pending">
          <span className="stat-label">Pending</span>
          <strong className="stat-value">{stats.pending}</strong>
        </div>
        <div className="stat-card card stat-progress">
          <span className="stat-label">In-Progress</span>
          <strong className="stat-value">{stats.inProgress}</strong>
        </div>
        <div className="stat-card card stat-completed">
          <span className="stat-label">Completed</span>
          <strong className="stat-value">{stats.completed}</strong>
        </div>
      </div>

      {(showCreateForm || editingTask) && (
        <div className="form-section">
          <TaskForm
            initialTask={editingTask}
            onSubmit={handleFormSubmit}
            onCancel={handleCancelForm}
            submitting={submitting}
            serverError={formServerError}
          />
        </div>
      )}

      <div className="toolbar card">
        <div className="filter-tabs" role="tablist" aria-label="Filter tasks by status">
          {STATUS_FILTERS.map((statusOption) => (
            <button
              key={statusOption}
              type="button"
              role="tab"
              aria-selected={filters.status === statusOption}
              className={`filter-tab ${
                filters.status === statusOption ? 'filter-tab-active' : ''
              }`}
              onClick={() => setStatusFilter(statusOption)}
            >
              {statusOption}
            </button>
          ))}
        </div>

        <div className="sort-controls">
          <div className="sort-field">
            <label htmlFor="sort-by">Sort by</label>
            <select
              id="sort-by"
              value={filters.sortBy}
              onChange={(e) => setSort(e.target.value, filters.order)}
            >
              {SORT_FIELDS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sort-field">
            <label htmlFor="sort-order">Order</label>
            <select
              id="sort-order"
              value={filters.order}
              onChange={(e) => setSort(filters.sortBy, e.target.value)}
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </div>
        </div>
      </div>

      {(error || actionError) && (
        <div className="alert alert-error" role="alert">
          {actionError || error}
        </div>
      )}

      {loading ? (
        <div className="loading-box card">
          <div className="spinner" aria-label="Loading tasks" />
          <p>Loading your tasks...</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="empty-state card">
          <h2>No tasks found</h2>
          <p>
            {filters.status === 'All'
              ? 'Create your first task to start tracking your work.'
              : `You have no tasks marked as "${filters.status}".`}
          </p>
          {!showCreateForm && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setEditingTask(null);
                setShowCreateForm(true);
              }}
            >
              + Create Task
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="tasks-grid">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={handleStartEdit}
                onDelete={handleDeleteTask}
                onStatusChange={handleStatusChange}
                disabled={submitting}
              />
            ))}
          </div>

          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}
    </section>
  );
};

export default DashboardPage;

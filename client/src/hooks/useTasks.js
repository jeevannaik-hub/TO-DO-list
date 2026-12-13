import { useCallback, useEffect, useState } from 'react';
import {
  createTaskRequest,
  deleteTaskRequest,
  getTasksRequest,
  updateTaskRequest
} from '../services/taskService';

const DEFAULT_PAGINATION = {
  total: 0,
  page: 1,
  limit: 6,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false
};

const DEFAULT_STATS = {
  total: 0,
  pending: 0,
  inProgress: 0,
  completed: 0
};

const useTasks = (enabled = true) => {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState(DEFAULT_PAGINATION);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [filters, setFilters] = useState({
    status: 'All',
    sortBy: 'createdAt',
    order: 'desc',
    page: 1,
    limit: 6
  });
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const fetchTasks = useCallback(async () => {
    if (!enabled) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const params = {
        sortBy: filters.sortBy,
        order: filters.order,
        page: filters.page,
        limit: filters.limit
      };
      if (filters.status && filters.status !== 'All') {
        params.status = filters.status;
      }
      const res = await getTasksRequest(params);
      setTasks(res.data || []);
      setPagination(res.pagination || DEFAULT_PAGINATION);
      setStats(res.stats || DEFAULT_STATS);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [enabled, filters]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const setStatusFilter = useCallback((status) => {
    setFilters((prev) => ({
      ...prev,
      status,
      page: 1
    }));
  }, []);

  const setSort = useCallback((sortBy, order) => {
    setFilters((prev) => ({
      ...prev,
      sortBy,
      order,
      page: 1
    }));
  }, []);

  const setPage = useCallback((page) => {
    setFilters((prev) => ({
      ...prev,
      page
    }));
  }, []);

  const createTask = useCallback(
    async (payload) => {
      setSubmitting(true);
      try {
        const res = await createTaskRequest(payload);
        await fetchTasks();
        return res;
      } finally {
        setSubmitting(false);
      }
    },
    [fetchTasks]
  );

  const updateTask = useCallback(
    async (id, payload) => {
      setSubmitting(true);
      try {
        const res = await updateTaskRequest(id, payload);
        await fetchTasks();
        return res;
      } finally {
        setSubmitting(false);
      }
    },
    [fetchTasks]
  );

  const deleteTask = useCallback(
    async (id) => {
      setSubmitting(true);
      try {
        const res = await deleteTaskRequest(id);
        if (tasks.length === 1 && filters.page > 1) {
          setFilters((prev) => ({ ...prev, page: prev.page - 1 }));
        } else {
          await fetchTasks();
        }
        return res;
      } finally {
        setSubmitting(false);
      }
    },
    [fetchTasks, filters.page, tasks.length]
  );

  return {
    tasks,
    pagination,
    stats,
    filters,
    loading,
    submitting,
    error,
    fetchTasks,
    setStatusFilter,
    setSort,
    setPage,
    createTask,
    updateTask,
    deleteTask
  };
};

export default useTasks;

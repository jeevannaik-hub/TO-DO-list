import api from './api';

export const getTasksRequest = async (params) => {
  const response = await api.get('/tasks', { params });
  return response.data;
};

export const createTaskRequest = async (payload) => {
  const response = await api.post('/tasks', payload);
  return response.data;
};

export const updateTaskRequest = async (id, payload) => {
  const response = await api.put(`/tasks/${id}`, payload);
  return response.data;
};

export const deleteTaskRequest = async (id) => {
  const response = await api.delete(`/tasks/${id}`);
  return response.data;
};

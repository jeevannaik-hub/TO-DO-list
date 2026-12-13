import Task from '../models/Task.js';
import AppError from '../utils/AppError.js';

const SORT_FIELD_MAP = {
  createdAt: 'createdAt',
  dueDate: 'dueDate',
  title: 'title',
  status: 'status'
};

export const getTasks = async (req, res, next) => {
  try {
    const {
      status,
      sortBy = 'createdAt',
      order = 'desc',
      page = '1',
      limit = '6'
    } = req.query;

    const filter = { user: req.user._id };
    if (status && status !== 'All') {
      filter.status = status;
    }

    const sortField = SORT_FIELD_MAP[sortBy] || 'createdAt';
    const sortDirection = order === 'asc' ? 1 : -1;
    const sortOptions = { [sortField]: sortDirection, _id: -1 };

    const pageNumber = Math.max(parseInt(page, 10) || 1, 1);
    const limitNumber = Math.min(Math.max(parseInt(limit, 10) || 6, 1), 50);
    const skip = (pageNumber - 1) * limitNumber;

    const [tasks, total, statusCounts] = await Promise.all([
      Task.find(filter).sort(sortOptions).skip(skip).limit(limitNumber),
      Task.countDocuments(filter),
      Task.aggregate([
        { $match: { user: req.user._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ])
    ]);

    const stats = {
      total: 0,
      pending: 0,
      inProgress: 0,
      completed: 0
    };

    for (const item of statusCounts) {
      stats.total += item.count;
      if (item._id === 'Pending') {
        stats.pending = item.count;
      } else if (item._id === 'In-Progress') {
        stats.inProgress = item.count;
      } else if (item._id === 'Completed') {
        stats.completed = item.count;
      }
    }

    const totalPages = Math.max(Math.ceil(total / limitNumber), 1);

    res.status(200).json({
      success: true,
      data: tasks,
      pagination: {
        total,
        page: pageNumber,
        limit: limitNumber,
        totalPages,
        hasNextPage: pageNumber < totalPages,
        hasPrevPage: pageNumber > 1
      },
      stats
    });
  } catch (error) {
    next(error);
  }
};

export const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return next(new AppError('Task not found', 404));
    }

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (error) {
    next(error);
  }
};

export const createTask = async (req, res, next) => {
  try {
    const { title, description, status, dueDate } = req.body;

    const task = await Task.create({
      title,
      description: description || '',
      status: status || 'Pending',
      dueDate: dueDate || null,
      user: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task
    });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return next(new AppError('Task not found', 404));
    }

    const { title, description, status, dueDate } = req.body;

    if (title !== undefined) {
      task.title = title;
    }
    if (description !== undefined) {
      task.description = description;
    }
    if (status !== undefined) {
      task.status = status;
    }
    if (dueDate !== undefined) {
      task.dueDate = dueDate || null;
    }

    await task.save();

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: task
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return next(new AppError('Task not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: { id: task._id }
    });
  } catch (error) {
    next(error);
  }
};

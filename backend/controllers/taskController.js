const asyncHandler = require('express-async-handler');
const { validationResult } = require('express-validator');
const Task = require('../models/Task');

const checkValidation = (req) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const err = new Error(errors.array().map((e) => e.msg).join(', '));
    err.statusCode = 400;
    throw err;
  }
};

// @desc   Create a task
// @route  POST /api/tasks
// @access Private (any authenticated user)
const createTask = asyncHandler(async (req, res) => {
  checkValidation(req);
  const { title, description, priority, dueDate, tags, assignees } = req.body;

  const task = await Task.create({
    title,
    description,
    priority,
    dueDate,
    tags,
    assignees,
    createdBy: req.user._id,
    activity: [{ action: 'created', by: req.user._id }],
  });

  const populated = await task.populate([
    { path: 'assignees', select: 'name email avatarColor' },
    { path: 'createdBy', select: 'name email avatarColor' },
  ]);

  res.status(201).json({ success: true, task: populated });
});

// @desc   Get tasks (filterable, searchable, paginated)
// @route  GET /api/tasks
// @access Private
// Members see tasks they created or are assigned to; admins see all.
const getTasks = asyncHandler(async (req, res) => {
  const { status, priority, q, assignee, page = 1, limit = 20, scope } = req.query;

  const filter = { isArchived: false };

  if (req.user.role !== 'admin') {
    filter.$or = [{ createdBy: req.user._id }, { assignees: req.user._id }];
  } else if (scope === 'mine') {
    filter.$or = [{ createdBy: req.user._id }, { assignees: req.user._id }];
  }

  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (assignee) filter.assignees = assignee;
  if (q) filter.$text = { $search: q };

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate('assignees', 'name email avatarColor')
      .populate('createdBy', 'name email avatarColor')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Task.countDocuments(filter),
  ]);

  res.json({
    success: true,
    tasks,
    pagination: {
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum) || 1,
      limit: limitNum,
    },
  });
});

// @desc   Get single task
// @route  GET /api/tasks/:id
// @access Private
const getTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id)
    .populate('assignees', 'name email avatarColor')
    .populate('createdBy', 'name email avatarColor')
    .populate('comments.author', 'name avatarColor')
    .populate('activity.by', 'name avatarColor');

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  assertCanAccess(req, task);
  res.json({ success: true, task });
});

const assertCanAccess = (req, task) => {
  if (req.user.role === 'admin') return;
  const isOwner = task.createdBy._id
    ? task.createdBy._id.equals(req.user._id)
    : task.createdBy.equals(req.user._id);
  const isAssignee = task.assignees.some((a) =>
    a._id ? a._id.equals(req.user._id) : a.equals(req.user._id)
  );
  if (!isOwner && !isAssignee) {
    const err = new Error('Not authorized to access this task');
    err.statusCode = 403;
    throw err;
  }
};

// @desc   Update task fields (title, description, due date, tags, assignees)
// @route  PUT /api/tasks/:id
// @access Private (owner or admin)
const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  const isOwner = task.createdBy.equals(req.user._id);
  if (req.user.role !== 'admin' && !isOwner) {
    res.status(403);
    throw new Error('Only the task owner or an admin can edit this task');
  }

  const editable = ['title', 'description', 'dueDate', 'tags', 'assignees'];
  editable.forEach((field) => {
    if (req.body[field] !== undefined) task[field] = req.body[field];
  });

  task.activity.push({ action: 'updated', by: req.user._id });
  await task.save();

  const populated = await task.populate([
    { path: 'assignees', select: 'name email avatarColor' },
    { path: 'createdBy', select: 'name email avatarColor' },
  ]);

  res.json({ success: true, task: populated });
});

// @desc   Update task status (e.g. drag across kanban columns)
// @route  PATCH /api/tasks/:id/status
// @access Private (owner, assignee, or admin)
const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const valid = ['todo', 'in_progress', 'in_review', 'done'];
  if (!valid.includes(status)) {
    res.status(400);
    throw new Error(`Status must be one of: ${valid.join(', ')}`);
  }

  const task = await Task.findById(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }
  assertCanAccess(req, task);

  const previous = task.status;
  task.status = status;
  task.activity.push({
    action: 'status_changed',
    detail: `${previous} → ${status}`,
    by: req.user._id,
  });
  await task.save();

  const populated = await task.populate([
    { path: 'assignees', select: 'name email avatarColor' },
    { path: 'createdBy', select: 'name email avatarColor' },
  ]);

  res.json({ success: true, task: populated });
});

// @desc   Update task priority
// @route  PATCH /api/tasks/:id/priority
// @access Private (owner, assignee, or admin)
const updatePriority = asyncHandler(async (req, res) => {
  const { priority } = req.body;
  const valid = ['low', 'medium', 'high', 'urgent'];
  if (!valid.includes(priority)) {
    res.status(400);
    throw new Error(`Priority must be one of: ${valid.join(', ')}`);
  }

  const task = await Task.findById(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }
  assertCanAccess(req, task);

  const previous = task.priority;
  task.priority = priority;
  task.activity.push({
    action: 'priority_changed',
    detail: `${previous} → ${priority}`,
    by: req.user._id,
  });
  await task.save();

  const populated = await task.populate([
    { path: 'assignees', select: 'name email avatarColor' },
    { path: 'createdBy', select: 'name email avatarColor' },
  ]);

  res.json({ success: true, task: populated });
});

// @desc   Add a comment to a task
// @route  POST /api/tasks/:id/comments
// @access Private (owner, assignee, or admin)
const addComment = asyncHandler(async (req, res) => {
  const { text } = req.body;
  if (!text || !text.trim()) {
    res.status(400);
    throw new Error('Comment text is required');
  }

  const task = await Task.findById(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }
  assertCanAccess(req, task);

  task.comments.push({ text: text.trim(), author: req.user._id });
  await task.save();

  const populated = await task.populate('comments.author', 'name avatarColor');
  res.status(201).json({ success: true, comments: populated.comments });
});

// @desc   Delete (archive) a task
// @route  DELETE /api/tasks/:id
// @access Private (owner or admin)
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  const isOwner = task.createdBy.equals(req.user._id);
  if (req.user.role !== 'admin' && !isOwner) {
    res.status(403);
    throw new Error('Only the task owner or an admin can delete this task');
  }

  task.isArchived = true;
  await task.save();

  res.json({ success: true, message: 'Task archived' });
});

// @desc   Get task statistics for dashboard
// @route  GET /api/tasks/stats/summary
// @access Private
const getStats = asyncHandler(async (req, res) => {
  const baseFilter = { isArchived: false };
  if (req.user.role !== 'admin') {
    baseFilter.$or = [{ createdBy: req.user._id }, { assignees: req.user._id }];
  }

  const [byStatus, byPriority, total, overdue] = await Promise.all([
    Task.aggregate([{ $match: baseFilter }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Task.aggregate([{ $match: baseFilter }, { $group: { _id: '$priority', count: { $sum: 1 } } }]),
    Task.countDocuments(baseFilter),
    Task.countDocuments({
      ...baseFilter,
      dueDate: { $lt: new Date(), $ne: null },
      status: { $ne: 'done' },
    }),
  ]);

  res.json({
    success: true,
    stats: {
      total,
      overdue,
      byStatus: byStatus.reduce((acc, r) => ({ ...acc, [r._id]: r.count }), {}),
      byPriority: byPriority.reduce((acc, r) => ({ ...acc, [r._id]: r.count }), {}),
    },
  });
});

module.exports = {
  createTask,
  getTasks,
  getTask,
  updateTask,
  updateStatus,
  updatePriority,
  addComment,
  deleteTask,
  getStats,
};

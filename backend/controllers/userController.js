const asyncHandler = require('express-async-handler');
const User = require('../models/User');

// @desc   List all users (for assignee pickers, admin panel)
// @route  GET /api/users
// @access Private (any authenticated user — needed to populate assignee dropdowns)
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ isActive: true }).select(
    'name email role avatarColor createdAt'
  );
  res.json({ success: true, users });
});

// @desc   Update a user's role
// @route  PATCH /api/users/:id/role
// @access Private (admin only)
const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['admin', 'member'].includes(role)) {
    res.status(400);
    throw new Error('Role must be either "admin" or "member"');
  }

  if (req.params.id === String(req.user._id)) {
    res.status(400);
    throw new Error('You cannot change your own role');
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.role = role;
  await user.save();

  res.json({ success: true, user: user.toSafeObject() });
});

// @desc   Activate/deactivate a user account
// @route  PATCH /api/users/:id/status
// @access Private (admin only)
const updateUserStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  if (typeof isActive !== 'boolean') {
    res.status(400);
    throw new Error('isActive must be a boolean');
  }

  if (req.params.id === String(req.user._id)) {
    res.status(400);
    throw new Error('You cannot deactivate your own account');
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.isActive = isActive;
  await user.save();

  res.json({ success: true, user: user.toSafeObject() });
});

module.exports = { getUsers, updateUserRole, updateUserStatus };

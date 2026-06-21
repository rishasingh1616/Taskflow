const express = require('express');
const { body } = require('express-validator');
const {
  createTask,
  getTasks,
  getTask,
  updateTask,
  updateStatus,
  updatePriority,
  addComment,
  deleteTask,
  getStats,
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // every task route requires authentication

router.get('/stats/summary', getStats);

router
  .route('/')
  .get(getTasks)
  .post(
    [
      body('title').trim().notEmpty().withMessage('Task title is required'),
      body('priority')
        .optional()
        .isIn(['low', 'medium', 'high', 'urgent'])
        .withMessage('Invalid priority value'),
    ],
    createTask
  );

router.route('/:id').get(getTask).put(updateTask).delete(deleteTask);

router.patch('/:id/status', updateStatus);
router.patch('/:id/priority', updatePriority);
router.post('/:id/comments', addComment);

module.exports = router;

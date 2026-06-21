import { useState, useEffect } from 'react';
import { X, Trash2, Send } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { taskApi } from '../api/tasks';
import PriorityBadge from './PriorityBadge';
import Avatar from './Avatar';

const statusLabels = {
  todo: 'To do',
  in_progress: 'In progress',
  in_review: 'In review',
  done: 'Done',
};

export default function TaskDrawer({ taskId, open, onClose, onChanged, currentUser }) {
  const [task, setTask] = useState(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (open && taskId) load();
  }, [open, taskId]);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await taskApi.get(taskId);
      setTask(data.task);
    } catch {
      toast.error('Could not load task');
    } finally {
      setLoading(false);
    }
  };

  const changeStatus = async (status) => {
    try {
      await taskApi.updateStatus(taskId, status);
      load();
      onChanged();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status');
    }
  };

  const changePriority = async (priority) => {
    try {
      await taskApi.updatePriority(taskId, priority);
      load();
      onChanged();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update priority');
    }
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      await taskApi.addComment(taskId, comment);
      setComment('');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not post comment');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Archive this task?')) return;
    try {
      await taskApi.remove(taskId);
      toast.success('Task archived');
      onChanged();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not archive task');
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink-950/40 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-card">
        <div className="flex items-center justify-between border-b border-mist-200 px-5 py-4">
          <span className="text-xs font-medium uppercase tracking-wide text-ink-600">Task</span>
          <div className="flex items-center gap-1">
            <button
              onClick={handleDelete}
              className="rounded-md p-1.5 text-ink-600 hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 size={16} />
            </button>
            <button onClick={onClose} className="rounded-md p-1.5 text-ink-600 hover:bg-mist-100">
              <X size={18} />
            </button>
          </div>
        </div>

        {loading || !task ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-mist-300 border-t-amber-500" />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-5 py-4">
            <h2 className="font-display text-xl font-semibold text-ink-900">{task.title}</h2>
            {task.description && (
              <p className="mt-2 whitespace-pre-wrap text-sm text-ink-700">{task.description}</p>
            )}

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-600">Status</label>
                <select
                  value={task.status}
                  onChange={(e) => changeStatus(e.target.value)}
                  className="w-full rounded-lg border border-mist-300 px-2.5 py-1.5 text-sm focus:border-amber-500 focus:outline-none"
                >
                  {Object.entries(statusLabels).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-600">Priority</label>
                <select
                  value={task.priority}
                  onChange={(e) => changePriority(e.target.value)}
                  className="w-full rounded-lg border border-mist-300 px-2.5 py-1.5 text-sm capitalize focus:border-amber-500 focus:outline-none"
                >
                  {['low', 'medium', 'high', 'urgent'].map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <span className="text-xs font-medium text-ink-600">Assignees:</span>
              <div className="flex -space-x-2">
                {task.assignees?.length ? (
                  task.assignees.map((a) => (
                    <Avatar key={a._id} name={a.name} color={a.avatarColor} size={26} />
                  ))
                ) : (
                  <span className="text-xs text-ink-600">Unassigned</span>
                )}
              </div>
            </div>

            <div className="mt-6">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-600">
                Comments
              </h3>
              <div className="space-y-3">
                {task.comments?.length === 0 && (
                  <p className="text-sm text-ink-600">No comments yet.</p>
                )}
                {task.comments?.map((c) => (
                  <div key={c._id} className="flex gap-2.5">
                    <Avatar name={c.author?.name} color={c.author?.avatarColor} size={26} />
                    <div className="flex-1 rounded-lg bg-mist-100 px-3 py-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-ink-900">
                          {c.author?.name}
                        </span>
                        <span className="text-[11px] text-ink-600">
                          {format(new Date(c.createdAt), 'MMM d, h:mm a')}
                        </span>
                      </div>
                      <p className="mt-0.5 text-sm text-ink-800">{c.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={submitComment} className="mt-3 flex gap-2">
                <input
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 rounded-lg border border-mist-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="flex items-center justify-center rounded-lg bg-ink-900 px-3 text-white hover:bg-ink-800"
                >
                  <Send size={15} />
                </button>
              </form>
            </div>

            <div className="mt-6">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-600">
                Activity
              </h3>
              <ul className="space-y-2 border-l border-mist-200 pl-3">
                {task.activity?.slice().reverse().map((a, i) => (
                  <li key={i} className="text-xs text-ink-600">
                    <span className="font-medium text-ink-800">{a.by?.name}</span>{' '}
                    {a.action.replace('_', ' ')}
                    {a.detail ? ` — ${a.detail}` : ''} ·{' '}
                    {format(new Date(a.at), 'MMM d, h:mm a')}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

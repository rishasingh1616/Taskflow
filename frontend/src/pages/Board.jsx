import { useEffect, useState, useCallback } from 'react';
import { Plus, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import AppShell from '../components/AppShell';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import TaskDrawer from '../components/TaskDrawer';
import { taskApi, userApi } from '../api/tasks';
import { useAuth } from '../context/AuthContext';

const columns = [
  { key: 'todo', label: 'To do', dot: 'bg-flow-todo' },
  { key: 'in_progress', label: 'In progress', dot: 'bg-flow-progress' },
  { key: 'in_review', label: 'In review', dot: 'bg-flow-review' },
  { key: 'done', label: 'Done', dot: 'bg-flow-done' },
];

export default function Board() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerTaskId, setDrawerTaskId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadTasks = useCallback(async () => {
    try {
      const { data } = await taskApi.list({ q: search || undefined, limit: 100 });
      setTasks(data.tasks);
    } catch {
      toast.error('Could not load tasks');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    userApi.list().then(({ data }) => setUsers(data.users)).catch(() => {});
  }, []);

  useEffect(() => {
    const timeout = setTimeout(loadTasks, 250);
    return () => clearTimeout(timeout);
  }, [loadTasks]);

  const handleDragStart = (e, task) => {
    e.dataTransfer.setData('taskId', task._id);
  };

  const handleDrop = async (e, status) => {
    e.preventDefault();
    setDragOverCol(null);
    const taskId = e.dataTransfer.getData('taskId');
    const task = tasks.find((t) => t._id === taskId);
    if (!task || task.status === status) return;

    setTasks((prev) => prev.map((t) => (t._id === taskId ? { ...t, status } : t)));
    try {
      await taskApi.updateStatus(taskId, status);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not move task');
      loadTasks();
    }
  };

  return (
    <AppShell>
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-mist-200 bg-white px-8 py-5">
          <div>
            <h1 className="font-display text-2xl font-semibold text-ink-900">Board</h1>
            <p className="text-sm text-ink-600">Drag tasks across the flow as work progresses.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-600" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks..."
                className="w-56 rounded-lg border border-mist-300 py-2 pl-9 pr-3 text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>
            <button
              onClick={() => setModalOpen(true)}
              className="flex items-center gap-1.5 rounded-lg bg-ink-900 px-4 py-2 text-sm font-semibold text-white hover:bg-ink-800"
            >
              <Plus size={16} />
              New task
            </button>
          </div>
        </header>

        <div className="flex flex-1 gap-4 overflow-x-auto px-8 py-6">
          {columns.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.key);
            return (
              <div
                key={col.key}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverCol(col.key);
                }}
                onDragLeave={() => setDragOverCol(null)}
                onDrop={(e) => handleDrop(e, col.key)}
                className={`flex w-72 shrink-0 flex-col rounded-xl border ${
                  dragOverCol === col.key
                    ? 'border-amber-400 bg-amber-50/40'
                    : 'border-mist-200 bg-mist-100/60'
                } p-3`}
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                    <h3 className="text-sm font-semibold text-ink-800">{col.label}</h3>
                  </div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-ink-600">
                    {colTasks.length}
                  </span>
                </div>

                <div className="scrollbar-thin flex-1 space-y-2.5 overflow-y-auto">
                  {colTasks.map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      onDragStart={handleDragStart}
                      onClick={() => setDrawerTaskId(task._id)}
                    />
                  ))}
                  {!loading && colTasks.length === 0 && (
                    <p className="px-1 py-6 text-center text-xs text-ink-600">No tasks here yet</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <TaskModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={loadTasks}
        users={users}
      />
      <TaskDrawer
        taskId={drawerTaskId}
        open={Boolean(drawerTaskId)}
        onClose={() => setDrawerTaskId(null)}
        onChanged={loadTasks}
        currentUser={user}
      />
    </AppShell>
  );
}

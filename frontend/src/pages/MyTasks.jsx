import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import AppShell from '../components/AppShell';
import PriorityBadge from '../components/PriorityBadge';
import TaskDrawer from '../components/TaskDrawer';
import { taskApi } from '../api/tasks';
import { useAuth } from '../context/AuthContext';

const statusLabels = {
  todo: 'To do',
  in_progress: 'In progress',
  in_review: 'In review',
  done: 'Done',
};

export default function MyTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [drawerTaskId, setDrawerTaskId] = useState(null);

  const load = async () => {
    try {
      const [taskRes, statsRes] = await Promise.all([
        taskApi.list({ scope: 'mine', limit: 100 }),
        taskApi.stats(),
      ]);
      setTasks(taskRes.data.tasks);
      setStats(statsRes.data.stats);
    } catch {
      toast.error('Could not load your tasks');
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <AppShell>
      <header className="border-b border-mist-200 bg-white px-8 py-5">
        <h1 className="font-display text-2xl font-semibold text-ink-900">My tasks</h1>
        <p className="text-sm text-ink-600">Everything you created or are assigned to.</p>
      </header>

      {stats && (
        <div className="grid grid-cols-4 gap-4 px-8 pt-6">
          <StatCard label="Total" value={stats.total} />
          <StatCard label="In progress" value={stats.byStatus.in_progress || 0} accent="text-amber-600" />
          <StatCard label="Done" value={stats.byStatus.done || 0} accent="text-flow-done" />
          <StatCard label="Overdue" value={stats.overdue} accent="text-rose-600" />
        </div>
      )}

      <div className="px-8 py-6">
        <div className="overflow-hidden rounded-xl border border-mist-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-mist-200 bg-mist-50 text-left text-xs uppercase tracking-wide text-ink-600">
              <tr>
                <th className="px-4 py-3 font-medium">Task</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Priority</th>
                <th className="px-4 py-3 font-medium">Due</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr
                  key={t._id}
                  onClick={() => setDrawerTaskId(t._id)}
                  className="cursor-pointer border-b border-mist-100 last:border-0 hover:bg-mist-50"
                >
                  <td className="px-4 py-3 font-medium text-ink-900">{t.title}</td>
                  <td className="px-4 py-3 text-ink-700">{statusLabels[t.status]}</td>
                  <td className="px-4 py-3">
                    <PriorityBadge priority={t.priority} />
                  </td>
                  <td className="px-4 py-3 text-ink-600">
                    {t.dueDate ? format(new Date(t.dueDate), 'MMM d, yyyy') : '—'}
                  </td>
                </tr>
              ))}
              {tasks.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-ink-600">
                    No tasks assigned to you yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <TaskDrawer
        taskId={drawerTaskId}
        open={Boolean(drawerTaskId)}
        onClose={() => setDrawerTaskId(null)}
        onChanged={load}
        currentUser={user}
      />
    </AppShell>
  );
}

function StatCard({ label, value, accent = 'text-ink-900' }) {
  return (
    <div className="rounded-xl border border-mist-200 bg-white px-4 py-3.5">
      <p className="text-xs font-medium uppercase tracking-wide text-ink-600">{label}</p>
      <p className={`mt-1 font-display text-2xl font-semibold ${accent}`}>{value}</p>
    </div>
  );
}

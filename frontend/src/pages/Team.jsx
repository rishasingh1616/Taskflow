import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import AppShell from '../components/AppShell';
import Avatar from '../components/Avatar';
import { userApi } from '../api/tasks';
import { useAuth } from '../context/AuthContext';

export default function Team() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);

  const load = async () => {
    try {
      const { data } = await userApi.list();
      setUsers(data.users);
    } catch {
      toast.error('Could not load team members');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const changeRole = async (id, role) => {
    try {
      await userApi.updateRole(id, role);
      toast.success('Role updated');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update role');
    }
  };

  const toggleActive = async (id, isActive) => {
    try {
      await userApi.updateStatus(id, !isActive);
      toast.success(!isActive ? 'User reactivated' : 'User deactivated');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status');
    }
  };

  return (
    <AppShell>
      <header className="border-b border-mist-200 bg-white px-8 py-5">
        <h1 className="font-display text-2xl font-semibold text-ink-900">Team</h1>
        <p className="text-sm text-ink-600">Manage roles and access for your workspace.</p>
      </header>

      <div className="px-8 py-6">
        <div className="overflow-hidden rounded-xl border border-mist-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-mist-200 bg-mist-50 text-left text-xs uppercase tracking-wide text-ink-600">
              <tr>
                <th className="px-4 py-3 font-medium">Member</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-b border-mist-100 last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={u.name} color={u.avatarColor} size={28} />
                      <div>
                        <p className="font-medium text-ink-900">{u.name}</p>
                        <p className="text-xs text-ink-600">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 capitalize text-ink-700">{u.role}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        u.isActive ? 'bg-flow-done/15 text-flow-done' : 'bg-mist-200 text-ink-600'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u._id !== me.id && (
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => changeRole(u._id, u.role === 'admin' ? 'member' : 'admin')}
                          className="rounded-lg border border-mist-300 px-3 py-1.5 text-xs font-medium text-ink-700 hover:border-ink-600"
                        >
                          Make {u.role === 'admin' ? 'member' : 'admin'}
                        </button>
                        <button
                          onClick={() => toggleActive(u._id, u.isActive)}
                          className="rounded-lg border border-mist-300 px-3 py-1.5 text-xs font-medium text-ink-700 hover:border-rose-400 hover:text-rose-600"
                        >
                          {u.isActive ? 'Deactivate' : 'Reactivate'}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}

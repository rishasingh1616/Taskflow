import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutGrid, ListChecks, Users, LogOut, Workflow } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';
import toast from 'react-hot-toast';

const navItems = [
  { to: '/board', label: 'Board', icon: LayoutGrid },
  { to: '/tasks', label: 'My tasks', icon: ListChecks },
];

export default function AppShell({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out');
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-mist-50">
      <aside className="flex w-64 shrink-0 flex-col justify-between border-r border-mist-200 bg-ink-950 text-mist-100">
        <div>
          <div className="flex items-center gap-2 px-6 py-6">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-ink-950">
              <Workflow size={18} strokeWidth={2.5} />
            </div>
            <span className="font-display text-xl font-semibold tracking-tight text-white">
              TaskFlow
            </span>
          </div>

          <nav className="mt-4 flex flex-col gap-1 px-3">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-ink-800 text-amber-400'
                      : 'text-mist-300 hover:bg-ink-900 hover:text-white'
                  }`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
            {user?.role === 'admin' && (
              <NavLink
                to="/team"
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-ink-800 text-amber-400'
                      : 'text-mist-300 hover:bg-ink-900 hover:text-white'
                  }`
                }
              >
                <Users size={18} />
                Team
              </NavLink>
            )}
          </nav>
        </div>

        <div className="border-t border-ink-800 px-4 py-4">
          <div className="flex items-center gap-3 rounded-lg px-2 py-2">
            <Avatar name={user?.name} color={user?.avatarColor} size={34} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{user?.name}</p>
              <p className="truncate text-xs capitalize text-mist-300">{user?.role}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="rounded-md p-1.5 text-mist-300 transition-colors hover:bg-ink-800 hover:text-amber-400"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}

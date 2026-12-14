import { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Trophy,
  Radio,
  PlusCircle,
  BarChart3,
  Users,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Home,
  GraduationCap,
  UserCircle,
  ClipboardCheck,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';

const MENU_BY_ROLE = {
  student: [
    { to: '/student/dashboard', label: 'Student Dashboard', icon: LayoutDashboard },
    { to: '/courses', label: 'Programming Courses', icon: GraduationCap },
    { to: '/quizzes', label: 'Quiz Library', icon: BookOpen },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { to: '/live', label: 'Join Live Quiz', icon: Radio },
    { to: '/student/profile', label: 'My Profile', icon: UserCircle },
  ],
  host: [
    { to: '/host/dashboard', label: 'Host Dashboard', icon: LayoutDashboard },
    { to: '/host/quizzes/new', label: 'Create Quiz', icon: PlusCircle },
    { to: '/host/analytics', label: 'Quiz Results', icon: BarChart3 },
    { to: '/host/live', label: 'Live Quiz Host', icon: Radio },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Admin Overview', icon: ShieldCheck },
    { to: '/admin/courses', label: 'Manage Courses', icon: GraduationCap },
    { to: '/admin/quizzes', label: 'Manage Quizzes', icon: BookOpen },
    { to: '/admin/results', label: 'Quiz Results', icon: ClipboardCheck },
    { to: '/admin/users', label: 'Students & Hosts', icon: Users },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const items = MENU_BY_ROLE[user?.role] || MENU_BY_ROLE.student;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="dashboard-shell">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 0.4rem' }}>
          <Link to="/" onClick={() => setSidebarOpen(false)}>
            <Logo size={32} />
          </Link>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
          <Link to="/" className="sidebar-link" onClick={() => setSidebarOpen(false)}>
            <Home size={18} />
            <span>Back to Home</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="sidebar-link"
            style={{ border: 'none', background: 'transparent', cursor: 'pointer', textAlign: 'left', color: '#FFAD87' }}
          >
            <LogOut size={18} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.4)',
            zIndex: 40,
          }}
        />
      )}

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>
            <span className="badge badge-purple" style={{ textTransform: 'capitalize' }}>
              {user?.role} Portal
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{user?.name}</div>
              <div className="text-xs text-muted">{user?.email}</div>
            </div>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '12px',
                background: 'var(--gradient-brand)',
                color: '#21172E',
                fontWeight: 800,
                fontSize: '0.85rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {initials}
            </div>
          </div>
        </header>

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

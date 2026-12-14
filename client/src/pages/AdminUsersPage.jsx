import { useEffect, useState } from 'react';
import { Search, UserCheck, UserX, Trash2, AlertCircle } from 'lucide-react';
import { adminAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminAPI.users({
        role: roleFilter,
        q: search || undefined,
      });
      setUsers(res.data.users || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(loadUsers, 200);
    return () => clearTimeout(t);
  }, [roleFilter, search]);

  const toggleStatus = async (u) => {
    try {
      await adminAPI.updateUser(u._id, { isActive: !u.isActive });
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update user status.');
    }
  };

  const changeRole = async (u, nextRole) => {
    try {
      await adminAPI.updateUser(u._id, { role: nextRole });
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to change user role.');
    }
  };

  const handleDelete = async (u) => {
    if (!window.confirm(`Permanently remove user "${u.name}"?`)) return;
    try {
      await adminAPI.deleteUser(u._id);
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete user.');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.65rem', marginBottom: '0.25rem' }}>Manage Users & Host Accounts</h1>
        <p className="text-muted text-sm">Filter by role, activate or deactivate accounts, or promote users.</p>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 220px', gap: '0.85rem' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
            <input
              type="text"
              className="input"
              style={{ paddingLeft: '2.4rem' }}
              placeholder="Search by name, email, or institution..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="all">All Roles</option>
            <option value="student">Students</option>
            <option value="host">Hosts (Educators)</option>
            <option value="admin">Administrators</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading accounts..." />
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Activity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isSelf = u._id === currentUser?._id;
                return (
                  <tr key={u._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{u.name}</div>
                      <div className="text-xs text-muted">{u.email}</div>
                      {u.institution && <div className="text-xs text-muted">{u.institution}</div>}
                    </td>
                    <td>
                      <select
                        className="select"
                        style={{ width: '130px', padding: '0.35rem 0.5rem', fontSize: '0.84rem' }}
                        value={u.role}
                        disabled={isSelf}
                        onChange={(e) => changeRole(u, e.target.value)}
                      >
                        <option value="student">Student</option>
                        <option value="host">Host</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="text-sm">
                      {u.role === 'host'
                        ? `${u.quizzesCreated} quizzes created`
                        : `${u.quizzesAttempted} quizzes taken`}
                    </td>
                    <td>
                      <span className={`badge ${u.isActive ? 'badge-easy' : 'badge-hard'}`}>
                        {u.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.45rem' }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          disabled={isSelf}
                          onClick={() => toggleStatus(u)}
                          title={u.isActive ? 'Deactivate' : 'Activate'}
                        >
                          {u.isActive ? <UserX size={14} /> : <UserCheck size={14} />}
                          {u.isActive ? 'Disable' : 'Enable'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={isSelf}
                          onClick={() => handleDelete(u)}
                          title="Delete User"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { Save, UserCircle, CheckCircle2, AlertCircle } from 'lucide-react';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function StudentProfilePage() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [institution, setInstitution] = useState(user?.institution || '');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');
    setError('');
    try {
      const res = await authAPI.updateProfile({ name, institution });
      localStorage.setItem('quizify_user', JSON.stringify(res.data.user));
      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: '640px' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <span className="badge badge-blue" style={{ marginBottom: '0.5rem' }}>
          <UserCircle size={14} /> Student Profile
        </span>
        <h1 style={{ fontSize: '1.65rem', marginBottom: '0.25rem' }}>Personal Account Details</h1>
        <p className="text-muted text-sm">Keep your academic profile up to date.</p>
      </div>

      {success && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="card">
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label" htmlFor="prof-name">Full Name</label>
            <input
              id="prof-name"
              type="text"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prof-email">Email Address</label>
            <input
              id="prof-email"
              type="email"
              className="input"
              value={user?.email || ''}
              disabled
              style={{ background: 'var(--surface-subtle)', cursor: 'not-allowed' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prof-inst">Institution / Semester</label>
            <input
              id="prof-inst"
              type="text"
              className="input"
              placeholder="e.g., B.Tech CSE - Semester 5"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Role</label>
            <div>
              <span className="badge badge-purple" style={{ textTransform: 'capitalize' }}>
                {user?.role}
              </span>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}

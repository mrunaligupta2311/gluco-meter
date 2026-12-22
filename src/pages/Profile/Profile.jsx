import { useState } from 'react';
import { Save, UserRound } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { authService } from '../../services/authService';
import '../../styles/pages.css';
import './Profile.css';

export default function Profile() {
  const { user, setUser } = useApp();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const response = await authService.updateProfile({
        name: form.name.trim(),
        email: form.email.trim(),
      });

      if (response.user) {
        setUser(response.user);
        setForm({
          name: response.user.name || '',
          email: response.user.email || '',
        });
      }
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Unable to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-top">
        <div>
          <h1 className="page-title">My profile</h1>
          <p className="page-description">
            Manage your personal account information.
          </p>
        </div>
      </div>

      <section className="panel profile-panel">
        <div className="profile-intro">
          <div className="profile-avatar"><UserRound size={29} /></div>
          <div>
            <strong>{user?.name}</strong>
            <span>Personal account</span>
          </div>
        </div>

        <form onSubmit={submit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Full name</label>
              <input
                required
                minLength={2}
                maxLength={80}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Email address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>

          {message && <p className="profile-saved">{message}</p>}
          {error && <p className="profile-saved">{error}</p>}

          <button className="primary-btn profile-save" disabled={loading}>
            <Save size={16} />
            {loading ? 'Saving...' : 'Save profile'}
          </button>
        </form>
      </section>
    </div>
  );
}

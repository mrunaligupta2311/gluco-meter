import { useState } from 'react';
import { LockKeyhole, ShieldCheck } from 'lucide-react';
import { settingsService } from '../../services/settingsService';
import '../../styles/pages.css';
import './Settings.css';

export default function Settings() {
  const [saved, setSaved] = useState('');
  const [error, setError] = useState('');
  const [password, setPassword] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordBusy, setPasswordBusy] = useState(false);



  const changePassword = async event => {
    event.preventDefault();
    setError('');
    setSaved('');

    if (password.newPassword !== password.confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    if (password.newPassword.length < 8) {
      setError('New password must contain at least 8 characters.');
      return;
    }

    setPasswordBusy(true);

    try {
      const response = await settingsService.changePassword({
        currentPassword: password.currentPassword,
        newPassword: password.newPassword
      });

      setSaved(response.message || 'Password changed successfully.');
      setPassword({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (err) {
      setError(err.message || 'Unable to change password.');
    } finally {
      setPasswordBusy(false);
    }
  };

  return (
    <div>
      <div className="page-top">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-description">Manage your password and account security.</p>
        </div>
      </div>

      <section className="panel settings-panel">

        <div className="settings-section">
          <div className="settings-icon"><LockKeyhole /></div>
          <div className="settings-section-content">
            <h2 className="panel-title">Change password</h2>
            <p>Use your current password to set a new password for your account.</p>

            <form className="password-form" onSubmit={changePassword}>
              <div className="form-group">
                <label>Current password</label>
                <input
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password.currentPassword}
                  onChange={e => setPassword({ ...password, currentPassword: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>New password</label>
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength="8"
                  required
                  value={password.newPassword}
                  onChange={e => setPassword({ ...password, newPassword: e.target.value })}
                />
                <small>At least 8 characters.</small>
              </div>
              <div className="form-group">
                <label>Confirm new password</label>
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength="8"
                  required
                  value={password.confirmPassword}
                  onChange={e => setPassword({ ...password, confirmPassword: e.target.value })}
                />
              </div>
              <button className="primary-btn" disabled={passwordBusy}>
                {passwordBusy ? 'Updating...' : 'Update password'}
              </button>
            </form>
          </div>
        </div>

        <div className="settings-section settings-data-info">
          <div className="settings-icon"><ShieldCheck /></div>
          <div className="settings-section-content">
            <h2 className="panel-title">Account data and security</h2>
            <p>Your glucose readings and account information are stored in the application's cloud PostgreSQL database. API access requires authentication, and reading records are scoped to the signed-in account. There is no public account or privacy toggle.</p>
            <p className="settings-security-note">Keep your password private and sign out when using a shared device.</p>
          </div>
        </div>

        {saved && <p className="settings-saved">{saved}</p>}
        {error && <p className="settings-error">{error}</p>}
      </section>
    </div>
  );
}

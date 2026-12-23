import { useEffect, useState } from 'react';
import { Bell, LockKeyhole, Save, ShieldCheck } from 'lucide-react';
import { settingsService } from '../../services/settingsService';
import '../../styles/pages.css';
import './Settings.css';

export default function Settings() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState('');
  const [error, setError] = useState('');
  const [password, setPassword] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordBusy, setPasswordBusy] = useState(false);

  useEffect(() => {
    let active = true;

    settingsService.get()
      .then(response => {
        if (!response?.preferences) {
          throw new Error('The server did not return account preferences.');
        }
        if (active) setSettings(response.preferences);
      })
      .catch(err => {
        if (active) setError(err.message || 'Unable to load preferences.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const toggle = key => {
    if (!settings) return;
    setSettings(current => ({ ...current, [key]: !current[key] }));
    setSaved('');
    setError('');
  };

  const save = async () => {
    if (!settings) return;

    setSaving(true);
    setSaved('');
    setError('');

    try {
      const response = await settingsService.update(settings);
      if (!response?.preferences) {
        throw new Error('The server did not confirm saved preferences.');
      }
      setSettings(response.preferences);
      setSaved('Preferences saved to your account.');
    } catch (err) {
      setError(err.message || 'Unable to save preferences.');
    } finally {
      setSaving(false);
    }
  };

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
          <p className="page-description">Manage your security and app preferences.</p>
        </div>
      </div>

      <section className="panel settings-panel">
        <div className="settings-section">
          <div className="settings-icon"><Bell /></div>
          <div className="settings-section-content">
            <h2 className="panel-title">Notifications</h2>
            <p>Manage your reminder preferences.</p>

            {loading ? (
              <p className="settings-saved">Loading preferences from your account...</p>
            ) : settings ? (
              <>
                <div className="setting-row">
                  <div>
                    <strong>Reading reminders</strong>
                    <span>Enable reminders to record your glucose readings.</span>
                  </div>
                  <button
                    type="button"
                    className={`switch ${settings.reminders ? 'on' : ''}`}
                    onClick={() => toggle('reminders')}
                    aria-label="Toggle reading reminders"
                    aria-pressed={settings.reminders}
                  />
                </div>

                <div className="setting-row">
                  <div>
                    <strong>Weekly summary</strong>
                    <span>Enable a weekly overview preference for your account.</span>
                  </div>
                  <button
                    type="button"
                    className={`switch ${settings.weekly ? 'on' : ''}`}
                    onClick={() => toggle('weekly')}
                    aria-label="Toggle weekly summary"
                    aria-pressed={settings.weekly}
                  />
                </div>

                <button
                  className="primary-btn settings-save"
                  onClick={save}
                  disabled={saving || loading}
                >
                  <Save size={15} />
                  {saving ? 'Saving...' : 'Save preferences'}
                </button>
              </>
            ) : (
              <p className="settings-error">Account preferences are unavailable. Retry after reconnecting to the server.</p>
            )}
          </div>
        </div>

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

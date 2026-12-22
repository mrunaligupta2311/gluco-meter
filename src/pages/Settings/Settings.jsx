import { useState } from 'react';
import { Bell, ShieldCheck, Save } from 'lucide-react';
import '../../styles/pages.css';
import './Settings.css';

const STORAGE_KEY = 'gm_preferences';

const defaults = {
  reminders: true,
  weekly: false,
  privacy: true,
};

function loadPreferences() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? { ...defaults, ...JSON.parse(stored) } : defaults;
  } catch {
    return defaults;
  }
}

export default function Settings() {
  const [settings, setSettings] = useState(loadPreferences);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const toggle = (key) => {
    setSettings((current) => ({ ...current, [key]: !current[key] }));
    setSaved(false);
    setError('');
  };

  const save = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      setSaved(true);
      setError('');
    } catch {
      setError('Unable to save preferences in this browser.');
    }
  };

  return (
    <div>
      <div className="page-top">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-description">Manage your app preferences.</p>
        </div>
      </div>

      <section className="panel settings-panel">
        <div className="settings-section">
          <div className="settings-icon"><Bell /></div>
          <div className="settings-section-content">
            <h2 className="panel-title">Notifications</h2>
            <p>Choose which reminders you would like to receive.</p>

            <div className="setting-row">
              <div>
                <strong>Reading reminders</strong>
                <span>Remind me to record my glucose readings.</span>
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
                <span>Receive a weekly overview of recorded readings.</span>
              </div>
              <button
                type="button"
                className={`switch ${settings.weekly ? 'on' : ''}`}
                onClick={() => toggle('weekly')}
                aria-label="Toggle weekly summary"
                aria-pressed={settings.weekly}
              />
            </div>
          </div>
        </div>

        <div className="settings-section">
          <div className="settings-icon"><ShieldCheck /></div>
          <div className="settings-section-content">
            <h2 className="panel-title">Privacy</h2>
            <p>Control how your personal health information is handled.</p>
            <div className="setting-row">
              <div>
                <strong>Private account</strong>
                <span>Your readings are intended for your account only.</span>
              </div>
              <button
                type="button"
                className={`switch ${settings.privacy ? 'on' : ''}`}
                onClick={() => toggle('privacy')}
                aria-label="Toggle private account"
                aria-pressed={settings.privacy}
              />
            </div>
          </div>
        </div>

        {saved && <p className="settings-saved">Preferences saved on this device.</p>}
        {error && <p className="settings-saved">{error}</p>}

        <button className="primary-btn" onClick={save}>
          <Save size={16} /> Save preferences
        </button>
      </section>
    </div>
  );
}

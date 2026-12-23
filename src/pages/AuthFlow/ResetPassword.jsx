import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authService } from '../../services/authService';
import './AuthFlow.css';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const result = await authService.resetPassword(token, password);
      setMessage(result.message || 'Password reset successfully. You can now sign in.');
    } catch (err) {
      setError(err.message || 'Reset link is invalid or expired.');
    } finally {
      setLoading(false);
    }
  };

  return <main className="auth-flow-page"><section className="auth-flow-card">
    <div className="auth-flow-brand">Sweety<span>.</span></div>
    <div className="auth-flow-icon">⌘</div>
    <h1>Reset password</h1>
    <p className="auth-flow-description">Choose a new password for your account.</p>
    {!token && <div className="auth-flow-message is-error">Reset token missing. Request a new link.</div>}
    {message && <div className="auth-flow-message is-success">{message}</div>}
    {error && <div className="auth-flow-message is-error">{error}</div>}
    {token && !message && <form onSubmit={submit} className="auth-flow-form">
      <label htmlFor="new-password">New password</label>
      <input id="new-password" type="password" value={password} onChange={e => setPassword(e.target.value)} minLength={8} autoComplete="new-password" required />
      <label htmlFor="confirm-password">Confirm password</label>
      <input id="confirm-password" type="password" value={confirm} onChange={e => setConfirm(e.target.value)} minLength={8} autoComplete="new-password" required />
      <button disabled={loading}>{loading ? 'Updating...' : 'Update password'}</button>
    </form>}
    <Link className="auth-flow-link" to="/login">Back to sign in</Link>
  </section></main>;
}

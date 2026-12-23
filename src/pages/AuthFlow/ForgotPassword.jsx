import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../../services/authService';
import './AuthFlow.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const result = await authService.forgotPassword(email.trim());
      setMessage(result.message || 'If an account exists, a reset link will be sent.');
    } catch (err) {
      setError(err.message || 'Unable to process request.');
    } finally {
      setLoading(false);
    }
  };

  return <main className="auth-flow-page"><section className="auth-flow-card">
    <div className="auth-flow-brand">Sweety<span>.</span></div>
    <div className="auth-flow-icon">⌁</div>
    <h1>Forgot password?</h1>
    <p className="auth-flow-description">Enter your registered email to receive a password reset link.</p>
    {message && <div className="auth-flow-message is-success">{message}</div>}
    {error && <div className="auth-flow-message is-error">{error}</div>}
    <form onSubmit={submit} className="auth-flow-form">
      <label htmlFor="recovery-email">Email address</label>
      <input id="recovery-email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
      <button disabled={loading}>{loading ? 'Sending...' : 'Send reset link'}</button>
    </form>
    <Link className="auth-flow-link" to="/login">Back to sign in</Link>
  </section></main>;
}

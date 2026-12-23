import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { authService } from '../../services/authService';
import './AuthFlow.css';

export default function VerifyEmail() {
  const location = useLocation();
  const [params] = useSearchParams();
  const [email, setEmail] = useState(location.state?.email || '');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = params.get('token');
    if (!token) return;
    let active = true;
    authService.verifyEmail(token).then(() => {
      if (active) {
        setStatus('success');
        setMessage('Email verified successfully. You can now sign in.');
      }
    }).catch(error => {
      if (active) {
        setStatus('error');
        setMessage(error.message || 'Verification link is invalid or expired.');
      }
    });
    return () => { active = false; };
  }, [params]);

  const resend = async e => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const result = await authService.resendVerification(email.trim());
      setStatus('sent');
      setMessage(result.message || 'Verification email sent. Check your inbox.');
    } catch (error) {
      setStatus('error');
      setMessage(error.message || 'Unable to send verification email.');
    } finally {
      setLoading(false);
    }
  };

  return <main className="auth-flow-page"><section className="auth-flow-card">
    <div className="auth-flow-brand">Sweety<span>.</span></div>
    <div className="auth-flow-icon">✉</div>
    <h1>Verify your email</h1>
    <p className="auth-flow-description">Verify your email address to securely access your account.</p>
    {(status === 'loading' || (params.get('token') && status === 'idle')) && <p>Verifying your email...</p>}
    {message && <div className={`auth-flow-message ${status === 'error' ? 'is-error' : 'is-success'}`} role="status">{message}</div>}
    {status !== 'success' && <form onSubmit={resend} className="auth-flow-form">
      <label htmlFor="verify-email">Email address</label>
      <input id="verify-email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
      <button disabled={loading}>{loading ? 'Sending...' : 'Resend verification link'}</button>
    </form>}
    <Link className="auth-flow-link" to="/login">Back to sign in</Link>
  </section></main>;
}

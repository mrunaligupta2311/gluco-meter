import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Mail, ShieldCheck, ArrowRight, RefreshCw } from 'lucide-react';
import { authService } from '../../services/authService';
import './AuthFlow.css';

export default function VerifyEmail() {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || '');
  const [otp, setOtp] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const verify = async e => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter a valid 6-digit OTP.');
      return;
    }

    setLoading(true);
    try {
      const result = await authService.verifyEmail(email.trim(), otp);
      setStatus('success');
      setMessage(result.message || 'Email verified successfully. You can now sign in.');
      setOtp('');
    } catch (err) {
      setError(err.message || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setMessage('');
    setError('');
    setLoading(true);

    try {
      const result = await authService.resendVerification(email.trim());
      setOtp('');
      setStatus('sent');
      setMessage(result.message || 'If the account needs verification, a new OTP has been sent.');
    } catch (err) {
      setError(err.message || 'Unable to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-flow-page">
      <section className="auth-flow-card">
        <div className="auth-flow-brand">Sweety<span>.</span></div>

        <div className="auth-flow-icon">
          {status === 'success' ? <ShieldCheck size={25} /> : <Mail size={25} />}
        </div>

        <div className="auth-flow-progress">
          <span className="active"></span>
          <span className={status === 'success' ? 'active' : ''}></span>
        </div>

        <h1>{status === 'success' ? 'Email verified!' : 'Verify your email'}</h1>

        <p className="auth-flow-description">
          {status === 'success'
            ? 'Your email address is verified. You can now securely sign in to Sweety.'
            : 'Enter the 6-digit OTP sent to your registered email address.'}
        </p>

        {message && (
          <div className="auth-flow-message is-success" role="status">
            {message}
          </div>
        )}

        {error && (
          <div className="auth-flow-message is-error" role="alert">
            {error}
          </div>
        )}

        {status !== 'success' && (
          <form onSubmit={verify} className="auth-flow-form">
            <label htmlFor="verify-email">Email address</label>
            <input
              id="verify-email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />

            <label htmlFor="verify-otp">6-digit verification OTP</label>
            <input
              id="verify-otp"
              className="auth-flow-otp-input"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              pattern="[0-9]{6}"
              value={otp}
              onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              aria-label="6-digit verification OTP"
              required
            />

            <p className="auth-flow-otp-hint">
              Check your inbox and enter the 6-digit code.
            </p>

            <button className="auth-flow-verify-button" disabled={loading || otp.length !== 6}>
              {loading ? 'Verifying...' : 'Verify email'}
              {!loading && <ArrowRight size={17} />}
            </button>

            <button
              type="button"
              className="auth-flow-secondary"
              onClick={resend}
              disabled={loading || !email.trim()}
            >
              <RefreshCw size={15} /> Resend OTP
            </button>
          </form>
        )}

        {status === 'success' ? (
          <Link className="auth-flow-primary-link" to="/login">
            Continue to sign in <ArrowRight size={17} />
          </Link>
        ) : (
          <Link className="auth-flow-link" to="/login">Back to sign in</Link>
        )}
      </section>
    </main>
  );
}

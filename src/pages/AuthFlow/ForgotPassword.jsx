import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ShieldCheck, LockKeyhole, ArrowRight, ArrowLeft, RefreshCw } from 'lucide-react';
import { authService } from '../../services/authService';
import './AuthFlow.css';

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const clearMessages = () => {
    setError('');
    setMessage('');
  };

  const sendOtp = async (e) => {
    e.preventDefault();
    clearMessages();
    setLoading(true);

    try {
      const result = await authService.forgotPassword(email.trim());
      setMessage(result.message || 'If your account exists, an OTP has been sent.');
      setStep(2);
    } catch (err) {
      setError(err.message || 'Unable to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter a valid 6-digit OTP.');
      return;
    }

    setLoading(true);
    try {
      const result = await authService.verifyResetOtp(email.trim(), otp);
      setMessage(result.message || 'Email verified successfully.');
      setStep(3);
    } catch (err) {
      setError(err.message || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    clearMessages();

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Both passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const result = await authService.resetPassword(email.trim(), otp, password);
      setMessage(result.message || 'Password updated successfully.');
      setStep(4);
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message || 'Unable to reset password. Please verify your OTP again.');
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    clearMessages();
    setLoading(true);
    try {
      const result = await authService.forgotPassword(email.trim());
      setOtp('');
      setMessage(result.message || 'A new OTP has been sent.');
    } catch (err) {
      setError(err.message || 'Unable to resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-flow-page">
      <section className="auth-flow-card">
        <div className="auth-flow-brand">Sweety<span>.</span></div>

        <div className="auth-flow-icon">
          {step === 1 && <Mail size={25} />}
          {step === 2 && <ShieldCheck size={25} />}
          {step === 3 && <LockKeyhole size={25} />}
          {step === 4 && <ShieldCheck size={25} />}
        </div>

        <div className="auth-flow-progress">
          <span className={step >= 1 ? 'active' : ''}></span>
          <span className={step >= 2 ? 'active' : ''}></span>
          <span className={step >= 3 ? 'active' : ''}></span>
        </div>

        <h1>
          {step === 1 && 'Forgot password?'}
          {step === 2 && 'Verify your email'}
          {step === 3 && 'Create new password'}
          {step === 4 && 'Password updated!'}
        </h1>

        <p className="auth-flow-description">
          {step === 1 && 'Enter your registered email address. We will send you a 6-digit verification OTP.'}
          {step === 2 && <>Enter the 6-digit OTP sent to <strong>{email}</strong>.</>}
          {step === 3 && 'Your email is verified. Create a strong new password for your account.'}
          {step === 4 && 'Your password has been changed successfully. You can now sign in using your new password.'}
        </p>

        {message && <div className="auth-flow-message is-success">{message}</div>}
        {error && <div className="auth-flow-message is-error" role="alert">{error}</div>}

        {step === 1 && (
          <form onSubmit={sendOtp} className="auth-flow-form">
            <label htmlFor="recovery-email">Email address</label>
            <input
              id="recovery-email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
            <button disabled={loading}>
              {loading ? 'Sending OTP...' : 'Send verification OTP'}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={verifyOtp} className="auth-flow-form">
            <label htmlFor="recovery-otp">6-digit verification OTP</label>
            <input
              id="recovery-otp"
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
            <p className="auth-flow-otp-hint">Check your inbox and enter the 6-digit code.</p>
            <button className="auth-flow-verify-button" disabled={loading || otp.length !== 6}>
              {loading ? 'Verifying...' : 'Verify OTP'}
              {!loading && <ArrowRight size={17} />}
            </button>
            <button type="button" className="auth-flow-secondary" onClick={resendOtp} disabled={loading}>
              <RefreshCw size={15} /> Resend OTP
            </button>
            <button type="button" className="auth-flow-text-button" onClick={() => { setStep(1); clearMessages(); }}>
              <ArrowLeft size={15} /> Change email address
            </button>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={resetPassword} className="auth-flow-form">
            <label htmlFor="new-password">New password</label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter new password"
              required
            />

            <label htmlFor="confirm-password">Re-enter new password</label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              required
            />

            <button disabled={loading}>
              {loading ? 'Updating password...' : 'Update password'}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>
        )}

        {step === 4 ? (
          <Link className="auth-flow-primary-link" to="/login">Continue to sign in <ArrowRight size={17} /></Link>
        ) : (
          <Link className="auth-flow-link" to="/login">Back to sign in</Link>
        )}
      </section>
    </main>
  );
}

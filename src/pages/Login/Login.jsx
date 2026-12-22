import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { Activity, ArrowRight, Eye, EyeOff, HeartPulse, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'
import './Login.css'

function Login() {
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { login } = useApp()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await login({ email: email.trim(), password })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-visual">
        <div className="visual-brand">
          <div className="brand-icon"><Activity size={25} /></div>
          <span>gluco<span>meter</span></span>
        </div>

        <div className="visual-content">
          <div className="visual-tag"><HeartPulse size={15} /> YOUR HEALTH, IN FOCUS</div>
          <h1>Understand your<br />glucose. <span>Own your<br />wellness.</span></h1>
          <p>A simpler way to track your blood glucose, understand your patterns, and stay informed about your health.</p>

          <div className="visual-card">
            <div className="visual-card-top">
              <span><Activity size={17} /> Glucose insights</span>
              <span className="live-indicator">● PERSONAL TRACKING</span>
            </div>
            <div className="visual-chart">
              <div className="chart-line chart-line-one" />
              <div className="chart-line chart-line-two" />
              <svg viewBox="0 0 440 120" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#31b9a5" stopOpacity=".25" />
                    <stop offset="100%" stopColor="#31b9a5" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M0 83 C35 75 42 47 78 57 S125 90 160 68 S205 30 240 48 S285 79 320 54 S375 32 440 18 L440 120 L0 120Z" fill="url(#chartFill)" />
                <path d="M0 83 C35 75 42 47 78 57 S125 90 160 68 S205 30 240 48 S285 79 320 54 S375 32 440 18" fill="none" stroke="#31b9a5" strokeWidth="3" strokeLinecap="round" />
                <circle cx="320" cy="54" r="5" fill="#31b9a5" stroke="#173d3a" strokeWidth="3" />
              </svg>
            </div>
            <div className="chart-labels"><span>Morning</span><span>Afternoon</span><span>Evening</span><span>Night</span></div>
          </div>
        </div>

        <div className="visual-footer">
          <ShieldCheck size={16} />
          <span>Your health data deserves care and privacy.</span>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-mobile-brand">
          <div className="brand-icon"><Activity size={22} /></div>
          <span>gluco<span>meter</span></span>
        </div>

        <div className="login-form-wrapper">
          <div className="welcome-label">WELCOME BACK</div>
          <h2>Sign in to your account</h2>
          <p className="login-subtitle">Your health journey continues here.</p>

          <form onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="email">Email address</label>
              <div className="input-wrapper">
                <Mail size={19} />
                <input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="password">Password</label>
              <div className="input-wrapper">
                <LockKeyhole size={19} />
                <input id="password" type={showPassword ? 'text' : 'password'} placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
                <button className="password-toggle" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div className="login-options">
              <label className="remember-option"><input type="checkbox" /> <span>Remember me</span></label>
              <button type="button" className="forgot-button" onClick={() => setError('Password recovery will be available soon.')}>Forgot password?</button>
            </div>

            {error && <div className="login-error" role="alert">{error}</div>}

            <button className="login-submit" type="submit" disabled={submitting}>
              {submitting ? "Signing in..." : "Sign in"} <ArrowRight size={18} />
            </button>
          </form>

          <div className="signup-prompt">
            Don't have an account? <Link to="/register">Create account</Link>
          </div>

          <div className="login-security">
            <ShieldCheck size={17} />
            <span>Your information is kept private and secure.</span>
          </div>
        </div>

        <div className="login-copyright">© 2026 Gluco Meter. Made for better health awareness.</div>
      </section>
    </main>
  )
}

export default Login

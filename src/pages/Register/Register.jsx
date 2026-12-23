import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Activity, UserRound, Mail, LockKeyhole, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import './Register.css'

export default function Register() {
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const navigate = useNavigate()
  const { register } = useApp()
  const [submitting, setSubmitting] = useState(false)

  const submit = async e => {
    e.preventDefault()
    setError('')

    if (form.password.length < 8) return setError('Password must contain at least 8 characters.')
    if (form.password !== form.confirm) return setError('Passwords do not match.')

    setSubmitting(true)
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password
      })
      navigate('/verify-email', { replace: true, state: { email: form.email.trim() } })
    } catch (err) {
      setError(err.message || 'Unable to create account. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const field = (key, value) => setForm(prev => ({ ...prev, [key]: value }))

  return <main className="register-page">
    <div className="register-brand"><Activity size={24}/> Sweety</div>
    <section className="register-card">
      <div className="register-kicker">GET STARTED</div>
      <h1>Create your account</h1>
      <p>Start understanding your glucose patterns.</p>
      <form onSubmit={submit}>
        <label>Full name</label>
        <div className="register-input"><UserRound/><input required value={form.name} onChange={e=>field('name',e.target.value)} placeholder="Your full name"/></div>
        <label>Email address</label>
        <div className="register-input"><Mail/><input required type="email" value={form.email} onChange={e=>field('email',e.target.value)} placeholder="you@example.com"/></div>
        <label>Password</label>
        <div className="register-input"><LockKeyhole/><input required minLength="8" type={show?'text':'password'} value={form.password} onChange={e=>field('password',e.target.value)} placeholder="At least 8 characters"/><button type="button" onClick={()=>setShow(!show)}>{show?<EyeOff/>:<Eye/>}</button></div>
        <label>Confirm password</label>
        <div className="register-input"><LockKeyhole/><input required type={show?'text':'password'} value={form.confirm} onChange={e=>field('confirm',e.target.value)} placeholder="Re-enter password"/></div>
        {error && <div className="register-error">{error}</div>}
        <button className="register-submit" type="submit" disabled={submitting}>{submitting ? "Creating account..." : "Create account"} <ArrowRight size={17}/></button>
      </form>
      <div className="register-login">Already have an account? <Link to="/login">Sign in</Link></div>
    </section>
    <footer>© 2026 Sweety · Your health, in focus</footer>
  </main>
}

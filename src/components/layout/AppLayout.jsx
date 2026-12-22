import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Activity, LayoutDashboard, ClipboardList, ChartNoAxesCombined,
  Settings, LogOut, HeartPulse, Menu, X
} from 'lucide-react'
import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import './AppLayout.css'
import NotificationHost from '../common/NotificationHost'
import '../common/FeedbackTheme.css'
import { requestConfirmation } from '../../utils/notifications'

const navigation = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Readings', path: '/readings', icon: ClipboardList },
  { label: 'Reports', path: '/reports', icon: ChartNoAxesCombined },
  { label: 'Settings', path: '/settings', icon: Settings },
]

export default function AppLayout() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useApp()
  const navigate = useNavigate()

  const handleLogout = async () => {
    const confirmed = await requestConfirmation({
      title: 'Sign out?',
      message: 'Are you sure you want to sign out of your Gluco Meter account?',
      confirmText: 'Sign out',
      cancelText: 'Stay signed in',
      danger: true
    });
    if (!confirmed) return;
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-layout">
      <aside className={`app-sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="sidebar-logo"><Activity size={23} /></div>
          <span>gluco<span>meter</span></span>
          <button className="mobile-close" onClick={() => setOpen(false)}><X /></button>
        </div>

        <div className="sidebar-caption">WORKSPACE</div>
        <nav className="sidebar-nav">
          {navigation.map(item => {
            const Icon = item.icon
            return (
              <NavLink key={item.path} to={item.path} onClick={() => setOpen(false)}>
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="sidebar-health">
          <div className="health-icon"><HeartPulse size={20} /></div>
          <strong>Your health matters</strong>
          <p>Small steps today can make a difference tomorrow.</p>
        </div>

        <button className="sidebar-logout" onClick={handleLogout}>
          <LogOut size={18} /> Sign out
        </button>
      </aside>

      {open && <div className="sidebar-overlay" onClick={() => setOpen(false)} />}

      <div className="app-main">
        <header className="app-header">
          <button className="mobile-menu" onClick={() => setOpen(true)}><Menu /></button>
          <div className="header-label">PERSONAL HEALTH TRACKER</div>
          <NavLink to="/profile" className="header-user" aria-label="Open profile">
            <div className="header-avatar">{(user?.name?.charAt(0) || 'U').toUpperCase()}</div>
            <div><strong>{user?.name || "User"}</strong><span>Personal account</span></div>
          </NavLink>
        </header>

        <main className="app-content"><Outlet /></main>
      </div>
    <NotificationHost />
      </div>
  )
}

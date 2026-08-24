import { useNavigate } from 'react-router-dom'
import { clearAuthSession, getStoredUser } from '../services/api.js'

function MenuIcon() {
  return (
    <svg className="svg-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function BellIcon() {
  return (
    <svg className="svg-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13.7 21a2 2 0 0 1-3.4 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function LogoutIcon() {
  return (
    <svg className="svg-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 17l5-5-5-5M15 12H3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Navbar({ title, onMenuClick }) {
  const navigate = useNavigate()
  const user = getStoredUser()
  const displayName = user?.name || 'User'
  const initials = displayName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const handleLogout = () => {
    clearAuthSession()
    navigate('/login', { replace: true })
  }

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button className="icon-button navbar-menu" type="button" onClick={onMenuClick} aria-label="Open navigation">
          <MenuIcon />
        </button>
        <div>
          <span className="navbar-kicker">Employee Management System</span>
          <h1>{title}</h1>
        </div>
      </div>

      <div className="navbar-actions">
        <button className="icon-button" type="button" aria-label="Notifications" title="Notifications">
          <BellIcon />
        </button>
        <div className="navbar-user">
          <span className="navbar-avatar" aria-hidden="true">{initials || 'A'}</span>
          <div>
            <strong>{displayName}</strong>
            <span>{user?.role || 'admin'}</span>
          </div>
        </div>
        <button className="button button-secondary navbar-logout" type="button" onClick={handleLogout}>
          <LogoutIcon />
          Logout
        </button>
      </div>
    </header>
  )
}

export default Navbar

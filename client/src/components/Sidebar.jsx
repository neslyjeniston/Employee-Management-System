import { NavLink } from 'react-router-dom'
import { getStoredUser } from '../services/api.js'

function DashboardIcon() {
  return (
    <svg className="svg-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 13h7V4H4v9ZM13 20h7V4h-7v16ZM4 20h7v-5H4v5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

function UsersIcon() {
  return (
    <svg className="svg-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Sidebar({ isOpen, onClose }) {
  const user = getStoredUser()
  const isAdmin = user?.role === 'admin'

  return (
    <>
      {isOpen ? (
        <button className="sidebar-backdrop" type="button" aria-label="Close navigation" onClick={onClose} />
      ) : null}
      <aside className={`sidebar${isOpen ? ' is-open' : ''}`}>
        <div className="sidebar-brand">
          <span className="sidebar-logo" aria-hidden="true">HR</span>
          <div>
            <strong>Workforce</strong>
            <span>{isAdmin ? 'Admin Portal' : 'Employee Portal'}</span>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          <NavLink to="/dashboard" onClick={onClose} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
            <DashboardIcon />
            Dashboard
          </NavLink>
          <NavLink to="/tasks" onClick={onClose} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
            <UsersIcon />
            {isAdmin ? 'Tasks' : 'My Tasks'}
          </NavLink>
          {isAdmin ? (
            <NavLink to="/employees" onClick={onClose} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
              <UsersIcon />
              Employees
            </NavLink>
          ) : null}
        </nav>

        <div className="sidebar-status">
          <span className="status-dot" aria-hidden="true" />
          <div>
            <strong>API</strong>
            <span>localhost:5000</span>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar

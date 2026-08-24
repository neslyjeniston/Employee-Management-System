import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Loader from '../components/Loader.jsx'
import { authService, getAuthToken, setAuthSession } from '../services/api.js'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)
  const from = location.state?.from?.pathname || '/dashboard'

  useEffect(() => {
    document.title = 'Login | Employee Management System'
  }, [])

  if (getAuthToken()) {
    return <Navigate to="/dashboard" replace />
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setApiError('')

    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: '' }))
    }
  }

  const validate = () => {
    const nextErrors = {}
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!values.email.trim() || !emailPattern.test(values.email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (!values.password.trim()) {
      nextErrors.password = 'Password is required.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!validate()) {
      return
    }

    setLoading(true)
    setApiError('')

    try {
      const response = await authService.login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      })
      const { token, user } = response.data

      if (!token) {
        throw new Error('Login response did not include a token.')
      }

      setAuthSession(token, user)
      navigate(from, { replace: true })
    } catch (error) {
      setApiError(error.response?.data?.message || error.message || 'Unable to sign in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="login-brand">
          <span className="login-logo" aria-hidden="true">HR</span>
          <div>
            <strong>Workforce</strong>
            <span>Employee Management System</span>
          </div>
        </div>

        <div className="login-card">
          <div className="login-copy">
            <span>Admin Access</span>
            <h1>Welcome back</h1>
            <p>Sign in to manage employee records, departments, and compensation data.</p>
          </div>

          {apiError ? (
            <div className="page-error" role="alert">
              <strong>Login failed.</strong>
              <span>{apiError}</span>
            </div>
          ) : null}

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <label>
              <span>Email</span>
              <input name="email" type="email" value={values.email} onChange={handleChange} placeholder="admin@company.com" autoComplete="email" />
              {errors.email ? <small className="field-error">{errors.email}</small> : null}
            </label>

            <label>
              <span>Password</span>
              <input name="password" type="password" value={values.password} onChange={handleChange} placeholder="Enter password" autoComplete="current-password" />
              {errors.password ? <small className="field-error">{errors.password}</small> : null}
            </label>

            <button className="button button-primary login-submit" type="submit" disabled={loading}>
              {loading ? <Loader label="Signing in" size="sm" /> : 'Login'}
            </button>

            <p className="login-footer">
              Need to create an account? <Link to="/register">Register here</Link>
            </p>
          </form>
        </div>
      </section>

      <aside className="login-visual" aria-label="Dashboard preview">
        <div className="visual-topline">
          <span />
          <span />
          <span />
        </div>
        <div className="visual-chart">
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="visual-list">
          <div><span /> <strong /></div>
          <div><span /> <strong /></div>
          <div><span /> <strong /></div>
        </div>
      </aside>
    </main>
  )
}

export default Login

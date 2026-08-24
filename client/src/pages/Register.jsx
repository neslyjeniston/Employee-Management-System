import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Loader from '../components/Loader.jsx'
import { authService, getAuthToken } from '../services/api.js'

const initialValues = {
  name: '',
  email: '',
  password: '',
  role: 'admin',
  department: '',
  designation: '',
  salary: '',
  phone: '',
  address: '',
}

function Register() {
  const navigate = useNavigate()
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    document.title = 'Register | Employee Management System'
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
    const cleanPhone = values.phone.replace(/\D/g, '')

    if (!values.name.trim()) nextErrors.name = 'Name is required.'
    if (!values.email.trim() || !emailPattern.test(values.email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (!values.password.trim()) nextErrors.password = 'Password is required.'
    if (values.salary !== '' && Number.isNaN(Number(values.salary))) nextErrors.salary = 'Salary must be a valid number.'
    if (values.phone.trim() && cleanPhone.length !== 10) nextErrors.phone = 'Phone must contain 10 digits.'

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!validate()) return

    setLoading(true)
    setApiError('')

    try {
      await authService.register({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        role: values.role,
        department: values.department.trim(),
        designation: values.designation.trim(),
        salary: values.salary === '' ? 0 : Number(values.salary),
        phone: values.phone.replace(/\D/g, ''),
        address: values.address.trim(),
      })

      navigate('/login', { replace: true })
    } catch (error) {
      setApiError(error.response?.data?.message || 'Unable to create the user.')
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

        <div className="login-card register-card">
          <div className="login-copy">
            <span>Create account</span>
            <h1>Register a user</h1>
            <p>Create the admin account first, then use it to manage employee records.</p>
          </div>

          {apiError ? (
            <div className="page-error" role="alert">
              <strong>Registration failed.</strong>
              <span>{apiError}</span>
            </div>
          ) : null}

          <form className="login-form register-form" onSubmit={handleSubmit} noValidate>
            <label>
              <span>Name</span>
              <input name="name" value={values.name} onChange={handleChange} placeholder="Admin User" autoComplete="name" />
              {errors.name ? <small className="field-error">{errors.name}</small> : null}
            </label>

            <label>
              <span>Email</span>
              <input name="email" type="email" value={values.email} onChange={handleChange} placeholder="admin@company.com" autoComplete="email" />
              {errors.email ? <small className="field-error">{errors.email}</small> : null}
            </label>

            <label>
              <span>Password</span>
              <input name="password" type="password" value={values.password} onChange={handleChange} placeholder="Admin@123" autoComplete="new-password" />
              {errors.password ? <small className="field-error">{errors.password}</small> : null}
            </label>

            <label>
              <span>Role</span>
              <select name="role" value={values.role} onChange={handleChange}>
                <option value="admin">Admin</option>
                <option value="employee">Employee</option>
              </select>
            </label>

            <label>
              <span>Department</span>
              <input name="department" value={values.department} onChange={handleChange} placeholder="HR" />
            </label>

            <label>
              <span>Designation</span>
              <input name="designation" value={values.designation} onChange={handleChange} placeholder="HR Manager" />
            </label>

            <label>
              <span>Salary</span>
              <input name="salary" type="number" min="0" value={values.salary} onChange={handleChange} placeholder="90000" />
              {errors.salary ? <small className="field-error">{errors.salary}</small> : null}
            </label>

            <label>
              <span>Phone</span>
              <input name="phone" value={values.phone} onChange={handleChange} placeholder="9876543210" />
              {errors.phone ? <small className="field-error">{errors.phone}</small> : null}
            </label>

            <label className="form-wide">
              <span>Address</span>
              <textarea name="address" value={values.address} onChange={handleChange} rows="3" placeholder="Company address" />
            </label>

            <button className="button button-primary login-submit" type="submit" disabled={loading}>
              {loading ? <Loader label="Creating user" size="sm" /> : 'Create User'}
            </button>

            <p className="login-footer">
              Already have an account? <Link to="/login">Back to login</Link>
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

export default Register

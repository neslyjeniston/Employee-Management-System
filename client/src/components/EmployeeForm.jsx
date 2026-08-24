import { useState } from 'react'
import { getEmployeeId } from '../services/api.js'
import Loader from './Loader.jsx'

const blankEmployee = {
  name: '',
  email: '',
  password: '',
  department: '',
  designation: '',
  salary: '',
  phone: '',
  address: '',
}

function getInitialValues(initialData) {
  if (!initialData) {
    return blankEmployee
  }

  return {
    name: initialData.name || '',
    email: initialData.email || '',
    password: '',
    department: initialData.department || '',
    designation: initialData.designation || '',
    salary: initialData.salary ?? '',
    phone: initialData.phone || '',
    address: initialData.address || '',
  }
}

function EmployeeForm({
  initialData = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) {
  const isEditing = Boolean(getEmployeeId(initialData))

  const [values, setValues] = useState(() =>
    getInitialValues(initialData)
  )

  const [errors, setErrors] = useState({})

  const title = isEditing ? 'Edit Employee' : 'Add Employee'

  const handleChange = (event) => {
    const { name, value } = event.target

    setValues((current) => ({
      ...current,
      [name]: value,
    }))

    if (errors[name]) {
      setErrors((current) => ({
        ...current,
        [name]: '',
      }))
    }
  }

  const validate = () => {
    const nextErrors = {}

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const cleanPhone = values.phone.replace(/\D/g, '')

    if (!values.name.trim()) {
      nextErrors.name = 'Name is required.'
    }

    if (
      !values.email.trim() ||
      !emailPattern.test(values.email.trim())
    ) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (!isEditing && !values.password.trim()) {
      nextErrors.password = 'Password is required.'
    }

    if (
      values.salary === '' ||
      Number.isNaN(Number(values.salary)) ||
      Number(values.salary) < 0
    ) {
      nextErrors.salary = 'Salary must be a valid number.'
    }

    if (values.phone.trim() && cleanPhone.length !== 10) {
      nextErrors.phone = 'Phone must contain 10 digits.'
    }

    setErrors(nextErrors)

    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!validate()) return

    const payload = {
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      department: values.department.trim(),
      designation: values.designation.trim(),
      salary: Number(values.salary),
      phone: values.phone.replace(/\D/g, ''),
      address: values.address.trim(),
    }

    if (!isEditing) {
      payload.password = values.password.trim()
    }

    onSubmit(payload)
  }

  return (
    <form
      className="employee-form"
      onSubmit={handleSubmit}
      noValidate
    >
      {/* Header */}

      <div className="form-header">
        <div>
          <p className="form-kicker">Employee Management</p>
          <h2>{title}</h2>
        </div>

        <button
          type="button"
          className="icon-button"
          onClick={onCancel}
          aria-label="Close"
        >
          ✕
        </button>
      </div>

      {/* Form */}

      <div className="form-grid">

        {/* Name */}

        <div className="form-field">
          <label>Name *</label>

          <div className="input-wrapper">
            <span className="input-icon">👤</span>

            <input
              name="name"
              value={values.name}
              onChange={handleChange}
              placeholder="Enter employee name"
              autoComplete="name"
            />
          </div>

          {errors.name && (
            <small className="field-error">
              {errors.name}
            </small>
          )}
        </div>

        {/* Email */}

        <div className="form-field">
          <label>Email *</label>

          <div className="input-wrapper">
            <span className="input-icon">📧</span>

            <input
              name="email"
              type="email"
              value={values.email}
              onChange={handleChange}
              placeholder="Enter email"
              autoComplete="email"
            />
          </div>

          {errors.email && (
            <small className="field-error">
              {errors.email}
            </small>
          )}
        </div>

        {/* Password */}

        {!isEditing && (
          <div className="form-field">
            <label>Password *</label>

            <div className="input-wrapper">
              <span className="input-icon">🔒</span>

              <input
                name="password"
                type="password"
                value={values.password}
                onChange={handleChange}
                placeholder="Create password"
                autoComplete="new-password"
              />
            </div>

            {errors.password && (
              <small className="field-error">
                {errors.password}
              </small>
            )}
          </div>
        )}

        {/* Department */}

        <div className="form-field">
          <label>Department</label>

          <div className="input-wrapper">
            <span className="input-icon">🏢</span>

            <input
              name="department"
              value={values.department}
              onChange={handleChange}
              placeholder="Department"
            />
          </div>
        </div>

        {/* Designation */}

        <div className="form-field">
          <label>Designation</label>

          <div className="input-wrapper">
            <span className="input-icon">💼</span>

            <input
              name="designation"
              value={values.designation}
              onChange={handleChange}
              placeholder="Designation"
            />
          </div>
        </div>

        {/* Salary */}

        <div className="form-field">
          <label>Salary *</label>

          <div className="input-wrapper">
            <span className="input-icon">💰</span>

            <input
              name="salary"
              type="number"
              min="0"
              value={values.salary}
              onChange={handleChange}
              placeholder="Enter salary"
            />
          </div>

          {errors.salary && (
            <small className="field-error">
              {errors.salary}
            </small>
          )}
        </div>

        {/* Phone */}

        <div className="form-field">
          <label>Phone</label>

          <div className="input-wrapper">
            <span className="input-icon">📞</span>

            <input
              name="phone"
              value={values.phone}
              onChange={handleChange}
              placeholder="9876543210"
              inputMode="numeric"
              autoComplete="tel"
            />
          </div>

          {errors.phone && (
            <small className="field-error">
              {errors.phone}
            </small>
          )}
        </div>

        {/* Address */}

        <div className="form-field form-field-wide">
          <label>Address</label>

          <textarea
            name="address"
            value={values.address}
            onChange={handleChange}
            rows={4}
            placeholder="Enter complete address..."
          />
        </div>
      </div>

      {/* Footer */}

      <div className="form-actions">
        <button
          className="button button-secondary"
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </button>

        <button
          className="button button-primary"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <Loader label="Saving" size="sm" />
          ) : (
            <>
              {isEditing ? '💾 Update Employee' : '➕ Add Employee'}
            </>
          )}
        </button>
      </div>
    </form>
  )
}

export default EmployeeForm
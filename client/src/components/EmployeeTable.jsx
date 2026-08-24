import { getEmployeeId } from '../services/api.js'

function EditIcon() {
  return (
    <svg className="svg-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 20h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg className="svg-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 11v5M14 11v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function formatCurrency(value) {
  const amount = Number(value) || 0

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(value) {
  if (!value) {
    return 'Not set'
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Not set'
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

function EmployeeTable({ employees = [], onEdit, onDelete, compact = false, deletingId = '' }) {
  const hasActions = Boolean(onEdit || onDelete)

  if (!employees.length) {
    return (
      <div className="empty-state table-empty">
        <h3>No employees found</h3>
        <p>Employee records from the API will appear here.</p>
      </div>
    )
  }

  return (
    <div className="table-shell">
      <table className={`employee-table${compact ? ' compact' : ''}`}>
        <thead>
          <tr>
            <th>Employee</th>
            {!compact ? <th>Email</th> : null}
            <th>Department</th>
            <th>Designation</th>
            <th>Salary</th>
            {!compact ? <th>Phone</th> : null}
            {!compact ? <th>Joined</th> : null}
            {hasActions ? <th className="actions-column">Actions</th> : null}
          </tr>
        </thead>
        <tbody>
          {employees.map((employee) => {
            const id = getEmployeeId(employee)
            const name = employee.name || 'Unnamed Employee'
            const initials = name
              .split(' ')
              .map((part) => part[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()

            return (
              <tr key={id || employee.email}>
                <td data-label="Employee">
                  <div className="employee-cell">
                    <span className="employee-avatar" aria-hidden="true">{initials || 'E'}</span>
                    <div>
                      <strong>{name}</strong>
                      {compact ? <span>{employee.email || 'No email'}</span> : null}
                    </div>
                  </div>
                </td>
                {!compact ? <td data-label="Email">{employee.email || 'No email'}</td> : null}
                <td data-label="Department">
                  <span className="department-pill">{employee.department || 'Unassigned'}</span>
                </td>
                <td data-label="Designation">{employee.designation || 'Not assigned'}</td>
                <td data-label="Salary">{formatCurrency(employee.salary)}</td>
                {!compact ? <td data-label="Phone">{employee.phone || 'Not set'}</td> : null}
                {!compact ? <td data-label="Joined">{formatDate(employee.joiningDate || employee.createdAt)}</td> : null}
                {hasActions ? (
                  <td data-label="Actions" className="table-actions">
                    {onEdit ? (
                      <button className="icon-button" type="button" onClick={() => onEdit(employee)} aria-label={`Edit ${name}`} title="Edit employee">
                        <EditIcon />
                      </button>
                    ) : null}
                    {onDelete ? (
                      <button className="icon-button danger" type="button" onClick={() => onDelete(employee)} disabled={deletingId === id} aria-label={`Delete ${name}`} title="Delete employee">
                        <TrashIcon />
                      </button>
                    ) : null}
                  </td>
                ) : null}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default EmployeeTable

import { useEffect, useMemo, useState } from 'react'
import EmployeeForm from '../components/EmployeeForm.jsx'
import EmployeeTable from '../components/EmployeeTable.jsx'
import Loader from '../components/Loader.jsx'
import Navbar from '../components/Navbar.jsx'
import Sidebar from '../components/Sidebar.jsx'
import { employeeService, getEmployeeId } from '../services/api.js'

function SearchIcon() {
  return (
    <svg className="svg-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m21 21-4.3-4.3M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg className="svg-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function Employees() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [employees, setEmployees] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState('')

  const loadEmployees = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await employeeService.getAll()
      setEmployees(response.data?.employees || [])
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load employees.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    document.title = 'Employees | Employee Management System'
    let active = true

    const loadInitialEmployees = async () => {
      setError('')

      try {
        const response = await employeeService.getAll()

        if (active) {
          setEmployees(response.data?.employees || [])
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.response?.data?.message || 'Unable to load employees.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadInitialEmployees()

    return () => {
      active = false
    }
  }, [])

  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) {
      return employees
    }

    return employees.filter((employee) => {
      const searchable = [
        employee.name,
        employee.email,
        employee.department,
        employee.designation,
        employee.phone,
        employee.address,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return searchable.includes(query)
    })
  }, [employees, search])

  const openAddForm = () => {
    setSelectedEmployee(null)
    setFormOpen(true)
  }

  const openEditForm = (employee) => {
    setSelectedEmployee(employee)
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setSelectedEmployee(null)
  }

  const handleSubmit = async (payload) => {
    setSaving(true)
    setError('')

    try {
      if (selectedEmployee) {
        const id = getEmployeeId(selectedEmployee)
        const response = await employeeService.update(id, payload)
        const updatedEmployee = response.data?.employee

        setEmployees((current) =>
          current.map((employee) => (getEmployeeId(employee) === id ? updatedEmployee || { ...employee, ...payload } : employee)),
        )
      } else {
        const response = await employeeService.create(payload)
        const createdEmployee = response.data?.employee

        if (createdEmployee) {
          setEmployees((current) => [createdEmployee, ...current])
        } else {
          await loadEmployees()
        }
      }

      closeForm()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to save employee.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (employee) => {
    const id = getEmployeeId(employee)

    if (!id || !window.confirm(`Delete ${employee.name || 'this employee'}?`)) {
      return
    }

    setDeletingId(id)
    setError('')

    try {
      await employeeService.remove(id)
      setEmployees((current) => current.filter((item) => getEmployeeId(item) !== id))
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to delete employee.')
    } finally {
      setDeletingId('')
    }
  }

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="workspace">
        <Navbar title="Employees" onMenuClick={() => setSidebarOpen(true)} />

        <main className="content-area employees-page">
          <section className="employee-toolbar">
            <div>
              <span>Employee Directory</span>
              <h2>Manage workforce records</h2>
            </div>
            <button className="button button-primary" type="button" onClick={openAddForm}>
              <PlusIcon />
              Add Employee
            </button>
          </section>

          <section className="employee-controls">
            <label className="search-box">
              <SearchIcon />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search employee" aria-label="Search employee" />
            </label>
            <button className="button button-secondary" type="button" onClick={loadEmployees} disabled={loading}>
              {loading ? <Loader label="Refreshing" size="sm" /> : 'Refresh'}
            </button>
          </section>

          {error ? (
            <div className="page-error" role="alert">
              <strong>Employee error.</strong>
              <span>{error}</span>
            </div>
          ) : null}

          <section className="employee-list-card">
            <div className="list-card-header">
              <div>
                <span>{filteredEmployees.length} records</span>
                <h2>Employees</h2>
              </div>
            </div>
            {loading ? <Loader label="Loading employees" size="lg" /> : <EmployeeTable employees={filteredEmployees} onEdit={openEditForm} onDelete={handleDelete} deletingId={deletingId} />}
          </section>
        </main>
      </div>

      {formOpen ? (
        <div className="modal-backdrop" role="presentation">
          <div className="modal-panel" role="dialog" aria-modal="true" aria-label={selectedEmployee ? 'Edit employee' : 'Add employee'}>
            <EmployeeForm key={selectedEmployee ? getEmployeeId(selectedEmployee) : 'new-employee'} initialData={selectedEmployee} onSubmit={handleSubmit} onCancel={closeForm} isSubmitting={saving} />
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default Employees

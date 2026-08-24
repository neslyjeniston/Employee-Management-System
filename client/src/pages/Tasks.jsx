import { useEffect, useMemo, useState } from 'react'
import { getStoredUser, taskService, employeeService, getTodayString } from '../services/api.js'
import Sidebar from '../components/Sidebar.jsx'
import Navbar from '../components/Navbar.jsx'
import Loader from '../components/Loader.jsx'

function Tasks() {
  const user = getStoredUser()
  const isAdmin = user?.role === 'admin'
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [tasks, setTasks] = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [updatingId, setUpdatingId] = useState('')
  const [values, setValues] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'pending',
    dueDate: '',
    taskDate: getTodayString(),
    assignedTo: '',
  })

  useEffect(() => {
    document.title = isAdmin ? 'Tasks | Employee Management System' : 'My Tasks | Employee Management System'
    let active = true

    const loadData = async () => {
      setLoading(true)
      setError('')

      try {
        const taskResponse = await taskService.getAll()
        if (active) {
          setTasks(taskResponse.data?.tasks || [])
        }

        if (isAdmin) {
          const employeeResponse = await employeeService.getAll()
          if (active) {
            setEmployees(employeeResponse.data?.employees || [])
          }
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.response?.data?.message || 'Unable to load tasks.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadData()

    return () => {
      active = false
    }
  }, [isAdmin])

  const visibleTasks = useMemo(() => tasks, [tasks])
  const employeeTasks = useMemo(() => tasks.filter((task) => String(task.assignedTo?._id || task.assignedTo) === String(user?.id)), [tasks, user?.id])

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
      await taskService.create({
        ...values,
        assignedTo: values.assignedTo,
        taskDate: values.taskDate,
        dueDate: values.dueDate || null,
      })
      const refreshed = await taskService.getAll()
      setTasks(refreshed.data?.tasks || [])
      setValues({
        title: '',
        description: '',
        priority: 'medium',
        status: 'pending',
        dueDate: '',
        taskDate: getTodayString(),
        assignedTo: '',
      })
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to create task.')
    } finally {
      setSaving(false)
    }
  }

  const updateTaskStatus = async (taskId, status) => {
    setUpdatingId(taskId)
    setError('')

    try {
      await taskService.update(taskId, { status })
      const refreshed = await taskService.getAll()
      setTasks(refreshed.data?.tasks || [])
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update task status.')
    } finally {
      setUpdatingId('')
    }
  }

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="workspace">
        <Navbar title={isAdmin ? 'Tasks' : 'My Tasks'} onMenuClick={() => setSidebarOpen(true)} />

        <main className="content-area">
          {isAdmin ? (
            <section className="employee-list-card">
              <div className="list-card-header">
                <div>
                  <span>Assign Work</span>
                  <h2>Create task</h2>
                </div>
              </div>
              <form className="login-form register-form" onSubmit={handleSubmit}>
                <label>
                  <span>Title</span>
                  <input name="title" value={values.title} onChange={handleChange} required />
                </label>
                <label>
                  <span>Assigned To</span>
                  <select name="assignedTo" value={values.assignedTo} onChange={handleChange} required>
                    <option value="">Select employee</option>
                    {employees.map((employee) => (
                      <option key={employee._id} value={employee._id}>{employee.name}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Task Date</span>
                  <input type="date" name="taskDate" value={values.taskDate} onChange={handleChange} required />
                </label>
                <label>
                  <span>Status</span>
                  <select name="status" value={values.status} onChange={handleChange}>
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </label>
                <label>
                  <span>Priority</span>
                  <select name="priority" value={values.priority} onChange={handleChange}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </label>
                <label>
                  <span>Due Date</span>
                  <input type="date" name="dueDate" value={values.dueDate} onChange={handleChange} />
                </label>
                <label className="form-wide">
                  <span>Description</span>
                  <textarea name="description" rows="3" value={values.description} onChange={handleChange} />
                </label>
                <button className="button button-primary" type="submit" disabled={saving}>
                  {saving ? <Loader label="Saving" size="sm" /> : 'Assign Task'}
                </button>
              </form>
            </section>
          ) : null}

          {error ? <div className="page-error" role="alert"><strong>Tasks error.</strong><span>{error}</span></div> : null}

          <section className="employee-list-card">
            <div className="list-card-header">
              <div>
                <span>{visibleTasks.length} records</span>
                <h2>{isAdmin ? 'All Tasks' : 'My Assigned Tasks'}</h2>
              </div>
            </div>
            {loading ? (
              <Loader label="Loading tasks" size="lg" />
            ) : visibleTasks.length ? (
              <div className="task-grid">
                {visibleTasks.map((task) => (
                  <article key={task._id} className="task-card">
                    <span className={`task-pill ${task.status}`}>{task.status}</span>
                    <h3>{task.title}</h3>
                    <p>{task.description || 'No description provided.'}</p>
                    <div className="task-meta">
                      <span>Priority: {task.priority}</span>
                      <span>Date: {task.taskDate || 'Today'}</span>
                      <span>Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}</span>
                    </div>
                    {isAdmin ? (
                      <small>Assigned to: {task.assignedTo?.name || 'Unknown'}</small>
                    ) : (
                      <div className="employee-task-actions">
                        <label>
                          <span className="sr-only">Task status</span>
                          <select value={task.status} onChange={(event) => updateTaskStatus(task._id, event.target.value)}>
                            <option value="pending">Pending</option>
                            <option value="in-progress">In Progress</option>
                          </select>
                        </label>
                        <button
                          className="button button-primary"
                          type="button"
                          onClick={() => updateTaskStatus(task._id, task.status)}
                          disabled={updatingId === task._id}
                        >
                          {updatingId === task._id ? <Loader label="Saving" size="sm" /> : 'Update'}
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h3>No tasks yet</h3>
                <p>{isAdmin ? 'Create a task to assign work to an employee.' : 'Your manager has not assigned any work yet.'}</p>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  )
}

export default Tasks

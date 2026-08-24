import { useEffect, useMemo, useState } from 'react'
import EmployeeTable from '../components/EmployeeTable.jsx'
import Loader from '../components/Loader.jsx'
import Navbar from '../components/Navbar.jsx'
import Sidebar from '../components/Sidebar.jsx'
import StatCard from '../components/StatCard.jsx'
import {
  employeeService,
  getStoredUser,
  taskService,
} from '../services/api.js'

function UsersIcon() {
  return (
    <svg className="svg-icon" viewBox="0 0 24 24" fill="none">
      <path
        d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function DepartmentIcon() {
  return (
    <svg className="svg-icon" viewBox="0 0 24 24" fill="none">
      <path
        d="M3 21h18M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M9 8h1M14 8h1M9 12h1M14 12h1M9 16h1M14 16h1"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function SalaryIcon() {
  return (
    <svg className="svg-icon" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7H14a3.5 3.5 0 0 1 0 7H6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function TaskIcon() {
  return (
    <svg className="svg-icon" viewBox="0 0 24 24" fill="none">
      <path
        d="M9 11l2 2 4-4M8 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [employees, setEmployees] = useState([])
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const user = getStoredUser()
  const isAdmin = user?.role === 'admin'

  useEffect(() => {
    document.title = 'Dashboard | Employee Management System'

    let active = true

    const loadData = async () => {
      setLoading(true)
      setError('')

      try {
        if (isAdmin) {
          const response = await employeeService.getAll()

          if (active) {
            setEmployees(response.data?.employees || [])
          }
        } else {
          const response = await taskService.getAll()

          if (active) {
            setTasks(response.data?.tasks || [])
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              'Unable to load dashboard data.'
          )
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

  const stats = useMemo(() => {
    if (!isAdmin) {
      const pendingTasks = tasks.filter(
        (task) => task.status === 'pending'
      ).length

      return {
        totalEmployees: 0,
        totalDepartments: 0,
        averageSalary: 0,
        totalTasks: tasks.length,
        pendingTasks,
      }
    }

    const departments = new Set(
      employees
        .map((employee) => employee.department)
        .filter(Boolean)
    )

    const totalSalary = employees.reduce(
      (sum, employee) =>
        sum + (Number(employee.salary) || 0),
      0
    )

    return {
      totalEmployees: employees.length,
      totalDepartments: departments.size,
      averageSalary: employees.length
        ? totalSalary / employees.length
        : 0,
      totalTasks: 0,
      pendingTasks: 0,
    }
  }, [employees, tasks, isAdmin])

  const recentEmployees = useMemo(() => {
    return [...employees]
      .sort(
        (a, b) =>
          new Date(
            b.createdAt || b.joiningDate || 0
          ) -
          new Date(
            a.createdAt || a.joiningDate || 0
          )
      )
      .slice(0, 5)
  }, [employees])

  return (
    <div className="app-shell dashboard-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="workspace">
        <Navbar
          title="Dashboard"
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="content-area dashboard-page">

          <section className="dashboard-hero modern-hero">

            <div className="hero-content">
              <span className="hero-badge">
                {isAdmin
                  ? 'ADMIN DASHBOARD'
                  : 'EMPLOYEE DASHBOARD'}
              </span>

              <h1>
                {isAdmin
                  ? 'Welcome Back 👋'
                  : 'Hello Employee 👋'}
              </h1>

              <p>
                {isAdmin
                  ? 'Monitor employees, departments and payroll from one beautiful dashboard.'
                  : 'Track your assigned tasks and stay productive every day.'}
              </p>
            </div>

            <div className="hero-status">
              <div className="status-dot"></div>

              <span>
                {isAdmin
                  ? 'System Online'
                  : 'Task Center'}
              </span>
            </div>

          </section>

          {error && (
            <div className="page-error">
              <strong>Error</strong>

              <span>{error}</span>
            </div>
          )}
          {isAdmin ? (
          <>
  <section className="stats-grid modern-stats">
    <StatCard
      title="Total Employees"
      value={loading ? '-' : stats.totalEmployees}
      icon={<UsersIcon />}
      tone="blue"
      caption="Active employee records"
    />

    <StatCard
      title="Departments"
      value={loading ? '-' : stats.totalDepartments}
      icon={<DepartmentIcon />}
      tone="green"
      caption="Organization units"
    />

    <StatCard
      title="Average Salary"
      value={loading ? '-' : formatCurrency(stats.averageSalary)}
      icon={<SalaryIcon />}
      tone="amber"
      caption="Average payroll"
    />
  </section>

  <section className="dashboard-section">
    <div className="section-heading">
      <div>
        <span>Employee Overview</span>
        <h2>Recently Added Employees</h2>
      </div>
    </div>

    <div className="section-card modern-card">
      {loading ? (
        <Loader label="Loading employees..." size="lg" />
      ) : (
        <EmployeeTable
          employees={recentEmployees}
          compact
        />
      )}
    </div>
  </section>
</>
) : (
<section className="dashboard-section">

  <section className="stats-grid modern-stats">
    <StatCard
      title="Assigned Tasks"
      value={loading ? '-' : stats.totalTasks}
      icon={<TaskIcon />}
      tone="blue"
      caption="Tasks assigned"
    />

    <StatCard
      title="Pending Tasks"
      value={loading ? '-' : stats.pendingTasks}
      icon={<TaskIcon />}
      tone="amber"
      caption="Need attention"
    />
  </section>

  <div className="section-heading">
    <div>
      <span>Task Overview</span>
      <h2>Your Recent Tasks</h2>
    </div>
  </div>

  <div className="section-card modern-card">
    {loading ? (
      <Loader
        label="Loading tasks..."
        size="lg"
      />
    ) : (
      <EmployeeTable
        employees={tasks.map((task) => ({
          _id: task._id,
          name: task.title,
          email:
            task.description || 'No description',
          department: task.priority,
          designation: task.status,
          salary: 0,
          phone:
            task.dueDate || 'No due date',
          joiningDate: task.createdAt,
        }))}
        compact
      />
    )}
  </div>

</section>
)}

        </main>
      </div>
    </div>
  )
}

export default Dashboard
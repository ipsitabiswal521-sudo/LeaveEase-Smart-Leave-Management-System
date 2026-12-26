
import { useState, useEffect } from 'react'

function AdminDashboard({ user, onLogout }) {
  const [leaves, setLeaves] = useState([])
  const [employees, setEmployees] = useState([])
  const [admins, setAdmins] = useState([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [activePage, setActivePage] = useState('dashboard')

  const token = localStorage.getItem('token')

  const fetchLeaves = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/admin/leaves', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (response.ok) {
        setLeaves(data)
      } else {
        setError(data.message || 'Unable to load leave requests.')
      }
    } catch {
      setError('Unable to connect to the server.')
    }
  }

  const fetchEmployees = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/admin/employees', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (response.ok) {
        setEmployees(data)
      } else {
        setError(data.message || 'Unable to load employees.')
      }
    } catch {
      setError('Unable to connect to the server.')
    }
  }

  const fetchAdmins = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/admin/admins', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (response.ok) {
        setAdmins(data)
      } else {
        setError(data.message || 'Unable to load administrators.')
      }
    } catch {
      setError('Unable to connect to the server.')
    }
  }

  useEffect(() => {
    let isActive = true

    const fetchInitialData = async (path, fallbackMessage) => {
      try {
        const response = await fetch(`http://localhost:5000/api/admin/${path}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        const data = await response.json()

        if (!response.ok) {
          return { error: data.message || fallbackMessage }
        }

        return { data }
      } catch {
        return { error: 'Unable to connect to the server.' }
      }
    }

    const loadInitialData = async () => {
      const [leavesResult, employeesResult, adminsResult] = await Promise.all([
        fetchInitialData('leaves', 'Unable to load leave requests.'),
        fetchInitialData('employees', 'Unable to load employees.'),
        fetchInitialData('admins', 'Unable to load administrators.')
      ])

      if (!isActive) return

      if (leavesResult.data) setLeaves(leavesResult.data)
      if (employeesResult.data) setEmployees(employeesResult.data)
      if (adminsResult.data) setAdmins(adminsResult.data)

      const firstError = [leavesResult, employeesResult, adminsResult]
        .find((result) => result.error)

      if (firstError) setError(firstError.error)
    }

    loadInitialData()

    return () => {
      isActive = false
    }
  }, [token])

  const updateStatus = async (id, status) => {
    setMessage('')
    setError('')

    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/leaves/${id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      )

      const data = await response.json()

      if (response.ok) {
        setMessage(data.message)
        fetchLeaves()
      } else {
        setError(data.message || 'Unable to update leave status.')
      }
    } catch {
      setError('Unable to connect to the server.')
    }
  }

  const promoteEmployee = async (id) => {
    setMessage('')
    setError('')

    const confirmPromotion = window.confirm(
      'Are you sure you want to make this employee an admin?'
    )

    if (!confirmPromotion) return

    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/promote/${id}`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (response.ok) {
        setMessage(data.message)
        fetchEmployees()
        fetchAdmins()
      } else {
        setError(data.message || 'Unable to promote employee.')
      }
    } catch {
      setError('Unable to connect to the server.')
    }
  }

  const demoteAdmin = async (id) => {
    setMessage('')
    setError('')

    const confirmDemotion = window.confirm(
      'Are you sure you want to remove admin access from this user?'
    )

    if (!confirmDemotion) return

    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/demote/${id}`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (response.ok) {
        setMessage(data.message)
        fetchEmployees()
        fetchAdmins()
      } else {
        setError(data.message || 'Unable to remove admin access.')
      }
    } catch {
      setError('Unable to connect to the server.')
    }
  }

  const pendingCount = leaves.filter(
    (leave) => leave.status === 'Pending'
  ).length

  const approvedCount = leaves.filter(
    (leave) => leave.status === 'Approved'
  ).length

  const rejectedCount = leaves.filter(
    (leave) => leave.status === 'Rejected'
  ).length

  const goBack = () => {
    setActivePage('dashboard')
    setMessage('')
    setError('')
  }

  return (
    <div className="dashboard">
      <header className="navbar">
        <h2>LeaveEase</h2>
        <span>Admin Dashboard</span>
        <button onClick={onLogout}>Logout</button>
      </header>

      <main className="dashboard-content">

        {activePage === 'dashboard' && (
          <>
            <h1>Welcome, {user.fullName}!</h1>
            <p>Manage and review employee leave applications.</p>

            <div className="dashboard-cards">
              <div className="dashboard-card">
                <h3>Pending Requests</h3>
                <p>{pendingCount}</p>
              </div>

              <div className="dashboard-card">
                <h3>Approved Requests</h3>
                <p>{approvedCount}</p>
              </div>

              <div className="dashboard-card">
                <h3>Rejected Requests</h3>
                <p>{rejectedCount}</p>
              </div>
            </div>

            <section className="leave-section">
              <h2>Employee Management</h2>
              <p>Manage employee accounts and assign administrator roles.</p>

              <button
                className="apply-leave-button"
                onClick={() => {
                  setActivePage('employees')
                  setError('')
                  setMessage('')
                  fetchEmployees()
                }}
              >
                Manage Employees
              </button>
            </section>

            <section className="leave-section">
              <h2>Administrator Management</h2>
              <p>View administrators and manage their access.</p>

              <button
                className="apply-leave-button"
                onClick={() => {
                  setActivePage('admins')
                  setError('')
                  setMessage('')
                  fetchAdmins()
                }}
              >
                Manage Administrators
              </button>
            </section>

            <section className="leave-section">
              <h2>Employee Leave Applications</h2>
              <p>Review, approve, or reject employee leave requests.</p>

              <button
                className="apply-leave-button"
                onClick={() => {
                  setActivePage('leaves')
                  setError('')
                  setMessage('')
                  fetchLeaves()
                }}
              >
                View Leave Applications
              </button>
            </section>
          </>
        )}

        {activePage === 'employees' && (
          <>
            <button
              className="apply-leave-button"
              onClick={goBack}
              style={{
                display: 'block',
                marginLeft: 'auto',
                marginBottom: '25px'
              }}
            >
              Back to Dashboard
            </button>

            <h1>Employee Management</h1>
            <p>Manage employee access and administrator roles.</p>

            {message && <p className="success-message">{message}</p>}
            {error && <p className="error-message">{error}</p>}

            <section className="leave-section">
              {employees.length === 0 ? (
                <p>No employees available.</p>
              ) : (
                <div className="leave-history">
                  {employees.map((employee) => (
                    <div className="leave-history-item" key={employee._id}>
                      <h3>{employee.fullName}</h3>
                      <p>Email: {employee.email}</p>
                      <p>Role: Employee</p>

                      <button
                        className="apply-leave-button"
                        onClick={() => promoteEmployee(employee._id)}
                      >
                        Make Admin
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {activePage === 'admins' && (
          <>
            <button
              className="apply-leave-button"
              onClick={goBack}
              style={{
                display: 'block',
                marginLeft: 'auto',
                marginBottom: '25px'
              }}
            >
              Back to Dashboard
            </button>

            <h1>Administrator Management</h1>
            <p>View administrators and manage their access.</p>

            {message && <p className="success-message">{message}</p>}
            {error && <p className="error-message">{error}</p>}

            <section className="leave-section">
              {admins.length === 0 ? (
                <p>No administrators available.</p>
              ) : (
                <div className="leave-history">
                  {admins.map((admin) => (
                    <div className="leave-history-item" key={admin._id}>
                      <h3>{admin.fullName}</h3>
                      <p>Email: {admin.email}</p>
                      <p>Role: Admin</p>

                      {admin._id !== user._id && (
                        <button
                          className="apply-leave-button"
                          onClick={() => demoteAdmin(admin._id)}
                        >
                          Remove Admin Access
                        </button>
                      )}

                      {admin._id === user._id && (
                        <p>You (Current Admin)</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {activePage === 'leaves' && (
          <>
            <button
              className="apply-leave-button"
              onClick={goBack}
              style={{
                display: 'block',
                marginLeft: 'auto',
                marginBottom: '25px'
              }}
            >
              Back to Dashboard
            </button>

            <h1>Employee Leave Applications</h1>
            <p>Review and manage employee leave requests.</p>

            {message && <p className="success-message">{message}</p>}
            {error && <p className="error-message">{error}</p>}

            <section className="leave-section">
              {leaves.length === 0 ? (
                <p>No leave applications available.</p>
              ) : (
                <div className="leave-history">
                  {leaves.map((leave) => (
                    <div className="leave-history-item" key={leave._id}>
                      <h3>{leave.leaveType}</h3>

                      <p>
                        Employee: {leave.employee?.fullName || 'Unknown'}
                      </p>

                      <p>
                        Email: {leave.employee?.email || 'N/A'}
                      </p>

                      <p>
                        {new Date(leave.startDate).toLocaleDateString()} -{' '}
                        {new Date(leave.endDate).toLocaleDateString()}
                      </p>

                      <p>Total Days: {leave.totalDays}</p>
                      <p>Reason: {leave.reason}</p>
                      <p>Status: <strong>{leave.status}</strong></p>

                      {leave.status === 'Pending' && (
                        <div className="admin-actions">
                          <button
                            className="approve-button"
                            onClick={() => updateStatus(leave._id, 'Approved')}
                          >
                            Approve
                          </button>

                          <button
                            className="reject-button"
                            onClick={() => updateStatus(leave._id, 'Rejected')}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

      </main>
    </div>
  )
}

export default AdminDashboard

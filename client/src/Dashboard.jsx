
import { useState, useEffect } from 'react'
import ApplyLeave from './ApplyLeave'
import LeaveHistory from './LeaveHistory'
import Notifications from './Notifications'

function Dashboard({ user, onLogout }) {
  const [leaves, setLeaves] = useState([])
  const [showApplyPage, setShowApplyPage] = useState(false)
  const [showHistoryPage, setShowHistoryPage] = useState(false)
  const [showNotificationsPage, setShowNotificationsPage] = useState(false)

  const fetchLeaves = async () => {
    try {
      const token = localStorage.getItem('token')

      const response = await fetch('http://localhost:5000/api/leaves/my-leaves', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (response.ok) {
        setLeaves(data)
      }
    } catch (err) {
      console.error('Error fetching leaves:', err)
    }
  }

  useEffect(() => {
    let isActive = true

    const loadLeaves = async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await fetch('http://localhost:5000/api/leaves/my-leaves', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        const data = await response.json()

        if (response.ok && isActive) {
          setLeaves(data)
        }
      } catch (error) {
        if (isActive) console.error('Error fetching leaves:', error)
      }
    }

    loadLeaves()

    return () => {
      isActive = false
    }
  }, [])

  const casualLeaveUsed = leaves
    .filter((leave) => leave.leaveType === 'Casual Leave' && leave.status === 'Approved')
    .reduce((total, leave) => total + leave.totalDays, 0)

  const sickLeaveUsed = leaves
    .filter((leave) => leave.leaveType === 'Sick Leave' && leave.status === 'Approved')
    .reduce((total, leave) => total + leave.totalDays, 0)

  const earnedLeaveUsed = leaves
    .filter((leave) => leave.leaveType === 'Earned Leave' && leave.status === 'Approved')
    .reduce((total, leave) => total + leave.totalDays, 0)

  const casualLeaveBalance = 12 - casualLeaveUsed
  const sickLeaveBalance = 10 - sickLeaveUsed
  const earnedLeaveBalance = 15 - earnedLeaveUsed

  if (showApplyPage) {
    return (
      <ApplyLeave
        onBack={() => setShowApplyPage(false)}
        onLeaveSubmitted={fetchLeaves}
      />
    )
  }

  if (showHistoryPage) {
    return (
      <LeaveHistory
        leaves={leaves}
        onBack={() => setShowHistoryPage(false)}
      />
    )
  }

  if (showNotificationsPage) {
    return (
      <Notifications
        onBack={() => setShowNotificationsPage(false)}
      />
    )
  }

  return (
    <div className="dashboard">
      <header className="navbar">
        <h2>LeaveEase</h2>
        <span>Leave Management System</span>
        <button onClick={onLogout}>Logout</button>
      </header>

      <main className="dashboard-content">
        <h1>Welcome, {user.fullName}!</h1>
        <p>Manage your leaves and keep track of your requests.</p>

        <div className="dashboard-cards">
          <div className="dashboard-card">
            <h3>Casual Leave</h3>
            <p>{casualLeaveBalance} Days</p>
          </div>

          <div className="dashboard-card">
            <h3>Sick Leave</h3>
            <p>{sickLeaveBalance} Days</p>
          </div>

          <div className="dashboard-card">
            <h3>Earned Leave</h3>
            <p>{earnedLeaveBalance} Days</p>
          </div>
        </div>

        <section className="leave-section">
          <h2>Leave Application</h2>
          <p>Apply for your leave request below.</p>

          <button
            className="apply-leave-button"
            onClick={() => setShowApplyPage(true)}
          >
            Apply for Leave
          </button>
        </section>

        <section className="leave-section">
          <h2>Leave History</h2>
          <p>View your previous leave requests.</p>

          <button
            className="apply-leave-button"
            onClick={() => setShowHistoryPage(true)}
          >
            View Leave History
          </button>
        </section>

        <section className="leave-section">
          <h2>Notifications</h2>
          <p>Check updates about your approved and rejected leave requests.</p>

          <button
            className="apply-leave-button"
            onClick={() => setShowNotificationsPage(true)}
          >
            View Notifications
          </button>
        </section>
      </main>
    </div>
  )
}

export default Dashboard

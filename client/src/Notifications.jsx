
import { useEffect, useState } from 'react'

function Notifications({ onBack }) {
  const [notifications, setNotifications] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isActive = true

    const loadNotifications = async () => {
      try {
        const token = localStorage.getItem('token')

        const response = await fetch('http://localhost:5000/api/leaves/notifications', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        const data = await response.json()

        if (!isActive) return

        if (response.ok) {
          setNotifications(data)
        } else {
          setError(data.message || 'Unable to fetch notifications.')
        }
      } catch {
        if (isActive) setError('Unable to connect to the server.')
      } finally {
        if (isActive) setLoading(false)
      }
    }

    loadNotifications()

    return () => {
      isActive = false
    }
  }, [])

  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem('token')

      const response = await fetch(
        `http://localhost:5000/api/leaves/notifications/${id}/read`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (response.ok) {
        setNotifications((previousNotifications) =>
          previousNotifications.map((notification) =>
            notification._id === id
              ? { ...notification, isRead: true }
              : notification
          )
        )
      } else {
        setError(data.message || 'Unable to mark notification as read.')
      }
    } catch {
      setError('Unable to connect to the server.')
    }
  }

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length

  return (
    <div className="dashboard">
      <header className="navbar">
        <h2>LeaveEase</h2>
        <span>Notifications</span>
        <button type="button" onClick={onBack}>Back to Dashboard</button>
      </header>

      <main className="dashboard-content">
        <section className="leave-section">
          <h2>My Notifications</h2>
          <p>Stay updated about your leave requests.</p>

          <p className="unread-count">
            Unread Notifications: {unreadCount}
          </p>

          {loading && <p>Loading notifications...</p>}

          {error && <p className="error-message">{error}</p>}

          {!loading && notifications.length === 0 && (
            <p>You don't have any notifications yet.</p>
          )}

          {!loading && notifications.map((notification) => (
            <div
              className={`notification-card ${
                notification.isRead ? 'read' : 'unread'
              }`}
              key={notification._id}
            >
              <h3>{notification.message}</h3>

              {notification.leave && (
                <p>
                  Leave Type: {notification.leave.leaveType}
                </p>
              )}

              <p>
                Date: {new Date(notification.createdAt).toLocaleDateString()}
              </p>

              <span className={`notification-status ${
                notification.leave?.status === 'Approved'
                  ? 'approved'
                  : 'rejected'
              }`}>
                {notification.leave?.status || 'Updated'}
              </span>

              <div className="notification-actions">
                {notification.isRead ? (
                  <span className="read-label">Read</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => markAsRead(notification._id)}
                  >
                    Mark as Read
                  </button>
                )}
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  )
}

export default Notifications

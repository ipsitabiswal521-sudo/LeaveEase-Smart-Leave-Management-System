
import { useState, useEffect } from 'react'

function ApplyLeave({ onBack, onLeaveSubmitted }) {
  const [leaveType, setLeaveType] = useState('Casual Leave')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [leaves, setLeaves] = useState([])

  const today = new Date().toLocaleDateString('en-CA')

  useEffect(() => {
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

    fetchLeaves()
  }, [])

  const leaveUsed = leaves
    .filter((leave) => leave.leaveType === leaveType && leave.status === 'Approved')
    .reduce((total, leave) => total + leave.totalDays, 0)

  const leaveAllocation = {
    'Casual Leave': 12,
    'Sick Leave': 10,
    'Earned Leave': 15
  }

  const availableBalance = leaveAllocation[leaveType] - leaveUsed

  const totalDays =
    startDate && endDate && endDate >= startDate
      ? Math.round(
          (new Date(endDate + 'T00:00:00') -
            new Date(startDate + 'T00:00:00')) / 86400000
        ) + 1
      : 0

  const handleApply = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')

    if (!startDate || !endDate || !reason.trim()) {
      setError('Please fill all fields.')
      return
    }

    if (endDate < startDate) {
      setError('End date cannot be before start date.')
      return
    }

    if (totalDays > availableBalance) {
      setError(`Insufficient ${leaveType} balance. You have only ${availableBalance} days available.`)
      return
    }

    setLoading(true)

    try {
      const token = localStorage.getItem('token')

      const response = await fetch('http://localhost:5000/api/leaves/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          leaveType,
          startDate,
          endDate,
          reason
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || 'Failed to submit application.')
      } else {
        setMessage(data.message)
        setStartDate('')
        setEndDate('')
        setReason('')

        if (onLeaveSubmitted) {
          onLeaveSubmitted()
        }
      }
    } catch {
      setError('Unable to connect to the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="dashboard">
      <header className="navbar">
        <h2>LeaveEase</h2>
        <span>Leave Application</span>
        <button type="button" onClick={onBack}>Back to Dashboard</button>
      </header>

      <main className="dashboard-content">
        <section className="leave-section">
          <h2>Apply for Leave</h2>
          <p>Fill in the details below to submit your leave request.</p>

          <form onSubmit={handleApply} className="leave-form">
            <label>Leave Type</label>
            <select
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value)}
            >
              <option>Casual Leave</option>
              <option>Sick Leave</option>
              <option>Earned Leave</option>
            </select>

            <label>Start Date</label>
            <input
              type="date"
              min={today}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />

            <label>End Date</label>
            <input
              type="date"
              min={startDate || today}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
            />

            <label>Total Days</label>
            <input
              type="text"
              value={`${totalDays} Days`}
              readOnly
            />

            <label>Reason for Leave</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter your reason for leave"
              rows="4"
              required
            />

            {message && <p className="success-message">{message}</p>}
            {error && <p className="error-message">{error}</p>}

            <button type="submit" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Leave Request'}
            </button>
          </form>
        </section>
      </main>
    </div>
  )
}

export default ApplyLeave

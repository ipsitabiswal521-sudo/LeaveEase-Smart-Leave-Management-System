
function LeaveHistory({ leaves, onBack }) {
  return (
    <div className="dashboard">
      <header className="navbar">
        <h2>LeaveEase</h2>
        <span>Leave History</span>
        <button type="button" onClick={onBack}>
          Back to Dashboard
        </button>
      </header>

      <main className="dashboard-content">
        <section className="leave-section">
          <h2>My Leave Requests</h2>

          {leaves.length === 0 ? (
            <p>No leave requests yet.</p>
          ) : (
            <div className="leave-history">
              {leaves.map((leave) => (
                <div className="leave-history-item" key={leave._id}>
                  <h3>{leave.leaveType}</h3>
                  <p>
                    {new Date(leave.startDate).toLocaleDateString()} -{' '}
                    {new Date(leave.endDate).toLocaleDateString()}
                  </p>
                  <p>Total Days: {leave.totalDays}</p>
                  <p>Reason: {leave.reason}</p>
                  <p>Status: <strong>{leave.status}</strong></p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default LeaveHistory

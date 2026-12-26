
import { useState } from 'react'
import './App.css'
import Dashboard from './Dashboard'
import AdminDashboard from './AdminDashboard'

function App() {
  const [isRegistering, setIsRegistering] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)

  const handleRegister = async (e) => {
    e.preventDefault()

    const formData = new FormData(e.currentTarget)
    const fullName = formData.get('fullName')
    const email = formData.get('email')
    const password = formData.get('password')
    const confirmPassword = formData.get('confirmPassword')

    if (password !== confirmPassword) {
      alert('Passwords do not match!')
      return
    }

    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ fullName, email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.message || 'Registration failed')
        return
      }

      alert('Registration successful! Please sign in.')
      setIsRegistering(false)
    } catch {
      alert('Unable to connect to the server. Please try again.')
    }
  }

  const handleLogin = async (e) => {
    e.preventDefault()

    const formData = new FormData(e.currentTarget)
    const email = formData.get('email')
    const password = formData.get('password')

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.message || 'Login failed')
        return
      }

      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))

      setCurrentUser(data.user)
      alert(`Welcome, ${data.user.fullName}! Login successful.`)
    } catch {
      alert('Unable to connect to the server. Please try again.')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setCurrentUser(null)
    setIsRegistering(false)
  }

  if (currentUser) {
    if (currentUser.role === 'admin') {
      return (
        <AdminDashboard
          user={currentUser}
          onLogout={handleLogout}
        />
      )
    }

    return (
      <Dashboard
        user={currentUser}
        onLogout={handleLogout}
      />
    )
  }

  return (
    <div className="app">
      <header className="navbar">
        <h2>LeaveEase</h2>
        <span>Leave Management System</span>
      </header>

      <main className="login-container">
        <div className="welcome-section">
          <h1>Manage your leave, effortlessly.</h1>
          <p>
            Apply for leave, track your requests, and
            stay updated — all in one place.
          </p>
        </div>

        <div className="login-card">
          {isRegistering ? (
            <>
              <h2>Create your account</h2>
              <p>Enter your details to get started.</p>

              <form onSubmit={handleRegister}>
                <label>Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter your name"
                  required
                />

                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  required
                />

                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="Create a password"
                  minLength={8}
                  required
                />

                <label>Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  minLength={8}
                  required
                />

                <button className="signin-button" type="submit">
                  Create Account
                </button>
              </form>

              <p className="register-text">
                Already have an account?{' '}
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    setIsRegistering(false)
                  }}
                >
                  Sign In
                </a>
              </p>
            </>
          ) : (
            <>
              <h2>Sign in to your account</h2>
              <p>Enter your details to access your dashboard.</p>

              <form onSubmit={handleLogin}>
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  required
                />

                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="Enter your password"
                  required
                />

                <button className="signin-button" type="submit">
                  Sign In
                </button>
              </form>

              <p className="register-text">
                Don't have an account?{' '}
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    setIsRegistering(true)
                  }}
                >
                  Register
                </a>
              </p>
            </>
          )}
        </div>
      </main>

      <footer className="footer">
        © 2026 LeaveEase. All rights reserved.
      </footer>
    </div>
  )
}

export default App

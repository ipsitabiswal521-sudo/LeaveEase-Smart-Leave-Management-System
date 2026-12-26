
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
require('dotenv').config()

const authRoutes = require('./routes/authRoutes')
const leaveRoutes = require('./routes/leaveRoutes')
const app = express()
const adminRoutes = require('./routes/adminRoutes')
app.use(cors())
app.use(express.json())

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected successfully!')
  })
  .catch((error) => {
    console.log('MongoDB connection error:', error)
  })

// Authentication Routes
app.use('/api/auth', authRoutes)
app.use('/api/leaves', leaveRoutes)
app.use('/api/admin', adminRoutes)
app.get('/', (req, res) => {
  res.send('LeaveEase Backend is running!')
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})
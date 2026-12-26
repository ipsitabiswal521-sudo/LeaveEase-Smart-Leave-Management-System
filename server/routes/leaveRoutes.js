
const express = require('express')
const router = express.Router()
const Leave = require('../models/Leave')
const Notification = require('../models/Notification')
const jwt = require('jsonwebtoken')


// Verify employee login
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]

  if (!token) {
    return res.status(401).json({ message: 'Please login first' })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.userId = decoded.id
    next()
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' })
  }
}


// Apply for leave
router.post('/apply', verifyToken, async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body

    if (!leaveType || !startDate || !endDate || !reason?.trim()) {
      return res.status(400).json({ message: 'Please fill all fields' })
    }

    const start = new Date(startDate)
    const end = new Date(endDate)

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ message: 'Please enter valid dates' })
    }

    if (start < new Date(new Date().setHours(0, 0, 0, 0))) {
      return res.status(400).json({ message: 'Past dates are not allowed' })
    }

    if (end < start) {
      return res.status(400).json({ message: 'End date cannot be before start date' })
    }

    const totalDays = Math.round(
      (Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()) -
        Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())) / 86400000
    ) + 1

    // Check available leave balance
    const leaveAllocation = {
      'Casual Leave': 12,
      'Sick Leave': 10,
      'Earned Leave': 15
    }

    if (!Object.prototype.hasOwnProperty.call(leaveAllocation, leaveType)) {
      return res.status(400).json({ message: 'Invalid leave type' })
    }

    const approvedLeaves = await Leave.find({
      employee: req.userId,
      leaveType,
      status: 'Approved'
    })

    const leaveUsed = approvedLeaves.reduce(
      (total, leave) => total + leave.totalDays, 0
    )

    const availableBalance = leaveAllocation[leaveType] - leaveUsed

    if (totalDays > availableBalance) {
      return res.status(400).json({
        message: `Insufficient ${leaveType} balance. You have only ${Math.max(0, availableBalance)} days available.`
      })
    }

    const overlappingLeave = await Leave.findOne({
      employee: req.userId,
      status: { $in: ['Pending', 'Approved'] },
      startDate: { $lte: end },
      endDate: { $gte: start }
    })

    if (overlappingLeave) {
      return res.status(400).json({
        message: 'You already have a leave request during these dates'
      })
    }

    const leave = await Leave.create({
      employee: req.userId,
      leaveType,
      startDate: start,
      endDate: end,
      totalDays,
      reason: reason.trim()
    })

    res.status(201).json({
      message: 'Leave application submitted successfully',
      leave
    })
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit leave application' })
  }
})


// Get employee leave history
router.get('/my-leaves', verifyToken, async (req, res) => {
  try {
    const leaves = await Leave.find({ employee: req.userId })
      .sort({ createdAt: -1 })

    res.status(200).json(leaves)
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch leave history' })
  }
})


// Get employee notifications
router.get('/notifications', verifyToken, async (req, res) => {
  try {
    const notifications = await Notification.find({
      employee: req.userId
    })
      .populate('leave', 'leaveType startDate endDate status')
      .sort({ createdAt: -1 })

    res.status(200).json(notifications)
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch notifications' })
  }
})


// Mark a notification as read
router.patch('/notifications/:id/read', verifyToken, async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        employee: req.userId
      },
      { isRead: true },
      { new: true }
    )

    if (!notification) {
      return res.status(404).json({
        message: 'Notification not found.'
      })
    }

    res.status(200).json({
      message: 'Notification marked as read.',
      notification
    })
  } catch (error) {
    res.status(500).json({
      message: 'Unable to update notification.'
    })
  }
})


module.exports = router

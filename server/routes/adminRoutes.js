
const express = require('express')
const router = express.Router()
const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')
const Leave = require('../models/Leave')
const User = require('../models/User')
const Notification = require('../models/Notification')



const verifyAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    const tokenMatch = authHeader?.match(/^Bearer\s+(\S+)$/i)


    if (!tokenMatch) {
      return res.status(401).json({ message: 'Access denied. Please login.' })
    }


    const token = tokenMatch[1]


    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(decoded.id)



    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access only.' })
    }



    req.userId = user._id
    next()
  } catch (error) {
    res.status(401).json({ message: 'Invalid or expired token.' })
  }
}




// Get all leave applications
router.get('/leaves', verifyAdmin, async (req, res) => {
  try {
    const leaves = await Leave.find()
      .populate('employee', 'fullName email')
      .sort({ createdAt: -1 })



    res.json(leaves)
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch leave applications.' })
  }
})




// Approve or reject a leave application
router.put('/leaves/:id', verifyAdmin, async (req, res) => {
  try {
    const { status } = req.body



    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid leave status.' })
    }



    // Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid leave application ID.' })
    }



    const leave = await Leave.findById(req.params.id)



    if (!leave) {
      return res.status(404).json({ message: 'Leave application not found.' })
    }



    if (leave.status !== 'Pending') {
      return res.status(400).json({ message: 'This application has already been processed.' })
    }



    // Check employee leave balance before approval
    if (status === 'Approved') {

      // Check for overlapping leave requests
      const overlappingLeave = await Leave.findOne({
        _id: { $ne: leave._id },
        employee: leave.employee,
        status: { $in: ['Pending', 'Approved'] },
        startDate: { $lte: leave.endDate },
        endDate: { $gte: leave.startDate }
      })


      if (overlappingLeave) {
        return res.status(400).json({
          message: 'Cannot approve this request. The employee already has another leave request during these dates.'
        })
      }


      const leaveAllocation = {
        'Casual Leave': 12,
        'Sick Leave': 10,
        'Earned Leave': 15
      }



      if (!Object.prototype.hasOwnProperty.call(leaveAllocation, leave.leaveType)) {
        return res.status(400).json({ message: 'Invalid leave type.' })
      }



      const approvedLeaves = await Leave.find({
        employee: leave.employee,
        leaveType: leave.leaveType,
        status: 'Approved'
      })



      const leaveUsed = approvedLeaves.reduce(
        (total, item) => total + item.totalDays, 0
      )



      const availableBalance = leaveAllocation[leave.leaveType] - leaveUsed



      if (leave.totalDays > availableBalance) {
        return res.status(400).json({
          message: `Cannot approve this request. Employee has only ${Math.max(0, availableBalance)} days of ${leave.leaveType} remaining.`
        })
      }
    }



    leave.status = status
    await leave.save()



    // Create notification for the employee
    let notificationWarning = null


    try {
      await Notification.create({
        employee: leave.employee,
        leave: leave._id,
        message: `Your ${leave.leaveType} request has been ${status.toLowerCase()}.`
      })
    } catch (notificationError) {
      console.error('Notification creation failed:', notificationError)
      notificationWarning = 'Leave status updated, but the employee notification could not be created.'
    }



    res.json({
      message: `Leave ${status.toLowerCase()} successfully.`,
      leave,
      ...(notificationWarning && { warning: notificationWarning })
    })
  } catch (error) {
    res.status(500).json({ message: 'Unable to update leave status.' })
  }
})




// Get all registered employees
router.get('/employees', verifyAdmin, async (req, res) => {
  try {
    const employees = await User.find(
      { role: 'employee' },
      'fullName email role'
    )



    res.json(employees)
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch employees.' })
  }
})




// Get all registered administrators
router.get('/admins', verifyAdmin, async (req, res) => {
  try {
    const admins = await User.find(
      { role: 'admin' },
      'fullName email role'
    )



    res.json(admins)
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch administrators.' })
  }
})




// Promote an employee to admin
router.put('/promote/:id', verifyAdmin, async (req, res) => {
  try {
    // Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid employee ID.' })
    }


    const employee = await User.findById(req.params.id)



    if (!employee) {
      return res.status(404).json({ message: 'Employee not found.' })
    }



    if (employee.role !== 'employee') {
      return res.status(400).json({ message: 'This user is already an admin.' })
    }



    employee.role = 'admin'
    await employee.save()



    res.json({ message: `${employee.fullName} is now an admin.` })
  } catch (error) {
    res.status(500).json({ message: 'Unable to promote employee.' })
  }
})




// Remove admin access
router.put('/demote/:id', verifyAdmin, async (req, res) => {
  try {
    // Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid admin ID.' })
    }


    if (req.params.id === req.userId.toString()) {
      return res.status(400).json({
        message: 'You cannot remove your own admin access.'
      })
    }



    const admin = await User.findById(req.params.id)



    if (!admin) {
      return res.status(404).json({ message: 'Admin not found.' })
    }



    if (admin.role !== 'admin') {
      return res.status(400).json({ message: 'This user is not an admin.' })
    }



    admin.role = 'employee'
    await admin.save()



    res.json({ message: `Admin access removed for ${admin.fullName}.` })
  } catch (error) {
    res.status(500).json({ message: 'Unable to remove admin access.' })
  }
})




module.exports = router

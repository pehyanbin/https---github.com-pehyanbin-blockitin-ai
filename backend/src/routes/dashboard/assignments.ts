import express from 'express'
import { asyncHandler } from '../../middleware/errorHandler'
import { AssignmentsService } from '../../services/AssignmentsService'
import { 
  validateAssignmentRequest,
  validateAssignmentUpdate,
  validateSubmissionRequest,
  validateBulkAssignmentRequest
} from '../../validators/assignments'

const router = express.Router()
const assignmentsService = new AssignmentsService()

// ===== GET ALL ASSIGNMENTS =====
router.get('/', asyncHandler(async (req, res) => {
  const { 
    userId = 'default_user', 
    status = 'all',
    course,
    priority,
    sortBy = 'dueDate',
    sortOrder = 'asc',
    page = 1,
    limit = 10
  } = req.query

  const assignments = await assignmentsService.getAssignments({
    userId: userId as string,
    status: status as string,
    course: course as string,
    priority: priority as string,
    sortBy: sortBy as string,
    sortOrder: sortOrder as string,
    page: parseInt(page as string),
    limit: parseInt(limit as string)
  })

  res.json({
    success: true,
    data: assignments,
    timestamp: new Date().toISOString()
  })
}))

// ===== GET ASSIGNMENT BY ID =====
router.get('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params
  const { userId = 'default_user' } = req.query

  const assignment = await assignmentsService.getAssignmentById(id, userId as string)

  if (!assignment) {
    return res.status(404).json({
      success: false,
      error: 'Assignment not found',
      timestamp: new Date().toISOString()
    })
  }

  res.json({
    success: true,
    data: assignment,
    timestamp: new Date().toISOString()
  })
}))

// ===== CREATE NEW ASSIGNMENT =====
router.post('/', asyncHandler(async (req, res) => {
  const { error, value } = validateAssignmentRequest(req.body)
  
  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: error.details.map(d => d.message),
      timestamp: new Date().toISOString()
    })
  }

  const assignment = await assignmentsService.createAssignment(value)

  res.status(201).json({
    success: true,
    data: assignment,
    message: 'Assignment created successfully',
    timestamp: new Date().toISOString()
  })
}))

// ===== UPDATE ASSIGNMENT =====
router.put('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params
  const { error, value } = validateAssignmentUpdate(req.body)
  
  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: error.details.map(d => d.message),
      timestamp: new Date().toISOString()
    })
  }

  const assignment = await assignmentsService.updateAssignment(id, value)

  if (!assignment) {
    return res.status(404).json({
      success: false,
      error: 'Assignment not found',
      timestamp: new Date().toISOString()
    })
  }

  res.json({
    success: true,
    data: assignment,
    message: 'Assignment updated successfully',
    timestamp: new Date().toISOString()
  })
}))

// ===== DELETE ASSIGNMENT =====
router.delete('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params
  const { userId = 'default_user' } = req.query

  const result = await assignmentsService.deleteAssignment(id, userId as string)

  if (!result) {
    return res.status(404).json({
      success: false,
      error: 'Assignment not found',
      timestamp: new Date().toISOString()
    })
  }

  res.json({
    success: true,
    message: 'Assignment deleted successfully',
    timestamp: new Date().toISOString()
  })
}))

// ===== SUBMIT ASSIGNMENT (TOP RIGHT FUNCTION) =====
router.post('/:id/submit', asyncHandler(async (req, res) => {
  const { id } = req.params
  const { error, value } = validateSubmissionRequest(req.body)
  
  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: error.details.map(d => d.message),
      timestamp: new Date().toISOString()
    })
  }

  const submission = await assignmentsService.submitAssignment(id, value)

  if (!submission) {
    return res.status(404).json({
      success: false,
      error: 'Assignment not found',
      timestamp: new Date().toISOString()
    })
  }

  res.json({
    success: true,
    data: submission,
    message: 'Assignment submitted successfully to blockchain',
    timestamp: new Date().toISOString()
  })
}))

// ===== GET SUBMITTABLE ASSIGNMENTS =====
router.get('/submittable/list', asyncHandler(async (req, res) => {
  const { userId = 'default_user' } = req.query

  const submittableAssignments = await assignmentsService.getSubmittableAssignments(userId as string)

  res.json({
    success: true,
    data: submittableAssignments,
    timestamp: new Date().toISOString()
  })
}))

// ===== GET SUBMISSION DETAILS =====
router.get('/:id/submission', asyncHandler(async (req, res) => {
  const { id } = req.params
  const { userId = 'default_user' } = req.query

  const submission = await assignmentsService.getSubmissionDetails(id, userId as string)

  if (!submission) {
    return res.status(404).json({
      success: false,
      error: 'Submission not found',
      timestamp: new Date().toISOString()
    })
  }

  res.json({
    success: true,
    data: submission,
    timestamp: new Date().toISOString()
  })
}))

// ===== UPDATE ASSIGNMENT PROGRESS =====
router.patch('/:id/progress', asyncHandler(async (req, res) => {
  const { id } = req.params
  const { progress, userId = 'default_user' } = req.body

  if (typeof progress !== 'number' || progress < 0 || progress > 100) {
    return res.status(400).json({
      success: false,
      error: 'Progress must be a number between 0 and 100',
      timestamp: new Date().toISOString()
    })
  }

  const assignment = await assignmentsService.updateProgress(id, progress, userId)

  if (!assignment) {
    return res.status(404).json({
      success: false,
      error: 'Assignment not found',
      timestamp: new Date().toISOString()
    })
  }

  res.json({
    success: true,
    data: assignment,
    message: 'Assignment progress updated successfully',
    timestamp: new Date().toISOString()
  })
}))

// ===== START WORKING ON ASSIGNMENT =====
router.post('/:id/start', asyncHandler(async (req, res) => {
  const { id } = req.params
  const { userId = 'default_user' } = req.body

  const assignment = await assignmentsService.startWorking(id, userId)

  if (!assignment) {
    return res.status(404).json({
      success: false,
      error: 'Assignment not found',
      timestamp: new Date().toISOString()
    })
  }

  res.json({
    success: true,
    data: assignment,
    message: 'Started working on assignment',
    timestamp: new Date().toISOString()
  })
}))

// ===== CONTINUE WORKING ON ASSIGNMENT =====
router.post('/:id/continue', asyncHandler(async (req, res) => {
  const { id } = req.params
  const { userId = 'default_user', timeSpent = 0 } = req.body

  const assignment = await assignmentsService.continueWorking(id, userId, timeSpent)

  if (!assignment) {
    return res.status(404).json({
      success: false,
      error: 'Assignment not found',
      timestamp: new Date().toISOString()
    })
  }

  res.json({
    success: true,
    data: assignment,
    message: 'Continued working on assignment',
    timestamp: new Date().toISOString()
  })
}))

// ===== GET ASSIGNMENT STATISTICS =====
router.get('/stats/overview', asyncHandler(async (req, res) => {
  const { userId = 'default_user' } = req.query

  const stats = await assignmentsService.getAssignmentStats(userId as string)

  res.json({
    success: true,
    data: stats,
    timestamp: new Date().toISOString()
  })
}))

// ===== GET ASSIGNMENTS DUE THIS WEEK =====
router.get('/due/week', asyncHandler(async (req, res) => {
  const { userId = 'default_user' } = req.query

  const assignments = await assignmentsService.getAssignmentsDueThisWeek(userId as string)

  res.json({
    success: true,
    data: assignments,
    timestamp: new Date().toISOString()
  })
}))

// ===== GET OVERDUE ASSIGNMENTS =====
router.get('/overdue/list', asyncHandler(async (req, res) => {
  const { userId = 'default_user' } = req.query

  const assignments = await assignmentsService.getOverdueAssignments(userId as string)

  res.json({
    success: true,
    data: assignments,
    timestamp: new Date().toISOString()
  })
}))

// ===== BULK OPERATIONS =====
router.post('/bulk/create', asyncHandler(async (req, res) => {
  const { error, value } = validateBulkAssignmentRequest(req.body)
  
  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: error.details.map(d => d.message),
      timestamp: new Date().toISOString()
    })
  }

  const result = await assignmentsService.bulkCreateAssignments(value)

  res.json({
    success: true,
    data: result,
    message: 'Bulk assignments created successfully',
    timestamp: new Date().toISOString()
  })
}))

router.patch('/bulk/update', asyncHandler(async (req, res) => {
  const { assignmentIds, updates, userId = 'default_user' } = req.body

  if (!Array.isArray(assignmentIds) || assignmentIds.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Assignment IDs array is required',
      timestamp: new Date().toISOString()
    })
  }

  const result = await assignmentsService.bulkUpdateAssignments(assignmentIds, updates, userId)

  res.json({
    success: true,
    data: result,
    message: 'Bulk assignments updated successfully',
    timestamp: new Date().toISOString()
  })
}))

// ===== EXPORT ASSIGNMENTS =====
router.get('/export/data', asyncHandler(async (req, res) => {
  const { 
    userId = 'default_user', 
    format = 'json',
    status = 'all',
    dateRange
  } = req.query

  const exportData = await assignmentsService.exportAssignments({
    userId: userId as string,
    format: format as string,
    status: status as string,
    dateRange: dateRange as string
  })

  res.json({
    success: true,
    data: exportData,
    message: 'Assignments exported successfully',
    timestamp: new Date().toISOString()
  })
}))

// ===== ASSIGNMENT ANALYTICS =====
router.get('/analytics/performance', asyncHandler(async (req, res) => {
  const { userId = 'default_user', period = '30' } = req.query

  const analytics = await assignmentsService.getPerformanceAnalytics(
    userId as string, 
    parseInt(period as string)
  )

  res.json({
    success: true,
    data: analytics,
    timestamp: new Date().toISOString()
  })
}))

// ===== ASSIGNMENT REMINDERS =====
router.get('/reminders/upcoming', asyncHandler(async (req, res) => {
  const { userId = 'default_user', days = '7' } = req.query

  const reminders = await assignmentsService.getUpcomingReminders(
    userId as string,
    parseInt(days as string)
  )

  res.json({
    success: true,
    data: reminders,
    timestamp: new Date().toISOString()
  })
}))

router.post('/reminders/send', asyncHandler(async (req, res) => {
  const { userId = 'default_user', assignmentId, reminderType = 'email' } = req.body

  const result = await assignmentsService.sendReminder(userId, assignmentId, reminderType)

  res.json({
    success: true,
    data: result,
    message: 'Reminder sent successfully',
    timestamp: new Date().toISOString()
  })
}))

export default router

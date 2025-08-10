import express from 'express'
import multer from 'multer'
import { asyncHandler } from '../../middleware/asyncHandler'
import { createError } from '../../middleware/errorHandler'
import { emailService } from '../../services/emailService'

const router = express.Router()

// Configure multer for email attachments
const storage = multer.memoryStorage()
const upload = multer({
  storage,
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB limit for email attachments
  },
  fileFilter: (req, file, cb) => {
    // Allow most common file types for email attachments
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/jpeg',
      'image/png',
      'image/gif',
      'text/plain',
      'application/zip'
    ]
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('File type not allowed for email attachments'))
    }
  }
})

// Mock email storage (in production, use a real database)
const emailStorage = new Map<string, any>()
let emailIdCounter = 1

// GET /api/dashboard/email/inbox - Get inbox emails
router.get('/inbox', asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page as string) || 1
  const limit = parseInt(req.query.limit as string) || 20
  const search = req.query.search as string || ''
  const filter = req.query.filter as string || 'all'

  // Mock inbox data
  const mockEmails = [
    {
      id: '1',
      from: 'dean@university.edu',
      to: ['m-860935@moe-dl.edu.my'],
      subject: 'Academic Excellence Award Notification',
      body: 'Dear Student,\n\nCongratulations! You have been selected for the Academic Excellence Award for your outstanding performance this semester.\n\nBest regards,\nDean of Academic Affairs',
      date: new Date('2024-01-15T10:30:00Z').toISOString(),
      read: false,
      starred: true,
      archived: false,
      folder: 'inbox',
      priority: 'high',
      labels: ['Important', 'Academic'],
      attachments: []
    },
    {
      id: '2',
      from: 'registrar@university.edu',
      to: ['m-860935@moe-dl.edu.my'],
      subject: 'Transcript Request Confirmation',
      body: 'Your official transcript request has been processed and will be available for pickup within 3-5 business days.',
      date: new Date('2024-01-14T14:20:00Z').toISOString(),
      read: true,
      starred: false,
      archived: false,
      folder: 'inbox',
      priority: 'normal',
      labels: ['Administrative'],
      attachments: [
        { name: 'transcript_receipt.pdf', size: '245 KB', type: 'application/pdf' }
      ]
    },
    {
      id: '3',
      from: 'library@university.edu',
      to: ['m-860935@moe-dl.edu.my'],
      subject: 'Book Return Reminder',
      body: 'This is a friendly reminder that the following books are due for return:\n\n1. Advanced Machine Learning - Due: Jan 20, 2024\n2. Data Structures & Algorithms - Due: Jan 22, 2024',
      date: new Date('2024-01-13T09:15:00Z').toISOString(),
      read: true,
      starred: false,
      archived: false,
      folder: 'inbox',
      priority: 'normal',
      labels: ['Library'],
      attachments: []
    }
  ]

  // Apply filters
  let filteredEmails = mockEmails
  
  if (search) {
    filteredEmails = filteredEmails.filter(email =>
      email.subject.toLowerCase().includes(search.toLowerCase()) ||
      email.from.toLowerCase().includes(search.toLowerCase()) ||
      email.body.toLowerCase().includes(search.toLowerCase())
    )
  }

  if (filter !== 'all') {
    switch (filter) {
      case 'unread':
        filteredEmails = filteredEmails.filter(email => !email.read)
        break
      case 'starred':
        filteredEmails = filteredEmails.filter(email => email.starred)
        break
      case 'important':
        filteredEmails = filteredEmails.filter(email => email.priority === 'high')
        break
    }
  }

  // Apply pagination
  const startIndex = (page - 1) * limit
  const endIndex = startIndex + limit
  const paginatedEmails = filteredEmails.slice(startIndex, endIndex)

  res.json({
    success: true,
    data: {
      emails: paginatedEmails,
      pagination: {
        page,
        limit,
        total: filteredEmails.length,
        totalPages: Math.ceil(filteredEmails.length / limit),
        hasNext: endIndex < filteredEmails.length,
        hasPrev: page > 1
      },
      stats: {
        total: mockEmails.length,
        unread: mockEmails.filter(e => !e.read).length,
        starred: mockEmails.filter(e => e.starred).length,
        important: mockEmails.filter(e => e.priority === 'high').length
      }
    }
  })
}))

// GET /api/dashboard/email/sent - Get sent emails
router.get('/sent', asyncHandler(async (req, res) => {
  const sentEmails = Array.from(emailStorage.values()).filter(email => 
    email.folder === 'sent'
  )

  res.json({
    success: true,
    data: {
      emails: sentEmails,
      total: sentEmails.length
    }
  })
}))

// GET /api/dashboard/email/drafts - Get draft emails
router.get('/drafts', asyncHandler(async (req, res) => {
  const drafts = Array.from(emailStorage.values()).filter(email => 
    email.folder === 'drafts'
  )

  res.json({
    success: true,
    data: {
      emails: drafts,
      total: drafts.length
    }
  })
}))

// POST /api/dashboard/email/send - Send email
router.post('/send', upload.array('attachments', 10), asyncHandler(async (req, res) => {
  const {
    to,
    cc,
    bcc,
    subject,
    body,
    priority = 'normal',
    scheduled = false,
    scheduleDate
  } = req.body

  console.log('Email send request received:', {
    to,
    cc,
    subject,
    priority,
    attachmentCount: req.files?.length || 0
  })

  if (!to || !subject || !body) {
    throw createError('Missing required fields: to, subject, body', 400)
  }

  try {
    // Prepare attachments
    const attachments = req.files ? (req.files as Express.Multer.File[]).map(file => ({
      filename: file.originalname,
      content: file.buffer,
      contentType: file.mimetype
    })) : []

    console.log('Prepared attachments:', attachments.map(att => ({
      filename: att.filename,
      size: att.content.length,
      type: att.contentType
    })))

    // Send email using email service
    const result = await emailService.sendEmail({
      to: Array.isArray(to) ? to : [to],
      cc: cc ? (Array.isArray(cc) ? cc : [cc]) : undefined,
      bcc: bcc ? (Array.isArray(bcc) ? bcc : [bcc]) : undefined,
      subject,
      body: emailService.addSignature(body),
      attachments,
      priority
    })

    // Store sent email
    const emailId = emailIdCounter++
    const sentEmail = {
      id: emailId.toString(),
      from: 'm-860935@moe-dl.edu.my',
      to: Array.isArray(to) ? to : [to],
      cc: cc ? (Array.isArray(cc) ? cc : [cc]) : undefined,
      bcc: bcc ? (Array.isArray(bcc) ? bcc : [bcc]) : undefined,
      subject,
      body,
      date: new Date().toISOString(),
      read: true,
      starred: false,
      archived: false,
      folder: 'sent',
      priority,
      labels: [],
      attachments: attachments.map(att => ({
        name: att.filename,
        size: `${Math.round(att.content.length / 1024)} KB`,
        type: att.contentType
      })),
      messageId: result.messageId
    }

    emailStorage.set(emailId.toString(), sentEmail)

    console.log('Email sent successfully:', result.messageId)

    res.json({
      success: true,
      message: 'Email sent successfully',
      data: {
        messageId: result.messageId,
        emailId: emailId.toString(),
        sentAt: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('Email sending failed:', error)
    throw createError(`Failed to send email: ${error.message}`, 500)
  }
}))

// POST /api/dashboard/email/draft - Save draft
router.post('/draft', upload.array('attachments', 10), asyncHandler(async (req, res) => {
  const {
    to,
    cc,
    bcc,
    subject,
    body,
    priority = 'normal'
  } = req.body

  const emailId = emailIdCounter++
  const draft = {
    id: emailId.toString(),
    from: 'm-860935@moe-dl.edu.my',
    to: to ? (Array.isArray(to) ? to : [to]) : [],
    cc: cc ? (Array.isArray(cc) ? cc : [cc]) : undefined,
    bcc: bcc ? (Array.isArray(bcc) ? bcc : [bcc]) : undefined,
    subject: subject || '',
    body: body || '',
    date: new Date().toISOString(),
    read: true,
    starred: false,
    archived: false,
    folder: 'drafts',
    priority,
    labels: [],
    attachments: req.files ? (req.files as Express.Multer.File[]).map(file => ({
      name: file.originalname,
      size: `${Math.round(file.buffer.length / 1024)} KB`,
      type: file.mimetype
    })) : []
  }

  emailStorage.set(emailId.toString(), draft)

  res.json({
    success: true,
    message: 'Draft saved successfully',
    data: {
      draftId: emailId.toString(),
      savedAt: new Date().toISOString()
    }
  })
}))

// GET /api/dashboard/email/:id - Get specific email
router.get('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params
  
  // Check stored emails first
  const email = emailStorage.get(id)
  
  if (email) {
    res.json({
      success: true,
      data: email
    })
    return
  }

  // Mock email data for demo
  const mockEmail = {
    id,
    from: 'demo@university.edu',
    to: ['m-860935@moe-dl.edu.my'],
    subject: 'Demo Email',
    body: 'This is a demo email for testing purposes.',
    date: new Date().toISOString(),
    read: true,
    starred: false,
    archived: false,
    folder: 'inbox',
    priority: 'normal',
    labels: [],
    attachments: []
  }

  res.json({
    success: true,
    data: mockEmail
  })
}))

// PUT /api/dashboard/email/:id - Update email (mark as read, star, etc.)
router.put('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params
  const updates = req.body

  const email = emailStorage.get(id)
  
  if (!email) {
    throw createError('Email not found', 404)
  }

  const updatedEmail = {
    ...email,
    ...updates,
    updatedAt: new Date().toISOString()
  }

  emailStorage.set(id, updatedEmail)

  res.json({
    success: true,
    message: 'Email updated successfully',
    data: updatedEmail
  })
}))

// DELETE /api/dashboard/email/:id - Delete email
router.delete('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params
  
  const email = emailStorage.get(id)
  
  if (!email) {
    throw createError('Email not found', 404)
  }

  // Move to trash instead of permanent delete
  const trashedEmail = {
    ...email,
    folder: 'trash',
    deletedAt: new Date().toISOString()
  }

  emailStorage.set(id, trashedEmail)

  res.json({
    success: true,
    message: 'Email moved to trash'
  })
}))

// POST /api/dashboard/email/bulk - Bulk operations
router.post('/bulk', asyncHandler(async (req, res) => {
  const { emailIds, action } = req.body

  if (!emailIds || !Array.isArray(emailIds) || emailIds.length === 0) {
    throw createError('Email IDs are required', 400)
  }

  const results = {
    success: 0,
    failed: 0,
    errors: [] as string[]
  }

  for (const emailId of emailIds) {
    try {
      const email = emailStorage.get(emailId)
      
      if (!email) {
        results.failed++
        results.errors.push(`Email ${emailId} not found`)
        continue
      }

      let updates = {}
      
      switch (action) {
        case 'markRead':
          updates = { read: true }
          break
        case 'markUnread':
          updates = { read: false }
          break
        case 'star':
          updates = { starred: true }
          break
        case 'unstar':
          updates = { starred: false }
          break
        case 'archive':
          updates = { archived: true }
          break
        case 'delete':
          updates = { folder: 'trash', deletedAt: new Date().toISOString() }
          break
        default:
          results.failed++
          results.errors.push(`Unknown action: ${action}`)
          continue
      }

      const updatedEmail = {
        ...email,
        ...updates,
        updatedAt: new Date().toISOString()
      }

      emailStorage.set(emailId, updatedEmail)
      results.success++

    } catch (error) {
      results.failed++
      results.errors.push(`Failed to update email ${emailId}: ${error.message}`)
    }
  }

  res.json({
    success: true,
    message: `Bulk operation completed: ${results.success} successful, ${results.failed} failed`,
    data: results
  })
}))

// GET /api/dashboard/email/search - Search emails
router.get('/search', asyncHandler(async (req, res) => {
  const { q, folder, from, to, subject, dateFrom, dateTo } = req.query

  // Mock search implementation
  const allEmails = Array.from(emailStorage.values())
  
  let results = allEmails

  if (q) {
    const query = (q as string).toLowerCase()
    results = results.filter(email =>
      email.subject.toLowerCase().includes(query) ||
      email.body.toLowerCase().includes(query) ||
      email.from.toLowerCase().includes(query)
    )
  }

  if (folder) {
    results = results.filter(email => email.folder === folder)
  }

  if (from) {
    results = results.filter(email => 
      email.from.toLowerCase().includes((from as string).toLowerCase())
    )
  }

  if (subject) {
    results = results.filter(email =>
      email.subject.toLowerCase().includes((subject as string).toLowerCase())
    )
  }

  if (dateFrom) {
    results = results.filter(email =>
      new Date(email.date) >= new Date(dateFrom as string)
    )
  }

  if (dateTo) {
    results = results.filter(email =>
      new Date(email.date) <= new Date(dateTo as string)
    )
  }

  res.json({
    success: true,
    data: {
      emails: results,
      total: results.length,
      query: { q, folder, from, to, subject, dateFrom, dateTo }
    }
  })
}))

// GET /api/dashboard/email/stats - Get email statistics
router.get('/stats', asyncHandler(async (req, res) => {
  const allEmails = Array.from(emailStorage.values())
  
  const stats = {
    total: allEmails.length,
    inbox: allEmails.filter(e => e.folder === 'inbox').length,
    sent: allEmails.filter(e => e.folder === 'sent').length,
    drafts: allEmails.filter(e => e.folder === 'drafts').length,
    trash: allEmails.filter(e => e.folder === 'trash').length,
    unread: allEmails.filter(e => !e.read).length,
    starred: allEmails.filter(e => e.starred).length,
    archived: allEmails.filter(e => e.archived).length,
    withAttachments: allEmails.filter(e => e.attachments && e.attachments.length > 0).length,
    highPriority: allEmails.filter(e => e.priority === 'high').length,
    thisWeek: allEmails.filter(e => {
      const emailDate = new Date(e.date)
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      return emailDate >= weekAgo
    }).length,
    thisMonth: allEmails.filter(e => {
      const emailDate = new Date(e.date)
      const monthAgo = new Date()
      monthAgo.setMonth(monthAgo.getMonth() - 1)
      return emailDate >= monthAgo
    }).length
  }

  res.json({
    success: true,
    data: stats
  })
}))

// Test email connection endpoint
router.get('/test-connection', asyncHandler(async (req, res) => {
  try {
    const isConnected = await emailService.verifyConnection()
    
    res.json({
      success: true,
      message: isConnected ? 'Email connection verified successfully' : 'Email connection failed',
      data: {
        connected: isConnected,
        service: 'Gmail SMTP',
        host: 'smtp.gmail.com',
        port: 587
      }
    })
  } catch (error) {
    res.json({
      success: false,
      message: 'Email connection test failed',
      error: error.message
    })
  }
}))

export default router

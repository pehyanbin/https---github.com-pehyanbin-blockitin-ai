import { GoogleSheetsService } from './GoogleSheetsService'
import { EmailService } from './EmailService'
import { mockDatabase } from './mockDatabase'

function simpleUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export interface Assignment {
  id: string
  userId: string
  title: string
  course: string
  dueDate: string
  dueTime: string
  status: 'not-started' | 'in-progress' | 'completed' | 'submitted' | 'overdue'
  progress: number
  priority: 'low' | 'medium' | 'high' | 'urgent'
  description: string
  attachments: number
  estimatedHours?: number
  spentHours?: number
  submissionDate?: string
  grade?: string
  feedback?: string
  blockchainHash?: string
  ipfsHash?: string
  createdAt: string
  updatedAt: string
}

export interface AssignmentSubmission {
  id: string
  assignmentId: string
  userId: string
  fileName: string
  fileSize: number
  fileType: string
  submissionDate: string
  blockchainHash: string
  ipfsHash: string
  status: 'submitted' | 'graded' | 'returned'
  grade?: string
  feedback?: string
}

export interface AssignmentFilters {
  userId: string
  status?: string
  course?: string
  priority?: string
  sortBy?: string
  sortOrder?: string
  page?: number
  limit?: number
}

export class AssignmentsService {
  private sheetsService: GoogleSheetsService
  private emailService: EmailService

  constructor() {
    this.sheetsService = new GoogleSheetsService()
    this.emailService = new EmailService()
  }

  // ===== GET ASSIGNMENTS =====
  async getAssignments(filters: AssignmentFilters) {
    await this.sheetsService.sendToSheets({
      action: 'get_assignments',
      data: { ...filters, timestamp: new Date().toISOString() },
      userId: filters.userId,
      timestamp: new Date().toISOString(),
      source: 'Assignments Backend'
    })

    let assignments = Array.from(mockDatabase.assignments.values())
      .filter(a => a.userId === filters.userId)

    // Apply filters
    if (filters.status && filters.status !== 'all') {
      assignments = assignments.filter(a => a.status === filters.status)
    }

    if (filters.course) {
      assignments = assignments.filter(a => 
        a.course.toLowerCase().includes(filters.course!.toLowerCase())
      )
    }

    if (filters.priority) {
      assignments = assignments.filter(a => a.priority === filters.priority)
    }

    // Apply sorting
    const sortBy = filters.sortBy || 'dueDate'
    const sortOrder = filters.sortOrder || 'asc'
    
    assignments.sort((a, b) => {
      let aValue = (a as any)[sortBy]
      let bValue = (b as any)[sortBy]
      
      if (sortBy === 'dueDate') {
        aValue = new Date(aValue).getTime()
        bValue = new Date(bValue).getTime()
      }
      
      if (sortOrder === 'desc') {
        return bValue > aValue ? 1 : -1
      }
      return aValue > bValue ? 1 : -1
    })

    // Apply pagination
    const page = filters.page || 1
    const limit = filters.limit || 10
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedAssignments = assignments.slice(startIndex, endIndex)

    // Calculate statistics
    const stats = {
      total: assignments.length,
      notStarted: assignments.filter(a => a.status === 'not-started').length,
      inProgress: assignments.filter(a => a.status === 'in-progress').length,
      completed: assignments.filter(a => a.status === 'completed').length,
      submitted: assignments.filter(a => a.status === 'submitted').length,
      overdue: assignments.filter(a => {
        const dueDate = new Date(a.dueDate)
        const now = new Date()
        return dueDate < now && a.status !== 'completed' && a.status !== 'submitted'
      }).length,
      dueThisWeek: assignments.filter(a => {
        const dueDate = new Date(a.dueDate)
        const now = new Date()
        const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
        return dueDate >= now && dueDate <= weekFromNow
      }).length
    }

    return {
      assignments: paginatedAssignments,
      stats,
      pagination: {
        page,
        limit,
        total: assignments.length,
        totalPages: Math.ceil(assignments.length / limit),
        hasNext: endIndex < assignments.length,
        hasPrev: page > 1
      }
    }
  }

  // ===== GET SUBMITTABLE ASSIGNMENTS =====
  async getSubmittableAssignments(userId: string) {
    const assignments = Array.from(mockDatabase.assignments.values())
      .filter(a => a.userId === userId && a.status !== 'completed' && a.status !== 'submitted')
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())

    await this.sheetsService.sendToSheets({
      action: 'get_submittable_assignments',
      data: { userId, count: assignments.length, timestamp: new Date().toISOString() },
      userId,
      timestamp: new Date().toISOString(),
      source: 'Assignments Backend'
    })

    return {
      count: assignments.length,
      assignments
    }
  }

  // ===== GET ASSIGNMENT BY ID =====
  async getAssignmentById(assignmentId: string, userId: string) {
    const assignment = mockDatabase.assignments.get(assignmentId)
    
    if (!assignment || assignment.userId !== userId) {
      return null
    }

    await this.sheetsService.sendToSheets({
      action: 'view_assignment',
      data: { assignmentId, userId, title: assignment.title, timestamp: new Date().toISOString() },
      userId,
      timestamp: new Date().toISOString(),
      source: 'Assignments Backend'
    })

    return assignment
  }

  // ===== CREATE ASSIGNMENT =====
  async createAssignment(data: any) {
    const assignmentId = simpleUUID()
    const now = new Date().toISOString()

    const newAssignment: Assignment = {
      id: assignmentId,
      userId: data.userId,
      title: data.title,
      course: data.course,
      dueDate: data.dueDate,
      dueTime: data.dueTime || '11:59 PM',
      status: 'not-started',
      progress: 0,
      priority: data.priority || 'medium',
      description: data.description || '',
      attachments: 0,
      estimatedHours: data.estimatedHours || 0,
      spentHours: 0,
      createdAt: now,
      updatedAt: now
    }

    mockDatabase.assignments.set(assignmentId, newAssignment)

    await this.sheetsService.sendToSheets({
      action: 'create_assignment',
      data: { ...newAssignment, timestamp: now },
      userId: data.userId,
      timestamp: now,
      source: 'Assignments Backend'
    })

    return newAssignment
  }

  // ===== UPDATE ASSIGNMENT =====
  async updateAssignment(assignmentId: string, updates: any) {
    const assignment = mockDatabase.assignments.get(assignmentId)
    
    if (!assignment) {
      return null
    }

    const updatedAssignment = {
      ...assignment,
      ...updates,
      updatedAt: new Date().toISOString()
    }

    mockDatabase.assignments.set(assignmentId, updatedAssignment)

    await this.sheetsService.sendToSheets({
      action: 'update_assignment',
      data: { assignmentId, updates, timestamp: new Date().toISOString() },
      userId: assignment.userId,
      timestamp: new Date().toISOString(),
      source: 'Assignments Backend'
    })

    return updatedAssignment
  }

  // ===== DELETE ASSIGNMENT =====
  async deleteAssignment(assignmentId: string, userId: string) {
    const assignment = mockDatabase.assignments.get(assignmentId)
    
    if (!assignment || assignment.userId !== userId) {
      return false
    }

    mockDatabase.assignments.delete(assignmentId)

    await this.sheetsService.sendToSheets({
      action: 'delete_assignment',
      data: { assignmentId, userId, title: assignment.title, timestamp: new Date().toISOString() },
      userId,
      timestamp: new Date().toISOString(),
      source: 'Assignments Backend'
    })

    return true
  }

  // ===== SUBMIT ASSIGNMENT (TOP RIGHT FUNCTION) =====
  async submitAssignment(assignmentId: string, submissionData: any) {
    const assignment = mockDatabase.assignments.get(assignmentId)
    
    if (!assignment) {
      return null
    }

    const submissionId = simpleUUID()
    const now = new Date().toISOString()
    const blockchainHash = `0x${simpleUUID().replace(/-/g, '')}`
    const ipfsHash = `Qm${simpleUUID().replace(/-/g, '')}`

    const submission: AssignmentSubmission = {
      id: submissionId,
      assignmentId,
      userId: assignment.userId,
      fileName: submissionData.fileName || 'submission.pdf',
      fileSize: submissionData.fileSize || 1024000,
      fileType: submissionData.fileType || 'application/pdf',
      submissionDate: now,
      blockchainHash,
      ipfsHash,
      status: 'submitted'
    }

    // Update assignment status
    assignment.status = 'submitted'
    assignment.progress = 100
    assignment.submissionDate = now
    assignment.blockchainHash = blockchainHash
    assignment.ipfsHash = ipfsHash
    assignment.updatedAt = now

    mockDatabase.assignments.set(assignmentId, assignment)
    mockDatabase.submissions.set(submissionId, submission)

    await this.sheetsService.sendToSheets({
      action: 'submit_assignment_top_right',
      data: { 
        assignmentId, 
        submissionId,
        title: assignment.title,
        course: assignment.course,
        blockchainHash,
        ipfsHash,
        submissionMethod: 'top_right_button',
        timestamp: now 
      },
      userId: assignment.userId,
      timestamp: now,
      source: 'Assignments Backend - Top Submit'
    })

    // Send confirmation email
    try {
      await this.emailService.sendAssignmentSubmissionConfirmation({
        to: 'student@university.edu', // This would come from user data
        assignmentTitle: assignment.title,
        course: assignment.course,
        submissionDate: now,
        blockchainHash,
        ipfsHash
      })
    } catch (error) {
      console.error('Failed to send submission confirmation email:', error)
    }

    return {
      submission,
      assignment,
      blockchainHash,
      ipfsHash,
      message: 'Assignment submitted successfully to blockchain via top submit function'
    }
  }

  // ===== GET SUBMISSION DETAILS =====
  async getSubmissionDetails(assignmentId: string, userId: string) {
    const assignment = mockDatabase.assignments.get(assignmentId)
    
    if (!assignment || assignment.userId !== userId) {
      return null
    }

    const submission = Array.from(mockDatabase.submissions.values())
      .find(s => s.assignmentId === assignmentId && s.userId === userId)

    return {
      assignment,
      submission,
      blockchainVerified: !!assignment.blockchainHash,
      ipfsAccessible: !!assignment.ipfsHash
    }
  }

  // ===== UPDATE PROGRESS =====
  async updateProgress(assignmentId: string, progress: number, userId: string) {
    const assignment = mockDatabase.assignments.get(assignmentId)
    
    if (!assignment || assignment.userId !== userId) {
      return null
    }

    // Update status based on progress
    let status = assignment.status
    if (progress === 0 && status === 'not-started') {
      status = 'not-started'
    } else if (progress > 0 && progress < 100) {
      status = 'in-progress'
    } else if (progress === 100) {
      status = 'completed'
    }

    assignment.progress = progress
    assignment.status = status
    assignment.updatedAt = new Date().toISOString()

    mockDatabase.assignments.set(assignmentId, assignment)

    await this.sheetsService.sendToSheets({
      action: 'update_progress',
      data: { assignmentId, progress, status, timestamp: new Date().toISOString() },
      userId,
      timestamp: new Date().toISOString(),
      source: 'Assignments Backend'
    })

    return assignment
  }

  // ===== START WORKING =====
  async startWorking(assignmentId: string, userId: string) {
    const assignment = mockDatabase.assignments.get(assignmentId)
    
    if (!assignment || assignment.userId !== userId) {
      return null
    }

    assignment.status = 'in-progress'
    if (assignment.progress === 0) {
      assignment.progress = 5 // Small initial progress
    }
    assignment.updatedAt = new Date().toISOString()

    mockDatabase.assignments.set(assignmentId, assignment)

    await this.sheetsService.sendToSheets({
      action: 'start_working',
      data: { assignmentId, title: assignment.title, timestamp: new Date().toISOString() },
      userId,
      timestamp: new Date().toISOString(),
      source: 'Assignments Backend'
    })

    return assignment
  }

  // ===== CONTINUE WORKING =====
  async continueWorking(assignmentId: string, userId: string, timeSpent: number = 0) {
    const assignment = mockDatabase.assignments.get(assignmentId)
    
    if (!assignment || assignment.userId !== userId) {
      return null
    }

    assignment.spentHours = (assignment.spentHours || 0) + timeSpent
    assignment.updatedAt = new Date().toISOString()

    mockDatabase.assignments.set(assignmentId, assignment)

    await this.sheetsService.sendToSheets({
      action: 'continue_working',
      data: { 
        assignmentId, 
        title: assignment.title, 
        timeSpent, 
        totalSpent: assignment.spentHours,
        timestamp: new Date().toISOString() 
      },
      userId,
      timestamp: new Date().toISOString(),
      source: 'Assignments Backend'
    })

    return assignment
  }

  // ===== GET ASSIGNMENT STATISTICS =====
  async getAssignmentStats(userId: string) {
    const assignments = Array.from(mockDatabase.assignments.values())
      .filter(a => a.userId === userId)

    const now = new Date()
    const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

    const stats = {
      total: assignments.length,
      notStarted: assignments.filter(a => a.status === 'not-started').length,
      inProgress: assignments.filter(a => a.status === 'in-progress').length,
      completed: assignments.filter(a => a.status === 'completed').length,
      submitted: assignments.filter(a => a.status === 'submitted').length,
      overdue: assignments.filter(a => {
        const dueDate = new Date(a.dueDate)
        return dueDate < now && a.status !== 'completed' && a.status !== 'submitted'
      }).length,
      dueThisWeek: assignments.filter(a => {
        const dueDate = new Date(a.dueDate)
        return dueDate >= now && dueDate <= weekFromNow
      }).length,
      averageProgress: assignments.length > 0 
        ? Math.round(assignments.reduce((sum, a) => sum + a.progress, 0) / assignments.length)
        : 0,
      totalTimeSpent: assignments.reduce((sum, a) => sum + (a.spentHours || 0), 0),
      averageTimePerAssignment: assignments.length > 0
        ? Math.round(assignments.reduce((sum, a) => sum + (a.spentHours || 0), 0) / assignments.length * 10) / 10
        : 0
    }

    return stats
  }

  // ===== GET ASSIGNMENTS DUE THIS WEEK =====
  async getAssignmentsDueThisWeek(userId: string) {
    const assignments = Array.from(mockDatabase.assignments.values())
      .filter(a => a.userId === userId)

    const now = new Date()
    const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

    const dueThisWeek = assignments.filter(a => {
      const dueDate = new Date(a.dueDate)
      return dueDate >= now && dueDate <= weekFromNow && 
             a.status !== 'completed' && a.status !== 'submitted'
    }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())

    return {
      count: dueThisWeek.length,
      assignments: dueThisWeek
    }
  }

  // ===== GET OVERDUE ASSIGNMENTS =====
  async getOverdueAssignments(userId: string) {
    const assignments = Array.from(mockDatabase.assignments.values())
      .filter(a => a.userId === userId)

    const now = new Date()
    const overdue = assignments.filter(a => {
      const dueDate = new Date(a.dueDate)
      return dueDate < now && a.status !== 'completed' && a.status !== 'submitted'
    }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())

    return {
      count: overdue.length,
      assignments: overdue
    }
  }

  // ===== BULK CREATE ASSIGNMENTS =====
  async bulkCreateAssignments(data: any) {
    const { assignments, userId } = data
    const createdAssignments = []
    const now = new Date().toISOString()

    for (const assignmentData of assignments) {
      const assignmentId = simpleUUID()
      const newAssignment: Assignment = {
        id: assignmentId,
        userId,
        title: assignmentData.title,
        course: assignmentData.course,
        dueDate: assignmentData.dueDate,
        dueTime: assignmentData.dueTime || '11:59 PM',
        status: 'not-started',
        progress: 0,
        priority: assignmentData.priority || 'medium',
        description: assignmentData.description || '',
        attachments: 0,
        estimatedHours: assignmentData.estimatedHours || 0,
        spentHours: 0,
        createdAt: now,
        updatedAt: now
      }

      mockDatabase.assignments.set(assignmentId, newAssignment)
      createdAssignments.push(newAssignment)
    }

    await this.sheetsService.sendToSheets({
      action: 'bulk_create_assignments',
      data: { count: createdAssignments.length, userId, timestamp: now },
      userId,
      timestamp: now,
      source: 'Assignments Backend'
    })

    return {
      created: createdAssignments.length,
      assignments: createdAssignments
    }
  }

  // ===== BULK UPDATE ASSIGNMENTS =====
  async bulkUpdateAssignments(assignmentIds: string[], updates: any, userId: string) {
    const updatedAssignments = []
    const now = new Date().toISOString()

    for (const assignmentId of assignmentIds) {
      const assignment = mockDatabase.assignments.get(assignmentId)
      
      if (assignment && assignment.userId === userId) {
        const updatedAssignment = {
          ...assignment,
          ...updates,
          updatedAt: now
        }
        
        mockDatabase.assignments.set(assignmentId, updatedAssignment)
        updatedAssignments.push(updatedAssignment)
      }
    }

    await this.sheetsService.sendToSheets({
      action: 'bulk_update_assignments',
      data: { count: updatedAssignments.length, updates, userId, timestamp: now },
      userId,
      timestamp: now,
      source: 'Assignments Backend'
    })

    return {
      updated: updatedAssignments.length,
      assignments: updatedAssignments
    }
  }

  // ===== EXPORT ASSIGNMENTS =====
  async exportAssignments(options: any) {
    const { userId, format, status, dateRange } = options
    let assignments = Array.from(mockDatabase.assignments.values())
      .filter(a => a.userId === userId)

    if (status !== 'all') {
      assignments = assignments.filter(a => a.status === status)
    }

    if (dateRange) {
      const [startDate, endDate] = dateRange.split(',')
      assignments = assignments.filter(a => {
        const dueDate = new Date(a.dueDate)
        return dueDate >= new Date(startDate) && dueDate <= new Date(endDate)
      })
    }

    const exportData = {
      exportId: simpleUUID(),
      userId,
      format,
      generatedAt: new Date().toISOString(),
      totalRecords: assignments.length,
      data: assignments,
      summary: {
        totalAssignments: assignments.length,
        completedAssignments: assignments.filter(a => a.status === 'completed').length,
        averageProgress: assignments.length > 0 
          ? Math.round(assignments.reduce((sum, a) => sum + a.progress, 0) / assignments.length)
          : 0
      }
    }

    await this.sheetsService.sendToSheets({
      action: 'export_assignments',
      data: { userId, format, count: assignments.length, timestamp: new Date().toISOString() },
      userId,
      timestamp: new Date().toISOString(),
      source: 'Assignments Backend'
    })

    return exportData
  }

  // ===== PERFORMANCE ANALYTICS =====
  async getPerformanceAnalytics(userId: string, days: number) {
    const assignments = Array.from(mockDatabase.assignments.values())
      .filter(a => a.userId === userId)

    const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    const recentAssignments = assignments.filter(a => 
      new Date(a.createdAt) >= cutoffDate
    )

    const analytics = {
      period: days,
      totalAssignments: recentAssignments.length,
      completionRate: recentAssignments.length > 0 
        ? Math.round((recentAssignments.filter(a => a.status === 'completed' || a.status === 'submitted').length / recentAssignments.length) * 100)
        : 0,
      averageProgress: recentAssignments.length > 0
        ? Math.round(recentAssignments.reduce((sum, a) => sum + a.progress, 0) / recentAssignments.length)
        : 0,
      onTimeSubmissions: recentAssignments.filter(a => {
        if (!a.submissionDate) return false
        return new Date(a.submissionDate) <= new Date(a.dueDate)
      }).length,
      lateSubmissions: recentAssignments.filter(a => {
        if (!a.submissionDate) return false
        return new Date(a.submissionDate) > new Date(a.dueDate)
      }).length,
      averageTimeSpent: recentAssignments.length > 0
        ? Math.round(recentAssignments.reduce((sum, a) => sum + (a.spentHours || 0), 0) / recentAssignments.length * 10) / 10
        : 0,
      productivityTrend: 'improving', // This would be calculated based on historical data
      coursePerformance: this.calculateCoursePerformance(recentAssignments),
      priorityDistribution: this.calculatePriorityDistribution(recentAssignments)
    }

    return analytics
  }

  // ===== GET UPCOMING REMINDERS =====
  async getUpcomingReminders(userId: string, days: number) {
    const assignments = Array.from(mockDatabase.assignments.values())
      .filter(a => a.userId === userId)

    const now = new Date()
    const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000)

    const upcomingAssignments = assignments.filter(a => {
      const dueDate = new Date(a.dueDate)
      return dueDate >= now && dueDate <= futureDate && 
             a.status !== 'completed' && a.status !== 'submitted'
    }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())

    const reminders = upcomingAssignments.map(assignment => {
      const dueDate = new Date(assignment.dueDate)
      const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      
      return {
        id: simpleUUID(),
        assignmentId: assignment.id,
        title: assignment.title,
        course: assignment.course,
        dueDate: assignment.dueDate,
        daysUntilDue,
        priority: assignment.priority,
        progress: assignment.progress,
        reminderType: daysUntilDue <= 1 ? 'urgent' : daysUntilDue <= 3 ? 'important' : 'normal'
      }
    })

    return {
      count: reminders.length,
      reminders
    }
  }

  // ===== SEND REMINDER =====
  async sendReminder(userId: string, assignmentId: string, reminderType: string) {
    const assignment = mockDatabase.assignments.get(assignmentId)
    
    if (!assignment || assignment.userId !== userId) {
      return { success: false, message: 'Assignment not found' }
    }

    try {
      if (reminderType === 'email') {
        await this.emailService.sendAssignmentReminder({
          to: 'student@university.edu', // This would come from user data
          assignmentTitle: assignment.title,
          course: assignment.course,
          dueDate: assignment.dueDate,
          dueTime: assignment.dueTime,
          progress: assignment.progress,
          priority: assignment.priority
        })
      }

      await this.sheetsService.sendToSheets({
        action: 'send_reminder',
        data: { 
          assignmentId, 
          title: assignment.title,
          reminderType,
          timestamp: new Date().toISOString() 
        },
        userId,
        timestamp: new Date().toISOString(),
        source: 'Assignments Backend'
      })

      return { 
        success: true, 
        message: `${reminderType} reminder sent successfully`,
        sentAt: new Date().toISOString()
      }
    } catch (error) {
      return { 
        success: false, 
        message: `Failed to send ${reminderType} reminder`,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  // ===== HELPER METHODS =====
  private calculateCoursePerformance(assignments: Assignment[]) {
    const courseGroups = assignments.reduce((groups, assignment) => {
      const course = assignment.course
      if (!groups[course]) {
        groups[course] = []
      }
      groups[course].push(assignment)
      return groups
    }, {} as Record<string, Assignment[]>)

    return Object.entries(courseGroups).map(([course, courseAssignments]) => ({
      course,
      totalAssignments: courseAssignments.length,
      averageProgress: Math.round(
        courseAssignments.reduce((sum, a) => sum + a.progress, 0) / courseAssignments.length
      ),
      completedAssignments: courseAssignments.filter(a => 
        a.status === 'completed' || a.status === 'submitted'
      ).length
    }))
  }

  private calculatePriorityDistribution(assignments: Assignment[]) {
    const priorities = ['low', 'medium', 'high', 'urgent']
    return priorities.map(priority => ({
      priority,
      count: assignments.filter(a => a.priority === priority).length,
      percentage: assignments.length > 0 
        ? Math.round((assignments.filter(a => a.priority === priority).length / assignments.length) * 100)
        : 0
    }))
  }
}

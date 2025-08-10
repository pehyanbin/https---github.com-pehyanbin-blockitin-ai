import { Email, EmailAttachment, EmailStats } from '../models/Email'

export class EmailUtils {
  static formatEmailAddress(email: string, name?: string): string {
    if (name) {
      return `"${name}" <${email}>`
    }
    return email
  }

  static parseEmailAddress(emailString: string): { email: string; name?: string } {
    const match = emailString.match(/^"?([^"]*)"?\s*<(.+)>$/)
    if (match) {
      return {
        name: match[1].trim(),
        email: match[2].trim()
      }
    }
    return { email: emailString.trim() }
  }

  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B'
    
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
  }

  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  static extractEmailsFromString(text: string): string[] {
    const emailRegex = /[^\s@]+@[^\s@]+\.[^\s@]+/g
    const matches = text.match(emailRegex)
    return matches ? matches.filter(email => this.isValidEmail(email)) : []
  }

  static generateMessageId(): string {
    const timestamp = Date.now()
    const random = Math.random().toString(36).substring(2)
    return `<${timestamp}.${random}@blockitin.ai>`
  }

  static formatDate(date: string | Date): string {
    const emailDate = new Date(date)
    const now = new Date()
    const diffInHours = (now.getTime() - emailDate.getTime()) / (1000 * 60 * 60)

    if (diffInHours < 1) {
      const diffInMinutes = Math.floor(diffInHours * 60)
      return `${diffInMinutes} minute${diffInMinutes !== 1 ? 's' : ''} ago`
    } else if (diffInHours < 24) {
      const hours = Math.floor(diffInHours)
      return `${hours} hour${hours !== 1 ? 's' : ''} ago`
    } else if (diffInHours < 168) { // 7 days
      const days = Math.floor(diffInHours / 24)
      return `${days} day${days !== 1 ? 's' : ''} ago`
    } else {
      return emailDate.toLocaleDateString()
    }
  }

  static truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength - 3) + '...'
  }

  static highlightSearchTerms(text: string, searchTerm: string): string {
    if (!searchTerm) return text
    
    const regex = new RegExp(`(${searchTerm})`, 'gi')
    return text.replace(regex, '<mark>$1</mark>')
  }

  static calculateEmailStats(emails: Email[]): EmailStats {
    const stats: EmailStats = {
      total: emails.length,
      inbox: 0,
      sent: 0,
      drafts: 0,
      trash: 0,
      spam: 0,
      unread: 0,
      starred: 0,
      archived: 0,
      withAttachments: 0,
      highPriority: 0,
      thisWeek: 0,
      thisMonth: 0,
      byFolder: {},
      byLabel: {},
      byPriority: { high: 0, normal: 0, low: 0 }
    }

    const now = new Date()
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    emails.forEach(email => {
      // Folder counts
      stats.byFolder[email.folder] = (stats.byFolder[email.folder] || 0) + 1
      
      switch (email.folder) {
        case 'inbox': stats.inbox++; break
        case 'sent': stats.sent++; break
        case 'drafts': stats.drafts++; break
        case 'trash': stats.trash++; break
        case 'spam': stats.spam++; break
      }

      // Status counts
      if (!email.read) stats.unread++
      if (email.starred) stats.starred++
      if (email.archived) stats.archived++
      if (email.attachments && email.attachments.length > 0) stats.withAttachments++
      if (email.priority === 'high') stats.highPriority++

      // Priority counts
      stats.byPriority[email.priority]++

      // Date-based counts
      const emailDate = new Date(email.date)
      if (emailDate >= weekAgo) stats.thisWeek++
      if (emailDate >= monthAgo) stats.thisMonth++

      // Label counts
      email.labels.forEach(label => {
        stats.byLabel[label] = (stats.byLabel[label] || 0) + 1
      })
    })

    return stats
  }

  static sanitizeHtml(html: string): string {
    // Basic HTML sanitization - in production, use a proper library like DOMPurify
    return html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '')
  }

  static convertTextToHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '<')
      .replace(/>/g, '>')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n/g, '<br>')
      .replace(/^/, '<p>')
      .replace(/$/, '</p>')
  }

  static extractPlainTextFromHtml(html: string): string {
    return html
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/</g, '<')
      .replace(/>/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#x27;/g, "'")
      .trim()
  }

  static generateEmailPreview(body: string, maxLength: number = 150): string {
    const plainText = this.extractPlainTextFromHtml(body)
    return this.truncateText(plainText, maxLength)
  }

  static validateAttachment(file: Express.Multer.File): { valid: boolean; error?: string } {
    const maxSize = 25 * 1024 * 1024 // 25MB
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

    if (file.size > maxSize) {
      return { valid: false, error: 'File size exceeds 25MB limit' }
    }

    if (!allowedTypes.includes(file.mimetype)) {
      return { valid: false, error: 'File type not allowed' }
    }

    return { valid: true }
  }

  static createEmailThread(emails: Email[]): Email[][] {
    const threads: Email[][] = []
    const processedEmails = new Set<string>()

    emails.forEach(email => {
      if (processedEmails.has(email.id)) return

      const thread: Email[] = [email]
      processedEmails.add(email.id)

      // Find related emails by subject and references
      const relatedEmails = emails.filter(otherEmail => 
        !processedEmails.has(otherEmail.id) &&
        (
          (email.inReplyTo && otherEmail.messageId === email.inReplyTo) ||
          (otherEmail.inReplyTo && email.messageId === otherEmail.inReplyTo) ||
          (email.subject.replace(/^(Re:|Fwd?:)\s*/i, '') === 
           otherEmail.subject.replace(/^(Re:|Fwd?:)\s*/i, ''))
        )
      )

      relatedEmails.forEach(relatedEmail => {
        thread.push(relatedEmail)
        processedEmails.add(relatedEmail.id)
      })

      // Sort thread by date
      thread.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      threads.push(thread)
    })

    return threads
  }
}

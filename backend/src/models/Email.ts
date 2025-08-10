export interface Email {
  id: string
  from: string
  to: string[]
  cc?: string[]
  bcc?: string[]
  subject: string
  body: string
  date: string
  read: boolean
  starred: boolean
  archived: boolean
  folder: 'inbox' | 'sent' | 'drafts' | 'trash' | 'spam'
  priority: 'high' | 'normal' | 'low'
  labels: string[]
  attachments?: EmailAttachment[]
  messageId?: string
  inReplyTo?: string
  references?: string[]
  createdAt: string
  updatedAt?: string
  deletedAt?: string
}

export interface EmailAttachment {
  id: string
  name: string
  size: string
  type: string
  url?: string
  buffer?: Buffer
}

export interface EmailFolder {
  id: string
  name: string
  count: number
  unreadCount: number
  icon: string
  color?: string
}

export interface EmailLabel {
  id: string
  name: string
  color: string
  count: number
}

export interface EmailFilter {
  search?: string
  folder?: string
  from?: string
  to?: string
  subject?: string
  dateFrom?: string
  dateTo?: string
  priority?: 'high' | 'normal' | 'low'
  hasAttachments?: boolean
  labels?: string[]
  read?: boolean
  starred?: boolean
  archived?: boolean
}

export interface EmailStats {
  total: number
  inbox: number
  sent: number
  drafts: number
  trash: number
  spam: number
  unread: number
  starred: number
  archived: number
  withAttachments: number
  highPriority: number
  thisWeek: number
  thisMonth: number
  byFolder: Record<string, number>
  byLabel: Record<string, number>
  byPriority: Record<string, number>
}

export interface EmailSearchResult {
  emails: Email[]
  total: number
  page: number
  limit: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
  filters: EmailFilter
  stats: EmailStats
}

export interface BulkEmailOperation {
  emailIds: string[]
  action: 'markRead' | 'markUnread' | 'star' | 'unstar' | 'archive' | 'unarchive' | 'delete' | 'addLabel' | 'removeLabel'
  value?: string // For label operations
}

export interface BulkEmailResult {
  success: number
  failed: number
  errors: string[]
  processed: string[]
}

// Email composition interfaces
export interface EmailDraft {
  id?: string
  to: string
  cc?: string
  bcc?: string
  subject: string
  body: string
  attachments: File[]
  priority: 'high' | 'normal' | 'low'
  scheduled: boolean
  scheduleDate?: string
  labels?: string[]
  autoSave?: boolean
  lastSaved?: string
}

export interface EmailTemplate {
  id: string
  name: string
  subject: string
  body: string
  variables: string[]
  category: string
  isDefault: boolean
  createdAt: string
  updatedAt?: string
}

export interface EmailSignature {
  id: string
  name: string
  content: string
  isDefault: boolean
  createdAt: string
  updatedAt?: string
}

export interface EmailSettings {
  signature: EmailSignature
  autoReply: {
    enabled: boolean
    subject: string
    body: string
    startDate?: string
    endDate?: string
  }
  notifications: {
    desktop: boolean
    email: boolean
    sound: boolean
  }
  display: {
    theme: 'light' | 'dark' | 'auto'
    density: 'comfortable' | 'compact'
    previewPane: 'right' | 'bottom' | 'hidden'
  }
  security: {
    readReceipts: boolean
    blockImages: boolean
    warnExternalLinks: boolean
  }
  filters: EmailFilter[]
  labels: EmailLabel[]
}

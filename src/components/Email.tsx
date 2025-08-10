import React, { useState, useEffect } from 'react'
import { 
  Mail, 
  Send, 
  Inbox, 
  Star, 
  Archive, 
  Trash2, 
  Search, 
  Filter, 
  Paperclip, 
  Reply, 
  ReplyAll, 
  Forward, 
  MoreHorizontal,
  Edit3,
  Save,
  X,
  Plus,
  Download,
  Eye,
  EyeOff,
  RefreshCw,
  Settings,
  User,
  Calendar,
  Flag,
  Tag,
  Folder,
  ChevronDown,
  ChevronRight,
  Clock,
  AlertCircle,
  CheckCircle,
  Upload
} from 'lucide-react'

interface EmailMessage {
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
  attachments?: Array<{
    name: string
    size: string
    type: string
    url: string
  }>
  priority: 'high' | 'normal' | 'low'
  labels: string[]
}

interface EmailFolder {
  id: string
  name: string
  count: number
  icon: React.ReactNode
}

const Email: React.FC = () => {
  const [currentView, setCurrentView] = useState<'inbox' | 'compose' | 'sent' | 'drafts' | 'trash' | 'settings'>('inbox')
  const [selectedEmail, setSelectedEmail] = useState<EmailMessage | null>(null)
  const [emails, setEmails] = useState<EmailMessage[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedEmails, setSelectedEmails] = useState<Set<string>>(new Set())
  const [isLoading, setIsLoading] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [composeData, setComposeData] = useState({
    to: '',
    cc: '',
    bcc: '',
    subject: '',
    body: '',
    attachments: [] as File[],
    priority: 'normal' as 'high' | 'normal' | 'low',
    scheduled: false,
    scheduleDate: ''
  })

  const folders: EmailFolder[] = [
    { id: 'inbox', name: 'Inbox', count: 12, icon: <Inbox className="w-4 h-4" /> },
    { id: 'sent', name: 'Sent', count: 45, icon: <Send className="w-4 h-4" /> },
    { id: 'drafts', name: 'Drafts', count: 3, icon: <Edit3 className="w-4 h-4" /> },
    { id: 'starred', name: 'Starred', count: 8, icon: <Star className="w-4 h-4" /> },
    { id: 'archive', name: 'Archive', count: 156, icon: <Archive className="w-4 h-4" /> },
    { id: 'trash', name: 'Trash', count: 7, icon: <Trash2 className="w-4 h-4" /> }
  ]

  // Mock email data
  useEffect(() => {
    const mockEmails: EmailMessage[] = [
      {
        id: '1',
        from: 'dean@university.edu',
        to: ['m-860935@moe-dl.edu.my'],
        subject: 'Academic Excellence Award Notification',
        body: 'Dear Student,\n\nCongratulations! You have been selected for the Academic Excellence Award for your outstanding performance this semester.\n\nBest regards,\nDean of Academic Affairs',
        date: '2024-01-15T10:30:00Z',
        read: false,
        starred: true,
        archived: false,
        folder: 'inbox',
        priority: 'high',
        labels: ['Important', 'Academic']
      },
      {
        id: '2',
        from: 'registrar@university.edu',
        to: ['m-860935@moe-dl.edu.my'],
        subject: 'Transcript Request Confirmation',
        body: 'Your official transcript request has been processed and will be available for pickup within 3-5 business days.',
        date: '2024-01-14T14:20:00Z',
        read: true,
        starred: false,
        archived: false,
        folder: 'inbox',
        priority: 'normal',
        labels: ['Administrative'],
        attachments: [
          { name: 'transcript_receipt.pdf', size: '245 KB', type: 'application/pdf', url: '#' }
        ]
      },
      {
        id: '3',
        from: 'library@university.edu',
        to: ['m-860935@moe-dl.edu.my'],
        subject: 'Book Return Reminder',
        body: 'This is a friendly reminder that the following books are due for return:\n\n1. Advanced Machine Learning - Due: Jan 20, 2024\n2. Data Structures & Algorithms - Due: Jan 22, 2024',
        date: '2024-01-13T09:15:00Z',
        read: true,
        starred: false,
        archived: false,
        folder: 'inbox',
        priority: 'normal',
        labels: ['Library']
      }
    ]
    setEmails(mockEmails)
  }, [])

  const handleSendEmail = async () => {
    setIsLoading(true)
    try {
      // Simulate API call to send email
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const newEmail: EmailMessage = {
        id: Date.now().toString(),
        from: 'm-860935@moe-dl.edu.my',
        to: composeData.to.split(',').map(email => email.trim()),
        cc: composeData.cc ? composeData.cc.split(',').map(email => email.trim()) : undefined,
        bcc: composeData.bcc ? composeData.bcc.split(',').map(email => email.trim()) : undefined,
        subject: composeData.subject,
        body: composeData.body,
        date: new Date().toISOString(),
        read: true,
        starred: false,
        archived: false,
        folder: 'sent',
        priority: composeData.priority,
        labels: []
      }

      setEmails(prev => [...prev, newEmail])
      setComposeData({
        to: '',
        cc: '',
        bcc: '',
        subject: '',
        body: '',
        attachments: [],
        priority: 'normal',
        scheduled: false,
        scheduleDate: ''
      })
      setCurrentView('sent')
      alert('Email sent successfully!')
    } catch (error) {
      alert('Failed to send email. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    setComposeData(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...files]
    }))
  }

  const removeAttachment = (index: number) => {
    setComposeData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }))
  }

  const toggleEmailSelection = (emailId: string) => {
    const newSelected = new Set(selectedEmails)
    if (newSelected.has(emailId)) {
      newSelected.delete(emailId)
    } else {
      newSelected.add(emailId)
    }
    setSelectedEmails(newSelected)
  }

  const handleBulkAction = (action: 'delete' | 'archive' | 'star' | 'markRead') => {
    setEmails(prev => prev.map(email => {
      if (selectedEmails.has(email.id)) {
        switch (action) {
          case 'delete':
            return { ...email, folder: 'trash' as const }
          case 'archive':
            return { ...email, archived: true }
          case 'star':
            return { ...email, starred: !email.starred }
          case 'markRead':
            return { ...email, read: true }
          default:
            return email
        }
      }
      return email
    }))
    setSelectedEmails(new Set())
  }

  const filteredEmails = emails.filter(email => {
    const matchesSearch = email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         email.from.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         email.body.toLowerCase().includes(searchQuery.toLowerCase())
    
    switch (currentView) {
      case 'inbox':
        return email.folder === 'inbox' && !email.archived && matchesSearch
      case 'sent':
        return email.folder === 'sent' && matchesSearch
      case 'drafts':
        return email.folder === 'drafts' && matchesSearch
      case 'trash':
        return email.folder === 'trash' && matchesSearch
      default:
        return matchesSearch
    }
  })

  const renderSidebar = () => (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <button
          onClick={() => setCurrentView('compose')}
          className="w-full bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 flex items-center justify-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Compose</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <nav className="p-2">
          {folders.map(folder => (
            <button
              key={folder.id}
              onClick={() => setCurrentView(folder.id as any)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg mb-1 transition-colors ${
                currentView === folder.id
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <div className="flex items-center space-x-3">
                {folder.icon}
                <span>{folder.name}</span>
              </div>
              <span className="text-sm text-gray-500">{folder.count}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-200">
          <h3 className="text-sm font-medium text-gray-900 mb-2">Labels</h3>
          <div className="space-y-1">
            {['Important', 'Academic', 'Administrative', 'Library', 'Personal'].map(label => (
              <div key={label} className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-indigo-500"></div>
                <span className="text-sm text-gray-600">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-gray-200">
        <button
          onClick={() => setCurrentView('settings')}
          className="w-full flex items-center space-x-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </button>
      </div>
    </div>
  )

  const renderEmailList = () => (
    <div className="flex-1 flex flex-col">
      {/* Toolbar */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search emails..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              <Filter className="w-4 h-4" />
            </button>
            <button
              onClick={() => window.location.reload()}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {selectedEmails.size > 0 && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">{selectedEmails.size} selected</span>
              <button
                onClick={() => handleBulkAction('markRead')}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                title="Mark as read"
              >
                <Eye className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleBulkAction('star')}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                title="Star"
              >
                <Star className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleBulkAction('archive')}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                title="Archive"
              >
                <Archive className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleBulkAction('delete')}
                className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {showFilters && (
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="grid grid-cols-4 gap-4">
              <select className="border border-gray-300 rounded-lg px-3 py-2">
                <option>All senders</option>
                <option>University</option>
                <option>Library</option>
                <option>Administration</option>
              </select>
              <select className="border border-gray-300 rounded-lg px-3 py-2">
                <option>All dates</option>
                <option>Today</option>
                <option>This week</option>
                <option>This month</option>
              </select>
              <select className="border border-gray-300 rounded-lg px-3 py-2">
                <option>All priorities</option>
                <option>High priority</option>
                <option>Normal priority</option>
                <option>Low priority</option>
              </select>
              <select className="border border-gray-300 rounded-lg px-3 py-2">
                <option>All labels</option>
                <option>Important</option>
                <option>Academic</option>
                <option>Administrative</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Email List */}
      <div className="flex-1 overflow-y-auto">
        {filteredEmails.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <Mail className="w-12 h-12 mb-4" />
            <p>No emails found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredEmails.map(email => (
              <div
                key={email.id}
                className={`p-4 hover:bg-gray-50 cursor-pointer ${
                  !email.read ? 'bg-blue-50' : ''
                } ${selectedEmails.has(email.id) ? 'bg-indigo-50' : ''}`}
                onClick={() => setSelectedEmail(email)}
              >
                <div className="flex items-center space-x-4">
                  <input
                    type="checkbox"
                    checked={selectedEmails.has(email.id)}
                    onChange={() => toggleEmailSelection(email.id)}
                    onClick={(e) => e.stopPropagation()}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setEmails(prev => prev.map(e => 
                        e.id === email.id ? { ...e, starred: !e.starred } : e
                      ))
                    }}
                    className={`${email.starred ? 'text-yellow-500' : 'text-gray-300'} hover:text-yellow-500`}
                  >
                    <Star className="w-4 h-4" />
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <p className={`text-sm ${!email.read ? 'font-semibold' : 'font-medium'} text-gray-900 truncate`}>
                          {email.from}
                        </p>
                        {email.priority === 'high' && (
                          <Flag className="w-3 h-3 text-red-500" />
                        )}
                        {email.attachments && email.attachments.length > 0 && (
                          <Paperclip className="w-3 h-3 text-gray-400" />
                        )}
                      </div>
                      <p className="text-xs text-gray-500">
                        {new Date(email.date).toLocaleDateString()}
                      </p>
                    </div>
                    <p className={`text-sm ${!email.read ? 'font-medium' : ''} text-gray-900 truncate mt-1`}>
                      {email.subject}
                    </p>
                    <p className="text-sm text-gray-500 truncate mt-1">
                      {email.body.substring(0, 100)}...
                    </p>
                    {email.labels.length > 0 && (
                      <div className="flex items-center space-x-1 mt-2">
                        {email.labels.map(label => (
                          <span
                            key={label}
                            className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800"
                          >
                            {label}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )

  const renderCompose = () => (
    <div className="flex-1 bg-white">
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Compose Email</h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentView('drafts')}
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded"
            >
              Save Draft
            </button>
            <button
              onClick={() => setCurrentView('inbox')}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-4">
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
            <input
              type="email"
              value={composeData.to}
              onChange={(e) => setComposeData(prev => ({ ...prev, to: e.target.value }))}
              placeholder="recipient@example.com"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">CC</label>
              <input
                type="email"
                value={composeData.cc}
                onChange={(e) => setComposeData(prev => ({ ...prev, cc: e.target.value }))}
                placeholder="cc@example.com"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">BCC</label>
              <input
                type="email"
                value={composeData.bcc}
                onChange={(e) => setComposeData(prev => ({ ...prev, bcc: e.target.value }))}
                placeholder="bcc@example.com"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
            <input
              type="text"
              value={composeData.subject}
              onChange={(e) => setComposeData(prev => ({ ...prev, subject: e.target.value }))}
              placeholder="Email subject"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-center space-x-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select
                value={composeData.priority}
                onChange={(e) => setComposeData(prev => ({ ...prev, priority: e.target.value as any }))}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="scheduled"
                checked={composeData.scheduled}
                onChange={(e) => setComposeData(prev => ({ ...prev, scheduled: e.target.checked }))}
                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <label htmlFor="scheduled" className="text-sm text-gray-700">Schedule send</label>
            </div>

            {composeData.scheduled && (
              <input
                type="datetime-local"
                value={composeData.scheduleDate}
                onChange={(e) => setComposeData(prev => ({ ...prev, scheduleDate: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
          <textarea
            value={composeData.body}
            onChange={(e) => setComposeData(prev => ({ ...prev, body: e.target.value }))}
            rows={12}
            placeholder="Write your message here..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Attachments</label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
            <input
              type="file"
              multiple
              onChange={handleFileUpload}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="cursor-pointer flex flex-col items-center justify-center"
            >
              <Upload className="w-8 h-8 text-gray-400 mb-2" />
              <span className="text-sm text-gray-600">Click to upload files or drag and drop</span>
            </label>
          </div>

          {composeData.attachments.length > 0 && (
            <div className="mt-4 space-y-2">
              {composeData.attachments.map((file, index) => (
                <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                  <div className="flex items-center space-x-2">
                    <Paperclip className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-700">{file.name}</span>
                    <span className="text-xs text-gray-500">({(file.size / 1024).toFixed(1)} KB)</span>
                  </div>
                  <button
                    onClick={() => removeAttachment(index)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <div className="flex items-center space-x-2">
            <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
              <Paperclip className="w-4 h-4" />
            </button>
            <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
              <Calendar className="w-4 h-4" />
            </button>
            <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
              <Tag className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentView('drafts')}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg"
            >
              Save Draft
            </button>
            <button
              onClick={handleSendEmail}
              disabled={isLoading || !composeData.to || !composeData.subject}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {isLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>{isLoading ? 'Sending...' : 'Send'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  const renderEmailView = () => {
    if (!selectedEmail) return null

    return (
      <div className="flex-1 bg-white">
        <div className="border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSelectedEmail(null)}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
            </button>
            <div className="flex items-center space-x-2">
              <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
                <Reply className="w-4 h-4" />
              </button>
              <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
                <ReplyAll className="w-4 h-4" />
              </button>
              <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
                <Forward className="w-4 h-4" />
              </button>
              <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
                <Archive className="w-4 h-4" />
              </button>
              <button className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg">
                <Trash2 className="w-4 h-4" />
              </button>
              <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">{selectedEmail.subject}</h1>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{selectedEmail.from}</p>
                  <p className="text-sm text-gray-500">
                    to {selectedEmail.to.join(', ')}
                    {selectedEmail.cc && selectedEmail.cc.length > 0 && (
                      <span> • cc {selectedEmail.cc.join(', ')}</span>
                    )}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">
                  {new Date(selectedEmail.date).toLocaleString()}
                </p>
                {selectedEmail.priority === 'high' && (
                  <div className="flex items-center justify-end space-x-1 mt-1">
                    <Flag className="w-3 h-3 text-red-500" />
                    <span className="text-xs text-red-500">High Priority</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {selectedEmail.attachments && selectedEmail.attachments.length > 0 && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="text-sm font-medium text-gray-900 mb-2">Attachments</h3>
              <div className="space-y-2">
                {selectedEmail.attachments.map((attachment, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Paperclip className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-700">{attachment.name}</span>
                      <span className="text-xs text-gray-500">({attachment.size})</span>
                    </div>
                    <button className="text-indigo-600 hover:text-indigo-800 text-sm">
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="prose max-w-none">
            <div className="whitespace-pre-wrap text-gray-900">
              {selectedEmail.body}
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="flex items-center space-x-4">
              <button className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                <Reply className="w-4 h-4" />
                <span>Reply</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                <ReplyAll className="w-4 h-4" />
                <span>Reply All</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                <Forward className="w-4 h-4" />
                <span>Forward</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const renderSettings = () => (
    <div className="flex-1 bg-white p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Email Settings</h2>
      
      <div className="space-y-6">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Account Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <input
                type="email"
                value="m-860935@moe-dl.edu.my"
                disabled
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
              <input
                type="text"
                defaultValue="Student Portal"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Email Preferences</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">Auto-reply to emails</span>
              <input type="checkbox" className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">Email notifications</span>
              <input type="checkbox" defaultChecked className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">Read receipts</span>
              <input type="checkbox" className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
            </div>
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Security</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">App Password</label>
              <div className="flex items-center space-x-2">
                <input
                  type="password"
                  value="tnig hgvi blzz vjbr"
                  disabled
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-100"
                />
                <button className="px-3 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                  Update
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">Two-factor authentication</span>
              <button className="px-3 py-1 text-sm bg-green-100 text-green-800 rounded-full">
                Enabled
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
            Save Settings
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="h-screen bg-gray-50 flex">
      {renderSidebar()}
      
      <div className="flex-1 flex">
        {currentView === 'compose' ? (
          renderCompose()
        ) : currentView === 'settings' ? (
          renderSettings()
        ) : selectedEmail ? (
          renderEmailView()
        ) : (
          renderEmailList()
        )}
      </div>
    </div>
  )
}

export default Email

import express from 'express'
import { asyncHandler } from '../../middleware/errorHandler'
import { mockDatabase } from '../../services/mockDatabase'
import { v4 as uuidv4 } from 'uuid'

const router = express.Router()

// Get all health documents for a user
router.get('/', asyncHandler(async (req, res) => {
  const userId = req.query.userId as string || 'default_user'
  
  const healthDocuments = Array.from(mockDatabase.healthRecords.values())
    .filter(record => record.userId === userId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const stats = {
    totalDocuments: healthDocuments.length,
    verifiedDocuments: healthDocuments.filter(doc => doc.status === 'verified').length,
    pendingDocuments: healthDocuments.filter(doc => doc.status === 'pending').length,
    sharedDocuments: healthDocuments.filter(doc => doc.shared).length,
    encryptedDocuments: healthDocuments.filter(doc => doc.encrypted).length
  }

  res.json({
    success: true,
    data: {
      documents: healthDocuments,
      stats,
      totalCount: healthDocuments.length
    }
  })
}))

// Upload new health document
router.post('/upload', asyncHandler(async (req, res) => {
  const { userId = 'default_user', type, title, provider, documentData, isPrivate = true } = req.body

  if (!type || !title || !provider) {
    return res.status(400).json({
      success: false,
      error: 'Missing required fields: type, title, provider'
    })
  }

  const newDocument = {
    id: uuidv4(),
    userId,
    type,
    title,
    date: new Date().toISOString().split('T')[0],
    provider,
    status: 'pending' as const,
    shared: !isPrivate,
    encrypted: isPrivate,
    ipfsHash: `Qm${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`,
    documentHash: `0x${Math.random().toString(16).substring(2, 66)}`,
    uploadedAt: new Date().toISOString(),
    fileSize: documentData ? Math.floor(Math.random() * 5000000) + 100000 : undefined,
    mimeType: documentData ? 'application/pdf' : undefined
  }

  mockDatabase.healthRecords.set(newDocument.id, newDocument)

  // Simulate document processing
  setTimeout(() => {
    const doc = mockDatabase.healthRecords.get(newDocument.id)
    if (doc) {
      doc.status = 'verified'
      mockDatabase.healthRecords.set(newDocument.id, doc)
    }
  }, 3000)

  res.json({
    success: true,
    message: 'Document uploaded successfully',
    data: newDocument
  })
}))

// Share health document
router.post('/:documentId/share', asyncHandler(async (req, res) => {
  const { documentId } = req.params
  const { shareWith, accessDuration = '24h', permissions = ['view'] } = req.body

  const document = mockDatabase.healthRecords.get(documentId)
  if (!document) {
    return res.status(404).json({
      success: false,
      error: 'Document not found'
    })
  }

  if (!shareWith) {
    return res.status(400).json({
      success: false,
      error: 'Share recipient is required'
    })
  }

  // Create share record
  const shareRecord = {
    id: uuidv4(),
    documentId,
    sharedWith: shareWith,
    sharedBy: document.userId,
    permissions,
    accessDuration,
    shareLink: `https://blockitin.ai/shared/${uuidv4()}`,
    expiresAt: new Date(Date.now() + (accessDuration === '24h' ? 24 * 60 * 60 * 1000 : 
                                     accessDuration === '7d' ? 7 * 24 * 60 * 60 * 1000 :
                                     accessDuration === '30d' ? 30 * 24 * 60 * 60 * 1000 :
                                     365 * 24 * 60 * 60 * 1000)).toISOString(),
    createdAt: new Date().toISOString(),
    status: 'active'
  }

  // Update document share status
  document.shared = true
  mockDatabase.healthRecords.set(documentId, document)

  res.json({
    success: true,
    message: 'Document shared successfully',
    data: {
      shareRecord,
      shareLink: shareRecord.shareLink,
      expiresAt: shareRecord.expiresAt
    }
  })
}))

// Revoke document access
router.post('/:documentId/revoke', asyncHandler(async (req, res) => {
  const { documentId } = req.params
  const { shareId } = req.body

  const document = mockDatabase.healthRecords.get(documentId)
  if (!document) {
    return res.status(404).json({
      success: false,
      error: 'Document not found'
    })
  }

  // Update document to private if no other active shares
  document.shared = false
  mockDatabase.healthRecords.set(documentId, document)

  res.json({
    success: true,
    message: 'Document access revoked successfully'
  })
}))

// Update document privacy settings
router.put('/:documentId/privacy', asyncHandler(async (req, res) => {
  const { documentId } = req.params
  const { isPrivate, encrypted } = req.body

  const document = mockDatabase.healthRecords.get(documentId)
  if (!document) {
    return res.status(404).json({
      success: false,
      error: 'Document not found'
    })
  }

  document.shared = !isPrivate
  document.encrypted = encrypted !== undefined ? encrypted : isPrivate
  mockDatabase.healthRecords.set(documentId, document)

  res.json({
    success: true,
    message: 'Privacy settings updated successfully',
    data: document
  })
}))

// Delete health document
router.delete('/:documentId', asyncHandler(async (req, res) => {
  const { documentId } = req.params

  const document = mockDatabase.healthRecords.get(documentId)
  if (!document) {
    return res.status(404).json({
      success: false,
      error: 'Document not found'
    })
  }

  mockDatabase.healthRecords.delete(documentId)

  res.json({
    success: true,
    message: 'Document deleted successfully'
  })
}))

// Get document details
router.get('/:documentId', asyncHandler(async (req, res) => {
  const { documentId } = req.params

  const document = mockDatabase.healthRecords.get(documentId)
  if (!document) {
    return res.status(404).json({
      success: false,
      error: 'Document not found'
    })
  }

  res.json({
    success: true,
    data: document
  })
}))

// Verify document authenticity
router.post('/:documentId/verify', asyncHandler(async (req, res) => {
  const { documentId } = req.params

  const document = mockDatabase.healthRecords.get(documentId)
  if (!document) {
    return res.status(404).json({
      success: false,
      error: 'Document not found'
    })
  }

  // Simulate blockchain verification
  const verificationResult = {
    isValid: true,
    blockchainHash: document.documentHash || `0x${Math.random().toString(16).substring(2, 66)}`,
    timestamp: document.uploadedAt || new Date().toISOString(),
    issuer: document.provider,
    documentIntegrity: 'verified',
    blockNumber: Math.floor(Math.random() * 1000000) + 18000000,
    gasUsed: Math.floor(Math.random() * 50000) + 21000
  }

  res.json({
    success: true,
    message: 'Document verification completed',
    data: {
      document,
      verification: verificationResult
    }
  })
}))

// Get shared documents (documents shared with current user)
router.get('/shared/received', asyncHandler(async (req, res) => {
  const userId = req.query.userId as string || 'default_user'
  
  // Mock shared documents received
  const sharedDocuments = [
    {
      id: 'shared-1',
      originalId: 'health-2',
      title: 'Lab Results - Blood Work',
      type: 'Lab Report',
      sharedBy: 'Dr. Smith',
      sharedByEmail: 'dr.smith@hospital.com',
      date: '2024-01-10',
      permissions: ['view'],
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'active'
    }
  ]

  res.json({
    success: true,
    data: sharedDocuments
  })
}))

// Get sharing history (documents current user has shared)
router.get('/shared/sent', asyncHandler(async (req, res) => {
  const userId = req.query.userId as string || 'default_user'
  
  // Mock sharing history
  const sharingHistory = [
    {
      id: 'share-1',
      documentId: 'health-1',
      documentTitle: 'COVID-19 Vaccination Certificate',
      sharedWith: 'university@edu.com',
      permissions: ['view', 'verify'],
      sharedAt: '2024-01-05T10:00:00Z',
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'active',
      accessCount: 3
    }
  ]

  res.json({
    success: true,
    data: sharingHistory
  })
}))

// Bulk operations
router.post('/bulk/share', asyncHandler(async (req, res) => {
  const { documentIds, shareWith, accessDuration = '24h', permissions = ['view'] } = req.body

  if (!documentIds || !Array.isArray(documentIds) || documentIds.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Document IDs array is required'
    })
  }

  if (!shareWith) {
    return res.status(400).json({
      success: false,
      error: 'Share recipient is required'
    })
  }

  const results = []
  const errors = []

  for (const documentId of documentIds) {
    const document = mockDatabase.healthRecords.get(documentId)
    if (!document) {
      errors.push({ documentId, error: 'Document not found' })
      continue
    }

    const shareRecord = {
      id: uuidv4(),
      documentId,
      sharedWith: shareWith,
      permissions,
      accessDuration,
      shareLink: `https://blockitin.ai/shared/${uuidv4()}`,
      expiresAt: new Date(Date.now() + (accessDuration === '24h' ? 24 * 60 * 60 * 1000 : 
                                       accessDuration === '7d' ? 7 * 24 * 60 * 60 * 1000 :
                                       accessDuration === '30d' ? 30 * 24 * 60 * 60 * 1000 :
                                       365 * 24 * 60 * 60 * 1000)).toISOString(),
      createdAt: new Date().toISOString()
    }

    document.shared = true
    mockDatabase.healthRecords.set(documentId, document)
    results.push(shareRecord)
  }

  res.json({
    success: true,
    message: `Successfully shared ${results.length} documents`,
    data: {
      shared: results,
      errors,
      totalShared: results.length,
      totalErrors: errors.length
    }
  })
}))

// Export health data
router.get('/export/data', asyncHandler(async (req, res) => {
  const userId = req.query.userId as string || 'default_user'
  const format = req.query.format as string || 'json'

  const healthDocuments = Array.from(mockDatabase.healthRecords.values())
    .filter(record => record.userId === userId)

  const exportData = {
    exportedAt: new Date().toISOString(),
    userId,
    totalDocuments: healthDocuments.length,
    documents: healthDocuments.map(doc => ({
      ...doc,
      // Remove sensitive data for export
      ipfsHash: doc.encrypted ? '[ENCRYPTED]' : doc.ipfsHash,
      documentHash: doc.encrypted ? '[ENCRYPTED]' : doc.documentHash
    }))
  }

  if (format === 'csv') {
    // Convert to CSV format
    const csvHeader = 'ID,Title,Type,Provider,Date,Status,Shared,Encrypted\n'
    const csvData = healthDocuments.map(doc => 
      `${doc.id},${doc.title},${doc.type},${doc.provider},${doc.date},${doc.status},${doc.shared},${doc.encrypted}`
    ).join('\n')
    
    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', 'attachment; filename=health-passport-export.csv')
    res.send(csvHeader + csvData)
  } else {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Content-Disposition', 'attachment; filename=health-passport-export.json')
    res.json(exportData)
  }
}))

// Health passport analytics
router.get('/analytics/overview', asyncHandler(async (req, res) => {
  const userId = req.query.userId as string || 'default_user'
  
  const healthDocuments = Array.from(mockDatabase.healthRecords.values())
    .filter(record => record.userId === userId)

  const analytics = {
    totalDocuments: healthDocuments.length,
    documentsByType: healthDocuments.reduce((acc, doc) => {
      acc[doc.type] = (acc[doc.type] || 0) + 1
      return acc
    }, {} as Record<string, number>),
    documentsByStatus: healthDocuments.reduce((acc, doc) => {
      acc[doc.status] = (acc[doc.status] || 0) + 1
      return acc
    }, {} as Record<string, number>),
    documentsByProvider: healthDocuments.reduce((acc, doc) => {
      acc[doc.provider] = (acc[doc.provider] || 0) + 1
      return acc
    }, {} as Record<string, number>),
    privacyStats: {
      private: healthDocuments.filter(doc => !doc.shared).length,
      shared: healthDocuments.filter(doc => doc.shared).length,
      encrypted: healthDocuments.filter(doc => doc.encrypted).length
    },
    recentActivity: healthDocuments
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5)
      .map(doc => ({
        id: doc.id,
        title: doc.title,
        type: doc.type,
        date: doc.date,
        action: 'uploaded'
      }))
  }

  res.json({
    success: true,
    data: analytics
  })
}))

export default router

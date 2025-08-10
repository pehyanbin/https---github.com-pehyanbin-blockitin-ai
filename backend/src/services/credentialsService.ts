import { mockDatabase, Credential } from './mockDatabase'
import { ipfsService } from './ipfsService'
import { blockchainService } from './blockchainService'
import { createError } from '../middleware/errorHandler'
import { v4 as uuidv4 } from 'uuid'

export interface CredentialFilters {
  filter?: string
  sortBy?: string
  sortOrder?: string
  page?: number
  limit?: number
}

export interface CredentialStats {
  total: number
  verified: number
  pending: number
  minting: number
  failed: number
  totalViews: number
  thisMonth: number
  byType: Record<string, number>
  recentActivity: Array<{
    id: string
    action: string
    date: string
    title: string
  }>
}

export interface ShareLink {
  id: string
  credentialId: string
  shareWith?: string
  permissions: string[]
  expiresAt: Date
  createdAt: Date
  accessCount: number
}

export interface VerificationResult {
  isValid: boolean
  onChain: boolean
  ipfsAccessible: boolean
  documentIntegrity: boolean
  issuerVerified: boolean
  details: {
    contractAddress?: string
    tokenId?: string
    transactionHash?: string
    blockNumber?: number
    ipfsHash?: string
    lastVerified: string
  }
  warnings: string[]
  errors: string[]
}

class CredentialsService {
  private shareLinks = new Map<string, ShareLink>()

  async getUserCredentials(userId: string, filters: CredentialFilters = {}) {
    const {
      filter = 'all',
      sortBy = 'date',
      sortOrder = 'desc',
      page = 1,
      limit = 10
    } = filters

    // Get all credentials for user
    let credentials = Array.from(mockDatabase.credentials.values())
      .filter(cred => cred.userId === userId)

    // Apply filters
    if (filter !== 'all') {
      if (filter === 'verified') {
        credentials = credentials.filter(cred => cred.status === 'verified')
      } else if (filter === 'pending') {
        credentials = credentials.filter(cred => cred.status === 'pending')
      } else if (filter === 'minting') {
        credentials = credentials.filter(cred => cred.status === 'minting')
      } else {
        credentials = credentials.filter(cred => cred.type === filter)
      }
    }

    // Apply sorting
    credentials.sort((a, b) => {
      let aValue: any = a[sortBy as keyof Credential]
      let bValue: any = b[sortBy as keyof Credential]

      if (sortBy === 'date') {
        aValue = new Date(aValue).getTime()
        bValue = new Date(bValue).getTime()
      }

      if (sortOrder === 'desc') {
        return bValue > aValue ? 1 : -1
      } else {
        return aValue > bValue ? 1 : -1
      }
    })

    // Apply pagination
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedCredentials = credentials.slice(startIndex, endIndex)

    return {
      data: paginatedCredentials,
      pagination: {
        page,
        limit,
        total: credentials.length,
        totalPages: Math.ceil(credentials.length / limit),
        hasNext: endIndex < credentials.length,
        hasPrev: page > 1
      }
    }
  }

  async getCredentialById(id: string, userId: string): Promise<Credential | null> {
    const credential = mockDatabase.credentials.get(id)
    
    if (!credential || credential.userId !== userId) {
      return null
    }

    return credential
  }

  async createCredential(credentialData: Omit<Credential, 'createdAt' | 'updatedAt'>): Promise<Credential> {
    const credential: Credential = {
      ...credentialData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    mockDatabase.credentials.set(credential.id, credential)
    return credential
  }

  async updateCredential(id: string, updates: Partial<Credential>): Promise<Credential> {
    const credential = mockDatabase.credentials.get(id)
    
    if (!credential) {
      throw createError('Credential not found', 404)
    }

    const updatedCredential = {
      ...credential,
      ...updates,
      updatedAt: new Date().toISOString()
    }

    mockDatabase.credentials.set(id, updatedCredential)
    return updatedCredential
  }

  async deleteCredential(id: string): Promise<void> {
    const deleted = mockDatabase.credentials.delete(id)
    
    if (!deleted) {
      throw createError('Credential not found', 404)
    }
  }

  async incrementViews(id: string): Promise<void> {
    const credential = mockDatabase.credentials.get(id)
    
    if (credential) {
      credential.views = (credential.views || 0) + 1
      credential.updatedAt = new Date().toISOString()
      mockDatabase.credentials.set(id, credential)
    }
  }

  async getUserCredentialStats(userId: string): Promise<CredentialStats> {
    const credentials = Array.from(mockDatabase.credentials.values())
      .filter(cred => cred.userId === userId)

    const stats: CredentialStats = {
      total: credentials.length,
      verified: credentials.filter(c => c.status === 'verified').length,
      pending: credentials.filter(c => c.status === 'pending').length,
      minting: credentials.filter(c => c.status === 'minting').length,
      failed: credentials.filter(c => c.status === 'failed').length,
      totalViews: credentials.reduce((sum, c) => sum + (c.views || 0), 0),
      thisMonth: credentials.filter(c => {
        const credDate = new Date(c.date)
        const now = new Date()
        return credDate.getMonth() === now.getMonth() && 
               credDate.getFullYear() === now.getFullYear()
      }).length,
      byType: {},
      recentActivity: []
    }

    // Calculate by type
    credentials.forEach(cred => {
      stats.byType[cred.type] = (stats.byType[cred.type] || 0) + 1
    })

    // Recent activity (last 10 activities)
    stats.recentActivity = credentials
      .sort((a, b) => new Date(b.updatedAt || b.date).getTime() - new Date(a.updatedAt || a.date).getTime())
      .slice(0, 10)
      .map(cred => ({
        id: cred.id,
        action: cred.status === 'verified' ? 'Verified' : 
                cred.status === 'minting' ? 'Minting' : 'Updated',
        date: cred.updatedAt || cred.date,
        title: cred.title
      }))

    return stats
  }

  async getDetailedStats(userId: string) {
    const basicStats = await this.getUserCredentialStats(userId)
    const credentials = Array.from(mockDatabase.credentials.values())
      .filter(cred => cred.userId === userId)

    return {
      ...basicStats,
      averageViews: credentials.length > 0 ? Math.round(basicStats.totalViews / credentials.length) : 0,
      mostViewed: credentials.sort((a, b) => (b.views || 0) - (a.views || 0))[0] || null,
      recentlyAdded: credentials
        .sort((a, b) => new Date(b.createdAt || b.date).getTime() - new Date(a.createdAt || a.date).getTime())
        .slice(0, 5),
      verificationRate: credentials.length > 0 ? 
        Math.round((basicStats.verified / credentials.length) * 100) : 0,
      monthlyTrend: this.calculateMonthlyTrend(credentials)
    }
  }

  private calculateMonthlyTrend(credentials: Credential[]) {
    const months = []
    const now = new Date()
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthCredentials = credentials.filter(cred => {
        const credDate = new Date(cred.date)
        return credDate.getMonth() === date.getMonth() && 
               credDate.getFullYear() === date.getFullYear()
      })
      
      months.push({
        month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        count: monthCredentials.length,
        verified: monthCredentials.filter(c => c.status === 'verified').length
      })
    }
    
    return months
  }

  async createShareLink(credentialId: string, options: {
    shareWith?: string
    permissions: string[]
    expiresAt: Date
  }): Promise<ShareLink> {
    const shareLink: ShareLink = {
      id: uuidv4(),
      credentialId,
      shareWith: options.shareWith,
      permissions: options.permissions,
      expiresAt: options.expiresAt,
      createdAt: new Date(),
      accessCount: 0
    }

    this.shareLinks.set(shareLink.id, shareLink)
    return shareLink
  }

  async verifyCredential(id: string): Promise<VerificationResult> {
    const credential = mockDatabase.credentials.get(id)
    
    if (!credential) {
      throw createError('Credential not found', 404)
    }

    const result: VerificationResult = {
      isValid: true,
      onChain: false,
      ipfsAccessible: false,
      documentIntegrity: false,
      issuerVerified: false,
      details: {
        lastVerified: new Date().toISOString()
      },
      warnings: [],
      errors: []
    }

    try {
      // Check blockchain verification
      if (credential.nftAddress && credential.tokenId) {
        const onChainData = await blockchainService.verifyNFT(
          credential.nftAddress,
          credential.tokenId
        )
        result.onChain = onChainData.exists
        result.details.contractAddress = credential.nftAddress
        result.details.tokenId = credential.tokenId
        result.details.transactionHash = credential.transactionHash
        result.details.blockNumber = credential.blockNumber
      } else {
        result.warnings.push('Credential not yet minted on blockchain')
      }

      // Check IPFS accessibility
      if (credential.documentHash) {
        try {
          await ipfsService.verifyFile(credential.documentHash)
          result.ipfsAccessible = true
          result.documentIntegrity = true
          result.details.ipfsHash = credential.documentHash
        } catch (error) {
          result.errors.push('Document not accessible on IPFS')
        }
      }

      // Issuer verification (mock implementation)
      result.issuerVerified = ['MIT', 'Stanford University', 'Harvard University'].includes(credential.institution)
      
      if (!result.issuerVerified) {
        result.warnings.push('Issuer verification pending')
      }

      // Overall validity
      result.isValid = result.onChain && result.ipfsAccessible && result.documentIntegrity

    } catch (error) {
      result.errors.push(`Verification failed: ${error.message}`)
      result.isValid = false
    }

    return result
  }

  async batchImportCredentials(
    userId: string,
    credentialsData: any[],
    files: Express.Multer.File[]
  ) {
    const results = {
      successful: 0,
      failed: 0,
      errors: [] as string[]
    }

    for (let i = 0; i < credentialsData.length; i++) {
      try {
        const credData = credentialsData[i]
        const file = files[i]

        if (!file) {
          results.errors.push(`No file provided for credential ${i + 1}`)
          results.failed++
          continue
        }

        // Upload to IPFS
        const ipfsHash = await ipfsService.uploadFile(file.buffer, {
          filename: file.originalname,
          contentType: file.mimetype
        })

        // Create credential
        await this.createCredential({
          id: uuidv4(),
          userId,
          title: credData.title,
          institution: credData.institution,
          date: credData.date,
          type: credData.type,
          description: credData.description || '',
          status: 'pending',
          documentHash: ipfsHash,
          views: 0
        })

        results.successful++
      } catch (error) {
        results.errors.push(`Failed to import credential ${i + 1}: ${error.message}`)
        results.failed++
      }
    }

    return results
  }

  async exportPortfolio(userId: string, format: string = 'pdf') {
    const credentials = Array.from(mockDatabase.credentials.values())
      .filter(cred => cred.userId === userId)

    if (format === 'json') {
      return JSON.stringify({
        exportDate: new Date().toISOString(),
        userId,
        credentials: credentials.map(cred => ({
          ...cred,
          documentHash: undefined // Don't include sensitive hashes
        }))
      }, null, 2)
    }

    // For PDF format, return a mock PDF buffer
    return Buffer.from(`PDF Portfolio for User: ${userId}\n\nCredentials: ${credentials.length}\n\nGenerated: ${new Date().toISOString()}`)
  }
}

export const credentialsService = new CredentialsService()

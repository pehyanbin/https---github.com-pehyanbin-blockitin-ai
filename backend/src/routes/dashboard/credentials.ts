import express from 'express'
import multer from 'multer'
import { v4 as uuidv4 } from 'uuid'
import { credentialsService } from '../../services/credentialsService'
import { blockchainService } from '../../services/blockchainService'
import { ipfsService } from '../../services/ipfsService'
import { validateCredentialData } from '../../middleware/validation'
import { asyncHandler } from '../../middleware/asyncHandler'
import { createError } from '../../middleware/errorHandler'

const router = express.Router()

// Configure multer for file uploads
const storage = multer.memoryStorage()
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('Invalid file type. Only PDF and images are allowed.'))
    }
  }
})

// GET /api/dashboard/credentials - Get all credentials for user
router.get('/', asyncHandler(async (req, res) => {
  const userId = req.query.userId as string || 'default_user'
  const filter = req.query.filter as string
  const sortBy = req.query.sortBy as string || 'date'
  const sortOrder = req.query.sortOrder as string || 'desc'
  const page = parseInt(req.query.page as string) || 1
  const limit = parseInt(req.query.limit as string) || 10

  const credentials = await credentialsService.getUserCredentials(userId, {
    filter,
    sortBy,
    sortOrder,
    page,
    limit
  })

  const stats = await credentialsService.getUserCredentialStats(userId)

  res.json({
    success: true,
    data: {
      credentials: credentials.data,
      pagination: credentials.pagination,
      stats
    }
  })
}))

// GET /api/dashboard/credentials/:id - Get specific credential
router.get('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params
  const userId = req.query.userId as string || 'default_user'

  const credential = await credentialsService.getCredentialById(id, userId)
  
  if (!credential) {
    throw createError('Credential not found', 404)
  }

  // Increment view count
  await credentialsService.incrementViews(id)

  res.json({
    success: true,
    data: credential
  })
}))

// POST /api/dashboard/credentials/mint - Mint new NFT credential
router.post('/mint', upload.single('document'), validateCredentialData, asyncHandler(async (req, res) => {
  const {
    userId = 'default_user',
    type,
    title,
    institution,
    date,
    description = ''
  } = req.body

  if (!req.file) {
    throw createError('Document file is required', 400)
  }

  // Generate unique credential ID
  const credentialId = uuidv4()

  try {
    // Step 1: Upload document to IPFS
    const ipfsHash = await ipfsService.uploadFile(req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype
    })

    // Step 2: Create credential metadata
    const metadata = {
      id: credentialId,
      title,
      institution,
      type,
      date,
      description,
      documentHash: ipfsHash,
      issuedTo: userId,
      issuedAt: new Date().toISOString(),
      version: '1.0'
    }

    // Step 3: Upload metadata to IPFS
    const metadataHash = await ipfsService.uploadJSON(metadata)

    // Step 4: Create credential record in database
    const credential = await credentialsService.createCredential({
      id: credentialId,
      userId,
      title,
      institution,
      date,
      type: type as any,
      description,
      status: 'minting',
      documentHash: ipfsHash,
      metadataHash,
      views: 0
    })

    // Step 5: Mint NFT on blockchain (async)
    blockchainService.mintCredentialNFT(credentialId, metadataHash, userId)
      .then(async (result) => {
        // Update credential with blockchain data
        await credentialsService.updateCredential(credentialId, {
          status: 'verified',
          nftAddress: result.contractAddress,
          tokenId: result.tokenId,
          transactionHash: result.transactionHash,
          blockNumber: result.blockNumber
        })
      })
      .catch(async (error) => {
        console.error('Blockchain minting failed:', error)
        // Update status to failed
        await credentialsService.updateCredential(credentialId, {
          status: 'failed',
          errorMessage: error.message
        })
      })

    res.json({
      success: true,
      message: 'Credential minting initiated successfully',
      data: {
        credentialId,
        transactionHash: 'pending',
        estimatedTime: '5-10 minutes',
        ipfsHash,
        metadataHash,
        status: 'minting'
      }
    })

  } catch (error) {
    console.error('Minting error:', error)
    throw createError(`Failed to mint credential: ${error.message}`, 500)
  }
}))

// PUT /api/dashboard/credentials/:id - Update credential
router.put('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params
  const userId = req.query.userId as string || 'default_user'
  const updates = req.body

  // Verify ownership
  const credential = await credentialsService.getCredentialById(id, userId)
  if (!credential) {
    throw createError('Credential not found or access denied', 404)
  }

  const updatedCredential = await credentialsService.updateCredential(id, updates)

  res.json({
    success: true,
    message: 'Credential updated successfully',
    data: updatedCredential
  })
}))

// DELETE /api/dashboard/credentials/:id - Delete credential
router.delete('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params
  const userId = req.query.userId as string || 'default_user'

  // Verify ownership
  const credential = await credentialsService.getCredentialById(id, userId)
  if (!credential) {
    throw createError('Credential not found or access denied', 404)
  }

  // Cannot delete verified NFT credentials
  if (credential.status === 'verified' && credential.nftAddress) {
    throw createError('Cannot delete verified NFT credentials', 400)
  }

  await credentialsService.deleteCredential(id)

  res.json({
    success: true,
    message: 'Credential deleted successfully'
  })
}))

// POST /api/dashboard/credentials/:id/share - Share credential
router.post('/:id/share', asyncHandler(async (req, res) => {
  const { id } = req.params
  const userId = req.query.userId as string || 'default_user'
  const { shareWith, permissions = ['view'] } = req.body

  const credential = await credentialsService.getCredentialById(id, userId)
  if (!credential) {
    throw createError('Credential not found', 404)
  }

  const shareLink = await credentialsService.createShareLink(id, {
    shareWith,
    permissions,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
  })

  res.json({
    success: true,
    message: 'Share link created successfully',
    data: {
      shareLink,
      expiresAt: shareLink.expiresAt
    }
  })
}))

// GET /api/dashboard/credentials/:id/verify - Verify credential authenticity
router.get('/:id/verify', asyncHandler(async (req, res) => {
  const { id } = req.params

  const verification = await credentialsService.verifyCredential(id)

  res.json({
    success: true,
    data: verification
  })
}))

// GET /api/dashboard/credentials/:id/download - Download credential document
router.get('/:id/download', asyncHandler(async (req, res) => {
  const { id } = req.params
  const userId = req.query.userId as string || 'default_user'

  const credential = await credentialsService.getCredentialById(id, userId)
  if (!credential) {
    throw createError('Credential not found', 404)
  }

  if (!credential.documentHash) {
    throw createError('Document not available', 404)
  }

  const fileData = await ipfsService.getFile(credential.documentHash)

  res.setHeader('Content-Disposition', `attachment; filename="${credential.title}.pdf"`)
  res.setHeader('Content-Type', 'application/pdf')
  res.send(fileData)
}))

// GET /api/dashboard/credentials/stats/overview - Get credential statistics
router.get('/stats/overview', asyncHandler(async (req, res) => {
  const userId = req.query.userId as string || 'default_user'

  const stats = await credentialsService.getDetailedStats(userId)

  res.json({
    success: true,
    data: stats
  })
}))

// POST /api/dashboard/credentials/batch/import - Batch import credentials
router.post('/batch/import', upload.array('documents', 10), asyncHandler(async (req, res) => {
  const userId = req.query.userId as string || 'default_user'
  const { credentials } = req.body

  if (!req.files || req.files.length === 0) {
    throw createError('No files uploaded', 400)
  }

  const results = await credentialsService.batchImportCredentials(
    userId,
    JSON.parse(credentials),
    req.files as Express.Multer.File[]
  )

  res.json({
    success: true,
    message: `Successfully imported ${results.successful} credentials`,
    data: {
      successful: results.successful,
      failed: results.failed,
      errors: results.errors
    }
  })
}))

// GET /api/dashboard/credentials/export/portfolio - Export credential portfolio
router.get('/export/portfolio', asyncHandler(async (req, res) => {
  const userId = req.query.userId as string || 'default_user'
  const format = req.query.format as string || 'pdf'

  const portfolio = await credentialsService.exportPortfolio(userId, format)

  res.setHeader('Content-Disposition', `attachment; filename="credential-portfolio.${format}"`)
  res.setHeader('Content-Type', format === 'pdf' ? 'application/pdf' : 'application/json')
  res.send(portfolio)
}))

export default router

import { createError } from '../middleware/errorHandler'
import { v4 as uuidv4 } from 'uuid'

export interface IPFSUploadOptions {
  filename: string
  contentType: string
  pin?: boolean
}

export interface IPFSUploadResult {
  hash: string
  size: number
  url: string
}

class IPFSService {
  private readonly ipfsGateway = process.env.IPFS_GATEWAY || 'https://ipfs.io/ipfs/'
  private readonly ipfsApiUrl = process.env.IPFS_API_URL || 'https://api.pinata.cloud'
  private readonly pinataApiKey = process.env.PINATA_API_KEY
  private readonly pinataSecretKey = process.env.PINATA_SECRET_KEY

  // Mock IPFS storage for development
  private mockStorage = new Map<string, {
    data: Buffer
    metadata: IPFSUploadOptions
    uploadedAt: Date
  }>()

  async uploadFile(
    fileBuffer: Buffer,
    options: IPFSUploadOptions
  ): Promise<string> {
    try {
      // Generate mock IPFS hash
      const hash = this.generateIPFSHash()

      // Store in mock storage
      this.mockStorage.set(hash, {
        data: fileBuffer,
        metadata: options,
        uploadedAt: new Date()
      })

      console.log(`File uploaded to IPFS: ${hash}`)
      return hash

    } catch (error) {
      console.error('IPFS upload failed:', error)
      throw createError(`IPFS upload failed: ${error.message}`, 500)
    }
  }

  async uploadJSON(jsonData: any): Promise<string> {
    try {
      const jsonBuffer = Buffer.from(JSON.stringify(jsonData, null, 2))
      const hash = this.generateIPFSHash()

      this.mockStorage.set(hash, {
        data: jsonBuffer,
        metadata: {
          filename: 'metadata.json',
          contentType: 'application/json'
        },
        uploadedAt: new Date()
      })

      console.log(`JSON uploaded to IPFS: ${hash}`)
      return hash

    } catch (error) {
      throw createError(`IPFS JSON upload failed: ${error.message}`, 500)
    }
  }

  async getFile(hash: string): Promise<Buffer> {
    try {
      const stored = this.mockStorage.get(hash)
      
      if (!stored) {
        throw new Error('File not found in IPFS')
      }

      return stored.data

    } catch (error) {
      throw createError(`IPFS file retrieval failed: ${error.message}`, 404)
    }
  }

  async getJSON(hash: string): Promise<any> {
    try {
      const fileBuffer = await this.getFile(hash)
      return JSON.parse(fileBuffer.toString())

    } catch (error) {
      throw createError(`IPFS JSON retrieval failed: ${error.message}`, 404)
    }
  }

  async verifyFile(hash: string): Promise<boolean> {
    try {
      // Simulate verification delay
      await new Promise(resolve => setTimeout(resolve, 500))

      const exists = this.mockStorage.has(hash)
      
      if (!exists) {
        throw new Error('File not found on IPFS')
      }

      return true

    } catch (error) {
      throw createError(`IPFS verification failed: ${error.message}`, 404)
    }
  }

  async pinFile(hash: string): Promise<void> {
    try {
      const stored = this.mockStorage.get(hash)
      
      if (!stored) {
        throw new Error('File not found')
      }

      console.log(`File pinned on IPFS: ${hash}`)

    } catch (error) {
      throw createError(`IPFS pinning failed: ${error.message}`, 500)
    }
  }

  async unpinFile(hash: string): Promise<void> {
    try {
      console.log(`File unpinned from IPFS: ${hash}`)

    } catch (error) {
      throw createError(`IPFS unpinning failed: ${error.message}`, 500)
    }
  }

  async getFileInfo(hash: string) {
    try {
      const stored = this.mockStorage.get(hash)
      
      if (!stored) {
        throw new Error('File not found')
      }

      return {
        hash,
        size: stored.data.length,
        contentType: stored.metadata.contentType,
        filename: stored.metadata.filename,
        uploadedAt: stored.uploadedAt,
        url: `${this.ipfsGateway}${hash}`,
        pinned: true
      }

    } catch (error) {
      throw createError(`IPFS file info failed: ${error.message}`, 404)
    }
  }

  async batchUpload(files: Array<{
    buffer: Buffer
    options: IPFSUploadOptions
  }>) {
    const results = []

    for (const file of files) {
      try {
        const hash = await this.uploadFile(file.buffer, file.options)
        results.push({
          hash,
          filename: file.options.filename,
          status: 'success'
        })
      } catch (error) {
        results.push({
          filename: file.options.filename,
          error: error.message,
          status: 'failed'
        })
      }
    }

    return results
  }

  getGatewayUrl(hash: string): string {
    return `${this.ipfsGateway}${hash}`
  }

  private generateIPFSHash(): string {
    // Generate a mock IPFS hash (QmHash format)
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    let hash = 'Qm'
    for (let i = 0; i < 44; i++) {
      hash += chars[Math.floor(Math.random() * chars.length)]
    }
    return hash
  }

  async getStorageStats() {
    const files = Array.from(this.mockStorage.values())
    const totalSize = files.reduce((sum, file) => sum + file.data.length, 0)

    return {
      totalFiles: files.length,
      totalSize,
      totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2),
      oldestFile: files.length > 0 ? Math.min(...files.map(f => f.uploadedAt.getTime())) : null,
      newestFile: files.length > 0 ? Math.max(...files.map(f => f.uploadedAt.getTime())) : null
    }
  }
}

export const ipfsService = new IPFSService()

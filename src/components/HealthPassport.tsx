import React, { useState, useRef, useEffect } from 'react'
import { Heart, Upload, Share2, Shield, FileText, Lock, Eye, EyeOff, Download, Trash2, CheckCircle, AlertCircle, Clock, BarChart3 } from 'lucide-react'

interface HealthDocument {
  id: string
  title: string
  type: string
  date: string
  provider: string
  status: 'verified' | 'pending' | 'uploaded'
  shared: boolean
  encrypted?: boolean
  ipfsHash?: string
  fileSize?: number
  mimeType?: string
}

const HealthPassport: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [uploadFileName, setUploadFileName] = useState<string | null>(null)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false)
  const [selectedDocument, setSelectedDocument] = useState<HealthDocument | null>(null)
  const [healthDocuments, setHealthDocuments] = useState<HealthDocument[]>([])
  const [stats, setStats] = useState({
    totalDocuments: 0,
    verifiedDocuments: 0,
    pendingDocuments: 0,
    sharedDocuments: 0,
    encryptedDocuments: 0
  })
  const [loading, setLoading] = useState(false)
  const [uploadData, setUploadData] = useState({
    type: '',
    title: '',
    provider: '',
    isPrivate: true
  })
  const [shareData, setShareData] = useState({
    shareWith: '',
    accessDuration: '24h',
    permissions: ['view']
  })

  // Fetch health documents
  const fetchHealthDocuments = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/dashboard/health-passport?userId=default_user', {
        headers: {
          'X-API-Key': 'blockitin-api-key-2024'
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setHealthDocuments(data.data.documents)
        setStats(data.data.stats)
      }
    } catch (error) {
      console.error('Error fetching health documents:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHealthDocuments()
  }, [])

  // Handle document upload
  const handleUpload = async () => {
    if (!uploadData.type || !uploadData.title || !uploadData.provider) {
      alert('Please fill in all required fields')
      return
    }

    try {
      setLoading(true)
      const response = await fetch('/api/dashboard/health-passport/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': 'blockitin-api-key-2024'
        },
        body: JSON.stringify({
          userId: 'default_user',
          ...uploadData,
          documentData: uploadFileName ? 'mock_file_data' : null
        })
      })

      if (response.ok) {
        const result = await response.json()
        setHealthDocuments(prev => [result.data, ...prev])
        setStats(prev => ({
          ...prev,
          totalDocuments: prev.totalDocuments + 1,
          pendingDocuments: prev.pendingDocuments + 1
        }))
        setShowUploadModal(false)
        setUploadData({ type: '', title: '', provider: '', isPrivate: true })
        setUploadFileName(null)
        
        // Simulate verification after 3 seconds
        setTimeout(() => {
          setHealthDocuments(prev => 
            prev.map(doc => 
              doc.id === result.data.id 
                ? { ...doc, status: 'verified' as const }
                : doc
            )
          )
          setStats(prev => ({
            ...prev,
            verifiedDocuments: prev.verifiedDocuments + 1,
            pendingDocuments: prev.pendingDocuments - 1
          }))
        }, 3000)
      }
    } catch (error) {
      console.error('Error uploading document:', error)
    } finally {
      setLoading(false)
    }
  }

  // Handle document sharing
  const handleShare = async () => {
    if (!selectedDocument || !shareData.shareWith) {
      alert('Please enter a recipient')
      return
    }

    try {
      setLoading(true)
      const response = await fetch(`/api/dashboard/health-passport/${selectedDocument.id}/share`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': 'blockitin-api-key-2024'
        },
        body: JSON.stringify(shareData)
      })

      if (response.ok) {
        const result = await response.json()
        setHealthDocuments(prev => 
          prev.map(doc => 
            doc.id === selectedDocument.id 
              ? { ...doc, shared: true }
              : doc
          )
        )
        setStats(prev => ({
          ...prev,
          sharedDocuments: prev.sharedDocuments + 1
        }))
        setShowShareModal(false)
        setShareData({ shareWith: '', accessDuration: '24h', permissions: ['view'] })
        alert(`Document shared successfully! Share link: ${result.data.shareLink}`)
      }
    } catch (error) {
      console.error('Error sharing document:', error)
    } finally {
      setLoading(false)
    }
  }

  // Handle document deletion
  const handleDelete = async (documentId: string) => {
    if (!confirm('Are you sure you want to delete this document? This action cannot be undone.')) {
      return
    }

    try {
      setLoading(true)
      const response = await fetch(`/api/dashboard/health-passport/${documentId}`, {
        method: 'DELETE',
        headers: {
          'X-API-Key': 'blockitin-api-key-2024'
        }
      })

      if (response.ok) {
        setHealthDocuments(prev => prev.filter(doc => doc.id !== documentId))
        setStats(prev => ({
          ...prev,
          totalDocuments: prev.totalDocuments - 1
        }))
      }
    } catch (error) {
      console.error('Error deleting document:', error)
    } finally {
      setLoading(false)
    }
  }

  // Handle document verification
  const handleVerify = async (documentId: string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/dashboard/health-passport/${documentId}/verify`, {
        method: 'POST',
        headers: {
          'X-API-Key': 'blockitin-api-key-2024'
        }
      })

      if (response.ok) {
        const result = await response.json()
        alert(`Document verification completed!\nBlockchain Hash: ${result.data.verification.blockchainHash}\nBlock Number: ${result.data.verification.blockNumber}`)
      }
    } catch (error) {
      console.error('Error verifying document:', error)
    } finally {
      setLoading(false)
    }
  }

  // Handle privacy toggle
  const handlePrivacyToggle = async (documentId: string, isPrivate: boolean) => {
    try {
      const response = await fetch(`/api/dashboard/health-passport/${documentId}/privacy`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': 'blockitin-api-key-2024'
        },
        body: JSON.stringify({ isPrivate, encrypted: isPrivate })
      })

      if (response.ok) {
        setHealthDocuments(prev => 
          prev.map(doc => 
            doc.id === documentId 
              ? { ...doc, shared: !isPrivate, encrypted: isPrivate }
              : doc
          )
        )
      }
    } catch (error) {
      console.error('Error updating privacy settings:', error)
    }
  }

  // Export health data
  const handleExport = async (format: 'json' | 'csv' = 'json') => {
    try {
      const response = await fetch(`/api/dashboard/health-passport/export/data?userId=default_user&format=${format}`, {
        headers: {
          'X-API-Key': 'blockitin-api-key-2024'
        }
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `health-passport-export.${format}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error('Error exporting data:', error)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-600" />
      default:
        return <AlertCircle className="w-5 h-5 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
        return 'bg-green-100 text-green-700'
      case 'pending':
        return 'bg-yellow-100 text-yellow-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Health Passport</h2>
          <p className="text-gray-600 mt-1">Securely manage and share your health documents</p>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={() => setShowAnalyticsModal(true)}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2"
          >
            <BarChart3 className="w-5 h-5" />
            <span>Analytics</span>
          </button>
          <button 
            onClick={() => handleExport('json')}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
          >
            <Download className="w-5 h-5" />
            <span>Export</span>
          </button>
          <button 
            onClick={() => setShowUploadModal(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-2"
            disabled={loading}
          >
            <Upload className="w-5 h-5" />
            <span>{loading ? 'Processing...' : 'Upload Document'}</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-2xl font-bold text-gray-900">{stats.totalDocuments}</span>
          </div>
          <p className="text-gray-600">Total Documents</p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <Shield className="w-6 h-6 text-green-600" />
            </div>
            <span className="text-2xl font-bold text-gray-900">{stats.verifiedDocuments}</span>
          </div>
          <p className="text-gray-600">Verified Documents</p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-yellow-100 p-3 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <span className="text-2xl font-bold text-gray-900">{stats.pendingDocuments}</span>
          </div>
          <p className="text-gray-600">Pending Verification</p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Share2 className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-2xl font-bold text-gray-900">{stats.sharedDocuments}</span>
          </div>
          <p className="text-gray-600">Shared Documents</p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-purple-100 p-3 rounded-lg">
              <Lock className="w-6 h-6 text-purple-600" />
            </div>
            <span className="text-2xl font-bold text-gray-900">{stats.encryptedDocuments}</span>
          </div>
          <p className="text-gray-600">Encrypted Storage</p>
        </div>
      </div>

      {/* Documents List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Your Health Documents</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {loading && healthDocuments.length === 0 ? (
            <div className="p-6 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
              <p className="text-gray-600 mt-2">Loading documents...</p>
            </div>
          ) : healthDocuments.length === 0 ? (
            <div className="p-6 text-center">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No health documents uploaded yet</p>
              <button 
                onClick={() => setShowUploadModal(true)}
                className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Upload Your First Document
              </button>
            </div>
          ) : (
            healthDocuments.map((doc) => (
              <div key={doc.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="bg-red-100 p-3 rounded-lg">
                      <Heart className="w-6 h-6 text-red-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{doc.title}</h4>
                      <p className="text-sm text-gray-600">{doc.type} • {doc.provider} • {doc.date}</p>
                      {doc.fileSize && (
                        <p className="text-xs text-gray-500">
                          {(doc.fileSize / 1024 / 1024).toFixed(2)} MB • {doc.mimeType}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      {doc.shared ? (
                        <Eye className="w-4 h-4 text-gray-400" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-gray-400" />
                      )}
                      <span className="text-sm text-gray-600">
                        {doc.shared ? 'Shared' : 'Private'}
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(doc.status)}
                      <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(doc.status)}`}>
                        {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => handleVerify(doc.id)}
                        className="text-green-600 hover:text-green-700 p-1"
                        title="Verify Document"
                      >
                        <Shield className="w-5 h-5" />
                      </button>
                      
                      <button 
                        onClick={() => handlePrivacyToggle(doc.id, doc.shared)}
                        className="text-blue-600 hover:text-blue-700 p-1"
                        title="Toggle Privacy"
                      >
                        {doc.shared ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                      
                      <button 
                        onClick={() => {
                          setSelectedDocument(doc)
                          setShowShareModal(true)
                        }}
                        className="text-indigo-600 hover:text-indigo-700 p-1"
                        title="Share Document"
                      >
                        <Share2 className="w-5 h-5" />
                      </button>
                      
                      <button 
                        onClick={() => handleDelete(doc.id)}
                        className="text-red-600 hover:text-red-700 p-1"
                        title="Delete Document"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Upload Health Document</h3>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Document Type *</label>
                <select 
                  value={uploadData.type}
                  onChange={(e) => setUploadData(prev => ({ ...prev, type: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="">Select type...</option>
                  <option value="Vaccination">Vaccination</option>
                  <option value="Medical Report">Medical Report</option>
                  <option value="Lab Report">Lab Report</option>
                  <option value="Prescription">Prescription</option>
                  <option value="Insurance">Insurance</option>
                  <option value="Mental Health">Mental Health</option>
                  <option value="Dental">Dental</option>
                  <option value="Emergency">Emergency</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Document Title *</label>
                <input 
                  type="text" 
                  value={uploadData.title}
                  onChange={(e) => setUploadData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter document title"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Healthcare Provider *</label>
                <input 
                  type="text" 
                  value={uploadData.provider}
                  onChange={(e) => setUploadData(prev => ({ ...prev, provider: e.target.value }))}
                  placeholder="Enter provider name"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <input 
                  type="checkbox" 
                  id="isPrivate"
                  checked={uploadData.isPrivate}
                  onChange={(e) => setUploadData(prev => ({ ...prev, isPrivate: e.target.checked }))}
                  className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="isPrivate" className="text-sm text-gray-700">
                  Keep document private (encrypted)
                </label>
              </div>
            </div>
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center mb-6">
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">Drag and drop your document here</p>
              <p className="text-sm text-gray-500 mb-4">or</p>
              <button 
                onClick={() => fileInputRef.current?.click()} 
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                {uploadFileName ? uploadFileName : 'Browse Files'}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    setUploadFileName(e.target.files[0].name)
                  }
                }}
              />
            </div>
            
            <div className="flex justify-end space-x-3">
              <button 
                onClick={() => {
                  setShowUploadModal(false)
                  setUploadData({ type: '', title: '', provider: '', isPrivate: true })
                  setUploadFileName(null)
                }}
                className="px-4 py-2 text-gray-700 hover:text-gray-900"
                disabled={loading}
              >
                Cancel
              </button>
              <button 
                onClick={handleUpload}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                disabled={loading}
              >
                {loading ? 'Uploading...' : 'Upload'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && selectedDocument && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Share Document</h3>
            <p className="text-sm text-gray-600 mb-4">Sharing: {selectedDocument.title}</p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Share with</label>
                <input 
                  type="email" 
                  value={shareData.shareWith}
                  onChange={(e) => setShareData(prev => ({ ...prev, shareWith: e.target.value }))}
                  placeholder="Enter email or wallet address"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Access Duration</label>
                <select 
                  value={shareData.accessDuration}
                  onChange={(e) => setShareData(prev => ({ ...prev, accessDuration: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="24h">24 hours</option>
                  <option value="7d">7 days</option>
                  <option value="30d">30 days</option>
                  <option value="permanent">Permanent</option>
                </select>
              </div>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800">
                  The recipient will receive encrypted access to this document. You can revoke access at any time.
                </p>
              </div>
            </div>
            
            <div className="mt-6 flex justify-end space-x-3">
              <button 
                onClick={() => {
                  setShowShareModal(false)
                  setShareData({ shareWith: '', accessDuration: '24h', permissions: ['view'] })
                }}
                className="px-4 py-2 text-gray-700 hover:text-gray-900"
                disabled={loading}
              >
                Cancel
              </button>
              <button 
                onClick={handleShare}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                disabled={loading}
              >
                {loading ? 'Sharing...' : 'Share Securely'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Modal */}
      {showAnalyticsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Health Passport Analytics</h3>
              <button 
                onClick={() => setShowAnalyticsModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-2">Document Types</h4>
                <div className="space-y-2">
                  {Object.entries(
                    healthDocuments.reduce((acc, doc) => {
                      acc[doc.type] = (acc[doc.type] || 0) + 1
                      return acc
                    }, {} as Record<string, number>)
                  ).map(([type, count]) => (
                    <div key={type} className="flex justify-between">
                      <span className="text-sm text-blue-700">{type}</span>
                      <span className="text-sm font-medium text-blue-900">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-semibold text-green-900 mb-2">Status Distribution</h4>
                <div className="space-y-2">
                  {Object.entries(
                    healthDocuments.reduce((acc, doc) => {
                      acc[doc.status] = (acc[doc.status] || 0) + 1
                      return acc
                    }, {} as Record<string, number>)
                  ).map(([status, count]) => (
                    <div key={status} className="flex justify-between">
                      <span className="text-sm text-green-700 capitalize">{status}</span>
                      <span className="text-sm font-medium text-green-900">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-4">Recent Activity</h4>
              <div className="space-y-3">
                {healthDocuments.slice(0, 5).map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{doc.title}</p>
                      <p className="text-xs text-gray-600">{doc.type} • {doc.date}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(doc.status)}`}>
                      {doc.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="mt-6 flex justify-end space-x-3">
              <button 
                onClick={() => handleExport('csv')}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                Export CSV
              </button>
              <button 
                onClick={() => handleExport('json')}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Export JSON
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default HealthPassport

import React, { useState, useRef } from 'react'
import { Award, Shield, Eye, Share2, Download, Plus, Filter, Search, Upload, X, FileText, Loader2 } from 'lucide-react'

const Credentials: React.FC = () => {
  const [detailCredential, setDetailCredential] = useState<typeof credentials[0] | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [showMintModal, setShowMintModal] = useState(false)
  const [filter, setFilter] = useState('all')
  const [isDragOver, setIsDragOver] = useState(false)
  const [selectedCredentialType, setSelectedCredentialType] = useState('')
  const [isMinting, setIsMinting] = useState(false)
  const [mintingProgress, setMintingProgress] = useState('')
  const [formData, setFormData] = useState({
    title: '',
    institution: '',
    issueDate: '',
    description: ''
  })

  const credentialTypes = [
    { value: '', label: 'Select Credential Type', disabled: true },
    { value: 'diploma', label: 'Diploma' },
    { value: 'bachelor', label: "Bachelor's Degree" },
    { value: 'master', label: "Master's Degree" },
    { value: 'doctorate', label: 'Doctorate/PhD' },
    { value: 'associate', label: 'Associate Degree' },
    { value: 'certificate', label: 'Professional Certificate' },
    { value: 'certification', label: 'Industry Certification' },
    { value: 'course-completion', label: 'Course Completion' },
    { value: 'bootcamp', label: 'Bootcamp Certificate' },
    { value: 'nanodegree', label: 'Nanodegree' },
    { value: 'specialization', label: 'Specialization Certificate' },
    { value: 'award', label: 'Academic Award' },
    { value: 'honor', label: 'Academic Honor' },
    { value: 'scholarship', label: 'Scholarship Award' },
    { value: 'fellowship', label: 'Fellowship' },
    { value: 'research', label: 'Research Publication' },
    { value: 'patent', label: 'Patent' },
    { value: 'license', label: 'Professional License' },
    { value: 'membership', label: 'Professional Membership' },
    { value: 'transcript', label: 'Official Transcript' },
    { value: 'other', label: 'Other Academic Credential' }
  ]

  const credentials = [
    {
      id: 'cs-degree',
      title: 'Computer Science Degree NFT',
      issuer: 'Stanford University',
      date: '2023-06-15',
      type: 'degree',
      verified: true,
      views: 1247,
      image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=400&h=300&fit=crop',
      description: 'Bachelor of Science in Computer Science with specialization in Artificial Intelligence'
    },
    {
      id: 'ai-certification',
      title: 'AI Certification',
      issuer: 'MIT OpenCourseWare',
      date: '2023-08-20',
      type: 'certification',
      verified: true,
      views: 892,
      image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&h=300&fit=crop',
      description: 'Advanced certification in Machine Learning and Neural Networks'
    },
    {
      id: 'blockchain-cert',
      title: 'Blockchain Developer Certificate',
      issuer: 'Ethereum Foundation',
      date: '2023-09-10',
      type: 'certification',
      verified: true,
      views: 634,
      image: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=400&h=300&fit=crop',
      description: 'Professional certification in Smart Contract Development and DeFi protocols'
    },
    {
      id: 'research-award',
      title: 'Outstanding Research Award',
      issuer: 'IEEE Computer Society',
      date: '2023-07-05',
      type: 'award',
      verified: true,
      views: 445,
      image: 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=400&h=300&fit=crop',
      description: 'Recognition for groundbreaking research in quantum computing applications'
    }
  ]

  const getTypeColor = (type: string) => {
    switch(type) {
      case 'degree': return 'bg-blue-100 text-blue-700 border-blue-200'
      case 'certification': return 'bg-green-100 text-green-700 border-green-200'
      case 'award': return 'bg-purple-100 text-purple-700 border-purple-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const getCredentialTypeColor = (type: string) => {
    switch(type) {
      case 'diploma':
      case 'bachelor':
      case 'master':
      case 'doctorate':
      case 'associate':
        return 'bg-blue-50 border-blue-200 text-blue-800'
      case 'certificate':
      case 'certification':
      case 'course-completion':
      case 'bootcamp':
      case 'nanodegree':
      case 'specialization':
        return 'bg-green-50 border-green-200 text-green-800'
      case 'award':
      case 'honor':
      case 'scholarship':
      case 'fellowship':
        return 'bg-purple-50 border-purple-200 text-purple-800'
      case 'research':
      case 'patent':
      case 'license':
      case 'membership':
        return 'bg-orange-50 border-orange-200 text-orange-800'
      case 'transcript':
      case 'other':
        return 'bg-gray-50 border-gray-200 text-gray-800'
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800'
    }
  }

  const viewCredential = (cred: typeof credentials[0]) => {
    setDetailCredential(cred)
  }

  const shareCredential = (cred: typeof credentials[0]) => {
    if (navigator.share) {
      navigator.share({
        title: cred.title,
        text: `Check out my credential: ${cred.title}`,
        url: window.location.href,
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      alert('Share link copied to clipboard')
    }
  }

  const downloadCredential = (cred: typeof credentials[0]) => {
    const link = document.createElement('a')
    link.href = cred.image
    link.download = cred.title.replace(/\s+/g, '-') + '.jpg'
    link.click()
  }

  const handleFileSelect = (file: File) => {
    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']
    if (!allowedTypes.includes(file.type)) {
      alert('Please upload a PDF or image file (JPG, PNG)')
      return
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB')
      return
    }

    setSelectedFile(file)
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    
    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  const removeSelectedFile = () => {
    setSelectedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const validateForm = () => {
    if (!selectedCredentialType) {
      alert('Please select a credential type')
      return false
    }
    if (!formData.title.trim()) {
      alert('Please enter a title')
      return false
    }
    if (!formData.institution.trim()) {
      alert('Please enter the issuing institution')
      return false
    }
    if (!formData.issueDate) {
      alert('Please select an issue date')
      return false
    }
    if (!selectedFile) {
      alert('Please upload a document')
      return false
    }
    return true
  }

  const handleMintCredential = async () => {
    if (!validateForm()) return

    setIsMinting(true)
    setMintingProgress('Preparing credential data...')

    try {
      // Create FormData for file upload
      const mintData = new FormData()
      mintData.append('userId', 'default_user') // Replace with actual user ID
      mintData.append('type', selectedCredentialType)
      mintData.append('title', formData.title)
      mintData.append('institution', formData.institution)
      mintData.append('date', formData.issueDate)
      mintData.append('description', formData.description)
      if (selectedFile) {
        mintData.append('document', selectedFile)
      }

      setMintingProgress('Uploading document to IPFS...')

      // Call backend API
      const response = await fetch('/api/dashboard/credentials/mint', {
        method: 'POST',
        headers: {
          'X-API-Key': 'your-api-key' // Replace with actual API key
        },
        body: mintData
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()

      if (result.success) {
        setMintingProgress('Minting NFT on blockchain...')
        
        // Simulate blockchain minting process
        await new Promise(resolve => setTimeout(resolve, 3000))
        
        setMintingProgress('NFT minted successfully!')
        
        // Show success message
        alert(`NFT Credential minted successfully!\nTransaction Hash: ${result.data.transactionHash}\nEstimated completion: ${result.data.estimatedTime}`)
        
        // Reset form and close modal
        resetMintModal()
        
        // Optionally refresh credentials list
        // window.location.reload()
        
      } else {
        throw new Error(result.message || 'Failed to mint credential')
      }

    } catch (error) {
      console.error('Minting error:', error)
      alert(`Failed to mint credential: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsMinting(false)
      setMintingProgress('')
    }
  }

  const handleCancelMint = () => {
    if (isMinting) {
      // Show confirmation dialog for canceling active minting
      if (window.confirm('Are you sure you want to cancel the minting process? This action cannot be undone.')) {
        setIsMinting(false)
        setMintingProgress('')
        resetMintModal()
      }
    } else {
      // Simple cancel when not minting
      resetMintModal()
    }
  }

  const filteredCredentials = credentials.filter(cred => {
    if (filter === 'all') return true
    return cred.type === filter
  })

  const resetMintModal = () => {
    setShowMintModal(false)
    setSelectedFile(null)
    setIsDragOver(false)
    setSelectedCredentialType('')
    setFormData({
      title: '',
      institution: '',
      issueDate: '',
      description: ''
    })
    setIsMinting(false)
    setMintingProgress('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const isFormValid = selectedFile && selectedCredentialType && formData.title.trim() && formData.institution.trim() && formData.issueDate

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">NFT Credentials</h2>
          <p className="text-gray-600 mt-1">Your verified academic achievements on the blockchain</p>
        </div>
        <button 
          onClick={() => setShowMintModal(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Mint New NFT</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-600">Total NFTs</span>
            <Award className="w-5 h-5 text-indigo-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{credentials.length}</p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-600">Total Views</span>
            <Eye className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-3xl font-bold text-green-600">
            {credentials.reduce((sum, cred) => sum + cred.views, 0).toLocaleString()}
          </p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-600">Verified</span>
            <Shield className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-3xl font-bold text-blue-600">
            {credentials.filter(cred => cred.verified).length}
          </p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-600">This Month</span>
            <Plus className="w-5 h-5 text-purple-500" />
          </div>
          <p className="text-3xl font-bold text-purple-600">2</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-2">
        <div className="flex space-x-2">
          {['all', 'degree', 'certification', 'award'].map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === type
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Credentials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCredentials.map((credential) => (
          <div key={credential.id} id={credential.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
            <div className="relative">
              <img 
                src={credential.image} 
                alt={credential.title}
                className="w-full h-48 object-cover"
              />
              <div className="absolute top-4 right-4">
                {credential.verified && (
                  <div className="bg-green-500 text-white p-2 rounded-full">
                    <Shield className="w-4 h-4" />
                  </div>
                )}
              </div>
              <div className="absolute bottom-4 left-4">
                <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getTypeColor(credential.type)}`}>
                  {credential.type.charAt(0).toUpperCase() + credential.type.slice(1)}
                </span>
              </div>
            </div>
            
            <div className="p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{credential.title}</h3>
              <p className="text-gray-600 mb-2">{credential.issuer}</p>
              <p className="text-sm text-gray-500 mb-4">{credential.description}</p>
              
              <div className="text-sm text-gray-500 mb-4">
                Issued: {credential.date}
              </div>
              
              <div className="flex space-x-2">
                <button onClick={() => viewCredential(credential)} className="flex-1 bg-indigo-100 text-indigo-700 px-4 py-2 rounded-lg hover:bg-indigo-200 transition-colors flex items-center justify-center space-x-2">
                  <Eye className="w-4 h-4" />
                  <span>View</span>
                </button>
                <button onClick={() => shareCredential(credential)} className="flex-1 bg-green-100 text-green-700 px-4 py-2 rounded-lg hover:bg-green-200 transition-colors flex items-center justify-center space-x-2">
                  <Share2 className="w-4 h-4" />
                  <span>Share</span>
                </button>
                <button onClick={() => downloadCredential(credential)} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors">
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Details Modal */}
      {detailCredential && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">{detailCredential.title}</h3>
            <img src={detailCredential.image} alt={detailCredential.title} className="w-full h-48 object-cover rounded-lg mb-4" />
            <p className="text-gray-600 mb-2">Issuer: {detailCredential.issuer}</p>
            <p className="text-gray-600 mb-2">Type: {detailCredential.type}</p>
            <p className="text-gray-600 mb-4">Issued on {detailCredential.date}</p>
            <p className="text-gray-700 mb-6">{detailCredential.description}</p>
            <div className="text-right">
              <button onClick={() => setDetailCredential(null)} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Mint Modal */}
      {showMintModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-gray-900">Mint New NFT Credential</h3>
              {!isMinting && (
                <button 
                  onClick={handleCancelMint}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              )}
            </div>

            {/* Minting Progress */}
            {isMinting && (
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                  <div>
                    <p className="text-sm font-medium text-blue-800">Minting in Progress</p>
                    <p className="text-xs text-blue-600">{mintingProgress}</p>
                  </div>
                </div>
              </div>
            )}
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Credential Type</label>
                <select 
                  value={selectedCredentialType}
                  onChange={(e) => setSelectedCredentialType(e.target.value)}
                  disabled={isMinting}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                >
                  {credentialTypes.map((type) => (
                    <option 
                      key={type.value} 
                      value={type.value} 
                      disabled={type.disabled}
                      className={type.disabled ? 'text-gray-400' : ''}
                    >
                      {type.label}
                    </option>
                  ))}
                </select>
                
                {/* Selected Type Preview */}
                {selectedCredentialType && (
                  <div className="mt-2">
                    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium border ${getCredentialTypeColor(selectedCredentialType)}`}>
                      {credentialTypes.find(type => type.value === selectedCredentialType)?.label}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input 
                  type="text" 
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  disabled={isMinting}
                  placeholder={
                    selectedCredentialType === 'master' ? "e.g., Master's in Data Science" :
                    selectedCredentialType === 'bachelor' ? "e.g., Bachelor's in Computer Science" :
                    selectedCredentialType === 'diploma' ? "e.g., Diploma in Web Development" :
                    selectedCredentialType === 'doctorate' ? "e.g., PhD in Artificial Intelligence" :
                    "e.g., Professional Certificate in Cloud Computing"
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Issuing Institution</label>
                <input 
                  type="text" 
                  value={formData.institution}
                  onChange={(e) => handleInputChange('institution', e.target.value)}
                  disabled={isMinting}
                  placeholder="e.g., Harvard University, Google, AWS, etc."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Issue Date</label>
                <input 
                  type="date" 
                  value={formData.issueDate}
                  onChange={(e) => handleInputChange('issueDate', e.target.value)}
                  disabled={isMinting}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description (Optional)</label>
                <textarea 
                  rows={3}
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  disabled={isMinting}
                  placeholder="Brief description of the credential, specialization, or achievements..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Upload Document</label>
                
                {/* File Upload Area */}
                <div
                  onDragOver={!isMinting ? handleDragOver : undefined}
                  onDragLeave={!isMinting ? handleDragLeave : undefined}
                  onDrop={!isMinting ? handleDrop : undefined}
                  onClick={!isMinting ? () => fileInputRef.current?.click() : undefined}
                  className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                    isMinting 
                      ? 'border-gray-200 bg-gray-50 cursor-not-allowed' 
                      : isDragOver 
                        ? 'border-indigo-500 bg-indigo-50 cursor-pointer' 
                        : selectedFile 
                          ? 'border-green-300 bg-green-50 cursor-pointer' 
                          : 'border-gray-300 hover:bg-gray-50 cursor-pointer'
                  }`}
                >
                  {selectedFile ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-center">
                        <FileText className="w-12 h-12 text-green-500" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-green-700">{selectedFile.name}</p>
                        <p className="text-xs text-green-600">{formatFileSize(selectedFile.size)}</p>
                      </div>
                      {!isMinting && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            removeSelectedFile()
                          }}
                          className="inline-flex items-center px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs hover:bg-red-200 transition-colors"
                        >
                          <X className="w-3 h-3 mr-1" />
                          Remove
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-center">
                        <Upload className={`w-12 h-12 ${
                          isMinting 
                            ? 'text-gray-300' 
                            : isDragOver 
                              ? 'text-indigo-500' 
                              : 'text-gray-400'
                        }`} />
                      </div>
                      <div>
                        <p className={`text-sm font-medium ${
                          isMinting 
                            ? 'text-gray-400' 
                            : isDragOver 
                              ? 'text-indigo-700' 
                              : 'text-gray-700'
                        }`}>
                          {isMinting 
                            ? 'Upload disabled during minting' 
                            : isDragOver 
                              ? 'Drop your file here' 
                              : 'Drag and drop your document'
                          }
                        </p>
                        {!isMinting && (
                          <p className="text-xs text-gray-500 mt-1">
                            or click to browse files
                          </p>
                        )}
                      </div>
                      {!isMinting && (
                        <p className="text-xs text-gray-400">
                          Supports PDF, JPG, PNG (max 10MB)
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Hidden File Input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileInputChange}
                  disabled={isMinting}
                  className="hidden"
                />
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-800">
                Minting cost: 0.05 ETH (~$85) + gas fees
              </p>
            </div>
            
            <div className="flex justify-end space-x-3">
              <button 
                onClick={handleCancelMint}
                disabled={isMinting && mintingProgress.includes('successfully')}
                className={`px-4 py-2 transition-colors ${
                  isMinting && !mintingProgress.includes('successfully')
                    ? 'text-red-600 hover:text-red-800 font-medium'
                    : 'text-gray-700 hover:text-gray-900'
                }`}
              >
                {isMinting && !mintingProgress.includes('successfully') ? 'Cancel Minting' : 'Cancel'}
              </button>
              <button 
                onClick={handleMintCredential}
                disabled={!isFormValid || isMinting}
                className={`px-6 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
                  isFormValid && !isMinting
                    ? 'bg-indigo-600 text-white hover:bg-indigo-700' 
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isMinting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Minting...</span>
                  </>
                ) : (
                  <span>Mint NFT</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Credentials

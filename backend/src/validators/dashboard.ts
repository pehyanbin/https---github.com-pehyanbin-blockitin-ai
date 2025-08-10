import Joi from 'joi'

export const validateCredentialRequest = (data: any) => {
  const schema = Joi.object({
    userId: Joi.string().required(),
    type: Joi.string().valid(
      'diploma', 'bachelor', 'master', 'doctorate', 'associate',
      'certificate', 'certification', 'course-completion', 'bootcamp',
      'nanodegree', 'specialization', 'award', 'honor', 'scholarship',
      'fellowship', 'research', 'patent', 'license', 'membership',
      'transcript', 'other'
    ).required(),
    title: Joi.string().min(3).max(200).required(),
    institution: Joi.string().min(2).max(200).required(),
    date: Joi.date().iso().required(),
    description: Joi.string().max(1000).optional().allow(''),
    document: Joi.any().optional() // File validation handled separately
  })

  return schema.validate(data)
}

export const validateHealthRequest = (data: any) => {
  const schema = Joi.object({
    userId: Joi.string().required(),
    type: Joi.string().valid('vaccination', 'test-result', 'medical-record', 'prescription', 'insurance', 'other').required(),
    title: Joi.string().min(3).max(200).required(),
    provider: Joi.string().min(2).max(200).required(),
    date: Joi.date().iso().required(),
    description: Joi.string().max(1000).optional().allow(''),
    document: Joi.any().optional()
  })

  return schema.validate(data)
}

export const validateAssignmentRequest = (data: any) => {
  const schema = Joi.object({
    userId: Joi.string().required(),
    title: Joi.string().min(3).max(200).required(),
    course: Joi.string().min(2).max(100).required(),
    dueDate: Joi.date().iso().required(),
    priority: Joi.string().valid('low', 'medium', 'high', 'urgent').required(),
    estimatedHours: Joi.number().min(0.5).max(100).required(),
    description: Joi.string().max(1000).optional().allow('')
  })

  return schema.validate(data)
}

export const validateAttendanceRequest = (data: any) => {
  const schema = Joi.object({
    userId: Joi.string().required(),
    course: Joi.string().min(2).max(100).required(),
    date: Joi.date().iso().required(),
    time: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
    status: Joi.string().valid('present', 'absent', 'late', 'excused').required(),
    location: Joi.string().max(200).optional().allow(''),
    notes: Joi.string().max(500).optional().allow('')
  })

  return schema.validate(data)
}

export const validatePublishingRequest = (data: any) => {
  const schema = Joi.object({
    userId: Joi.string().required(),
    title: Joi.string().min(5).max(300).required(),
    authors: Joi.array().items(Joi.string().min(2).max(100)).min(1).required(),
    journal: Joi.string().min(2).max(200).required(),
    abstract: Joi.string().min(50).max(2000).required(),
    keywords: Joi.array().items(Joi.string().min(2).max(50)).min(1).max(10).required(),
    category: Joi.string().valid('computer-science', 'engineering', 'mathematics', 'physics', 'biology', 'chemistry', 'medicine', 'other').required(),
    document: Joi.any().optional()
  })

  return schema.validate(data)
}

export const validateWalletRequest = (data: any) => {
  const schema = Joi.object({
    userId: Joi.string().required(),
    address: Joi.string().pattern(/^0x[a-fA-F0-9]{40}$/).required(),
    network: Joi.string().valid('ethereum', 'polygon', 'binance', 'avalanche', 'arbitrum', 'optimism').required(),
    walletType: Joi.string().valid('metamask', 'walletconnect', 'coinbase', 'trust', 'other').required()
  })

  return schema.validate(data)
}

export const validateMapRequest = (data: any) => {
  const schema = Joi.object({
    userId: Joi.string().required(),
    from: Joi.string().min(2).max(200).required(),
    to: Joi.string().min(2).max(200).required(),
    mode: Joi.string().valid('walking', 'driving', 'cycling', 'transit').optional().default('walking')
  })

  return schema.validate(data)
}

export const validateResumeRequest = (data: any) => {
  const schema = Joi.object({
    userId: Joi.string().required(),
    template: Joi.string().valid('modern', 'classic', 'creative', 'minimal', 'professional').required(),
    personalInfo: Joi.object({
      name: Joi.string().min(2).max(100).required(),
      email: Joi.string().email().required(),
      phone: Joi.string().min(10).max(20).optional(),
      location: Joi.string().max(200).optional(),
      website: Joi.string().uri().optional(),
      linkedin: Joi.string().uri().optional()
    }).required(),
    summary: Joi.string().min(50).max(500).optional(),
    experience: Joi.array().items(Joi.object({
      title: Joi.string().min(2).max(100).required(),
      company: Joi.string().min(2).max(100).required(),
      startDate: Joi.date().iso().required(),
      endDate: Joi.date().iso().optional(),
      current: Joi.boolean().optional(),
      description: Joi.string().max(1000).optional()
    })).optional(),
    education: Joi.array().items(Joi.object({
      degree: Joi.string().min(2).max(100).required(),
      institution: Joi.string().min(2).max(100).required(),
      year: Joi.string().min(4).max(4).required(),
      gpa: Joi.string().optional()
    })).optional(),
    skills: Joi.array().items(Joi.string().min(1).max(50)).optional()
  })

  return schema.validate(data)
}

export const validateResultsRequest = (data: any) => {
  const schema = Joi.object({
    userId: Joi.string().required(),
    semester: Joi.string().min(2).max(50).optional(),
    format: Joi.string().valid('pdf', 'json', 'csv').optional().default('pdf')
  })

  return schema.validate(data)
}

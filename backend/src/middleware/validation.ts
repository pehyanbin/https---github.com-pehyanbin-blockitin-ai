import Joi from 'joi'
import { Request, Response, NextFunction } from 'express'
import { createError } from './errorHandler'

const credentialSchema = Joi.object({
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
  date: Joi.date().iso().max('now').required(),
  description: Joi.string().max(1000).optional().allow('')
})

export const validateCredentialData = (req: Request, res: Response, next: NextFunction) => {
  const { error } = credentialSchema.validate(req.body)
  
  if (error) {
    const message = error.details.map(detail => detail.message).join(', ')
    return next(createError(`Validation error: ${message}`, 400))
  }
  
  next()
}

const searchSchema = Joi.object({
  query: Joi.string().min(1).max(200).optional(),
  filter: Joi.string().valid('all', 'verified', 'pending', 'minting', 'degree', 'certification', 'certificate').optional(),
  sortBy: Joi.string().valid('date', 'title', 'institution', 'views', 'status').optional(),
  sortOrder: Joi.string().valid('asc', 'desc').optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional()
})

export const validateSearchParams = (req: Request, res: Response, next: NextFunction) => {
  const { error } = searchSchema.validate(req.query)
  
  if (error) {
    const message = error.details.map(detail => detail.message).join(', ')
    return next(createError(`Search validation error: ${message}`, 400))
  }
  
  next()
}

const shareSchema = Joi.object({
  shareWith: Joi.string().email().optional(),
  permissions: Joi.array().items(Joi.string().valid('view', 'download', 'verify')).min(1).required(),
  expiresIn: Joi.number().integer().min(1).max(365).optional() // days
})

export const validateShareData = (req: Request, res: Response, next: NextFunction) => {
  const { error } = shareSchema.validate(req.body)
  
  if (error) {
    const message = error.details.map(detail => detail.message).join(', ')
    return next(createError(`Share validation error: ${message}`, 400))
  }
  
  next()
}

const batchImportSchema = Joi.object({
  credentials: Joi.array().items(
    Joi.object({
      type: Joi.string().required(),
      title: Joi.string().min(3).max(200).required(),
      institution: Joi.string().min(2).max(200).required(),
      date: Joi.date().iso().max('now').required(),
      description: Joi.string().max(1000).optional().allow('')
    })
  ).min(1).max(10).required()
})

export const validateBatchImport = (req: Request, res: Response, next: NextFunction) => {
  try {
    const credentials = JSON.parse(req.body.credentials || '[]')
    const { error } = batchImportSchema.validate({ credentials })
    
    if (error) {
      const message = error.details.map(detail => detail.message).join(', ')
      return next(createError(`Batch import validation error: ${message}`, 400))
    }
    
    req.body.credentials = credentials
    next()
  } catch (parseError) {
    next(createError('Invalid JSON format for credentials data', 400))
  }
}

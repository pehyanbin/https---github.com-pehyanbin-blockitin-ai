import Joi from 'joi'
import { Request, Response, NextFunction } from 'express'
import { createError } from './errorHandler'

const emailSchema = Joi.object({
  to: Joi.alternatives().try(
    Joi.string().email().required(),
    Joi.array().items(Joi.string().email()).min(1).required()
  ).required(),
  cc: Joi.alternatives().try(
    Joi.string().email().allow(''),
    Joi.array().items(Joi.string().email())
  ).optional(),
  bcc: Joi.alternatives().try(
    Joi.string().email().allow(''),
    Joi.array().items(Joi.string().email())
  ).optional(),
  subject: Joi.string().min(1).max(200).required(),
  body: Joi.string().min(1).max(50000).required(),
  priority: Joi.string().valid('high', 'normal', 'low').optional(),
  scheduled: Joi.boolean().optional(),
  scheduleDate: Joi.when('scheduled', {
    is: true,
    then: Joi.date().iso().greater('now').required(),
    otherwise: Joi.optional()
  })
})

export const validateEmailData = (req: Request, res: Response, next: NextFunction) => {
  const { error } = emailSchema.validate(req.body)
  
  if (error) {
    const message = error.details.map(detail => detail.message).join(', ')
    return next(createError(`Email validation error: ${message}`, 400))
  }
  
  next()
}

const draftSchema = Joi.object({
  to: Joi.alternatives().try(
    Joi.string().email().allow(''),
    Joi.array().items(Joi.string().email())
  ).optional(),
  cc: Joi.alternatives().try(
    Joi.string().email().allow(''),
    Joi.array().items(Joi.string().email())
  ).optional(),
  bcc: Joi.alternatives().try(
    Joi.string().email().allow(''),
    Joi.array().items(Joi.string().email())
  ).optional(),
  subject: Joi.string().max(200).allow('').optional(),
  body: Joi.string().max(50000).allow('').optional(),
  priority: Joi.string().valid('high', 'normal', 'low').optional()
})

export const validateDraftData = (req: Request, res: Response, next: NextFunction) => {
  const { error } = draftSchema.validate(req.body)
  
  if (error) {
    const message = error.details.map(detail => detail.message).join(', ')
    return next(createError(`Draft validation error: ${message}`, 400))
  }
  
  next()
}

const searchSchema = Joi.object({
  q: Joi.string().max(200).optional(),
  folder: Joi.string().valid('inbox', 'sent', 'drafts', 'trash', 'spam').optional(),
  from: Joi.string().email().optional(),
  to: Joi.string().email().optional(),
  subject: Joi.string().max(200).optional(),
  dateFrom: Joi.date().iso().optional(),
  dateTo: Joi.date().iso().optional(),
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

const bulkActionSchema = Joi.object({
  emailIds: Joi.array().items(Joi.string()).min(1).max(100).required(),
  action: Joi.string().valid('markRead', 'markUnread', 'star', 'unstar', 'archive', 'delete').required()
})

export const validateBulkAction = (req: Request, res: Response, next: NextFunction) => {
  const { error } = bulkActionSchema.validate(req.body)
  
  if (error) {
    const message = error.details.map(detail => detail.message).join(', ')
    return next(createError(`Bulk action validation error: ${message}`, 400))
  }
  
  next()
}

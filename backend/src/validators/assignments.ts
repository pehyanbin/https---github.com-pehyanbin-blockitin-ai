import Joi from 'joi'

export const validateAssignmentRequest = (data: any) => {
  const schema = Joi.object({
    userId: Joi.string().required(),
    title: Joi.string().min(3).max(200).required(),
    course: Joi.string().min(2).max(100).required(),
    dueDate: Joi.date().iso().min('now').required(),
    dueTime: Joi.string().optional(),
    priority: Joi.string().valid('low', 'medium', 'high', 'urgent').optional(),
    description: Joi.string().max(1000).optional().allow(''),
    estimatedHours: Joi.number().min(0).max(1000).optional()
  })

  return schema.validate(data)
}

export const validateAssignmentUpdate = (data: any) => {
  const schema = Joi.object({
    title: Joi.string().min(3).max(200).optional(),
    course: Joi.string().min(2).max(100).optional(),
    dueDate: Joi.date().iso().optional(),
    dueTime: Joi.string().optional(),
    status: Joi.string().valid('not-started', 'in-progress', 'completed', 'submitted', 'overdue').optional(),
    progress: Joi.number().min(0).max(100).optional(),
    priority: Joi.string().valid('low', 'medium', 'high', 'urgent').optional(),
    description: Joi.string().max(1000).optional().allow(''),
    estimatedHours: Joi.number().min(0).max(1000).optional(),
    spentHours: Joi.number().min(0).max(1000).optional(),
    grade: Joi.string().max(10).optional(),
    feedback: Joi.string().max(2000).optional()
  })

  return schema.validate(data)
}

export const validateSubmissionRequest = (data: any) => {
  const schema = Joi.object({
    userId: Joi.string().required(),
    fileName: Joi.string().min(1).max(255).optional(),
    fileSize: Joi.number().min(1).max(100000000).optional(), // 100MB max
    fileType: Joi.string().max(100).optional(),
    notes: Joi.string().max(1000).optional().allow('')
  })

  return schema.validate(data)
}

export const validateBulkAssignmentRequest = (data: any) => {
  const schema = Joi.object({
    userId: Joi.string().required(),
    assignments: Joi.array().items(
      Joi.object({
        title: Joi.string().min(3).max(200).required(),
        course: Joi.string().min(2).max(100).required(),
        dueDate: Joi.date().iso().min('now').required(),
        dueTime: Joi.string().optional(),
        priority: Joi.string().valid('low', 'medium', 'high', 'urgent').optional(),
        description: Joi.string().max(1000).optional().allow(''),
        estimatedHours: Joi.number().min(0).max(1000).optional()
      })
    ).min(1).max(50).required()
  })

  return schema.validate(data)
}

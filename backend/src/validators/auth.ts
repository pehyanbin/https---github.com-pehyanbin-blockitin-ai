import Joi from 'joi'

export const validateGoogleAuth = (data: any) => {
  const schema = Joi.object({
    credential: Joi.string().required(),
    user: Joi.object({
      id: Joi.string().required(),
      email: Joi.string().email().required(),
      name: Joi.string().min(1).max(100).required(),
      picture: Joi.string().uri().required(),
      verified_email: Joi.boolean().required()
    }).required()
  })

  return schema.validate(data)
}

export const validateLogout = (data: any) => {
  const schema = Joi.object({
    userId: Joi.string().required()
  })

  return schema.validate(data)
}

export const validateProfileUpdate = (data: any) => {
  const schema = Joi.object({
    name: Joi.string().min(1).max(100).optional(),
    preferences: Joi.object({
      theme: Joi.string().valid('light', 'dark').optional(),
      notifications: Joi.boolean().optional(),
      language: Joi.string().min(2).max(5).optional()
    }).optional(),
    profile: Joi.object({
      university: Joi.string().max(100).optional().allow(''),
      major: Joi.string().max(100).optional().allow(''),
      year: Joi.string().max(20).optional().allow(''),
      studentId: Joi.string().max(50).optional().allow(''),
      phone: Joi.string().max(20).optional().allow(''),
      bio: Joi.string().max(500).optional().allow('')
    }).optional()
  })

  return schema.validate(data)
}

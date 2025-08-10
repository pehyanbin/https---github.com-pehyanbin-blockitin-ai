import express from 'express'
import { asyncHandler } from '../middleware/errorHandler'
import { AuthService } from '../services/AuthService'
import { validateGoogleAuth, validateLogout } from '../validators/auth'

const router = express.Router()
const authService = new AuthService()

// ===== GOOGLE OAUTH LOGIN =====
router.post('/google', asyncHandler(async (req, res) => {
  const { error, value } = validateGoogleAuth(req.body)
  
  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: error.details.map(d => d.message),
      timestamp: new Date().toISOString()
    })
  }

  const result = await authService.authenticateWithGoogle(value)

  if (!result.success) {
    return res.status(401).json({
      success: false,
      error: result.error,
      timestamp: new Date().toISOString()
    })
  }

  res.json({
    success: true,
    data: result.data,
    token: result.token,
    message: 'Google authentication successful',
    timestamp: new Date().toISOString()
  })
}))

// ===== LOGOUT =====
router.post('/logout', asyncHandler(async (req, res) => {
  const { error, value } = validateLogout(req.body)
  
  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: error.details.map(d => d.message),
      timestamp: new Date().toISOString()
    })
  }

  const result = await authService.logout(value.userId)

  res.json({
    success: true,
    message: 'Logout successful',
    timestamp: new Date().toISOString()
  })
}))

// ===== VERIFY TOKEN =====
router.post('/verify', asyncHandler(async (req, res) => {
  const { token } = req.body
  
  if (!token) {
    return res.status(400).json({
      success: false,
      error: 'Token is required',
      timestamp: new Date().toISOString()
    })
  }

  const result = await authService.verifyToken(token)

  if (!result.valid) {
    return res.status(401).json({
      success: false,
      error: 'Invalid token',
      timestamp: new Date().toISOString()
    })
  }

  res.json({
    success: true,
    data: result.user,
    message: 'Token is valid',
    timestamp: new Date().toISOString()
  })
}))

// ===== GET USER PROFILE =====
router.get('/profile', asyncHandler(async (req, res) => {
  const authHeader = req.headers.authorization
  const token = authHeader?.replace('Bearer ', '')
  
  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Authorization token required',
      timestamp: new Date().toISOString()
    })
  }

  const result = await authService.getUserProfile(token)

  if (!result.success) {
    return res.status(401).json({
      success: false,
      error: result.error,
      timestamp: new Date().toISOString()
    })
  }

  res.json({
    success: true,
    data: result.user,
    timestamp: new Date().toISOString()
  })
}))

// ===== UPDATE USER PROFILE =====
router.put('/profile', asyncHandler(async (req, res) => {
  const authHeader = req.headers.authorization
  const token = authHeader?.replace('Bearer ', '')
  
  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Authorization token required',
      timestamp: new Date().toISOString()
    })
  }

  const result = await authService.updateUserProfile(token, req.body)

  if (!result.success) {
    return res.status(400).json({
      success: false,
      error: result.error,
      timestamp: new Date().toISOString()
    })
  }

  res.json({
    success: true,
    data: result.user,
    message: 'Profile updated successfully',
    timestamp: new Date().toISOString()
  })
}))

// ===== DELETE USER ACCOUNT =====
router.delete('/account', asyncHandler(async (req, res) => {
  const authHeader = req.headers.authorization
  const token = authHeader?.replace('Bearer ', '')
  
  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Authorization token required',
      timestamp: new Date().toISOString()
    })
  }

  const result = await authService.deleteUserAccount(token)

  if (!result.success) {
    return res.status(400).json({
      success: false,
      error: result.error,
      timestamp: new Date().toISOString()
    })
  }

  res.json({
    success: true,
    message: 'Account deleted successfully',
    timestamp: new Date().toISOString()
  })
}))

export default router

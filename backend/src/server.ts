import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import dotenv from 'dotenv'
import { errorHandler } from './middleware/errorHandler'
import { validateApiKey } from './middleware/auth'
import chatbotRoutes from './routes/chatbot'
import dashboardRoutes from './routes/dashboard'
import searchRoutes from './routes/search'
import healthRoutes from './routes/health'
import credentialsRoutes from './routes/dashboard/credentials'
import emailRoutes from './routes/dashboard/email'
import healthPassportRoutes from './routes/dashboard/healthPassport'
import authRoutes from './routes/auth'

// Load environment variables
dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}))

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key']
}))

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
})

app.use(limiter)

// Body parsing middleware
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Compression middleware
app.use(compression())

// Logging middleware
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'))
} else {
  app.use(morgan('combined'))
}

// Health check route (no auth required)
app.use('/api/health', healthRoutes)

// Authentication routes (no API key required for login)
app.use('/api/auth', authRoutes)

// API routes with authentication
app.use('/api/chatbot', validateApiKey, chatbotRoutes)
app.use('/api/dashboard', validateApiKey, dashboardRoutes)
app.use('/api/search', validateApiKey, searchRoutes)
app.use('/api/dashboard/credentials', validateApiKey, credentialsRoutes)
app.use('/api/dashboard/email', validateApiKey, emailRoutes)
app.use('/api/dashboard/health-passport', validateApiKey, healthPassportRoutes)

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Blockitin AI Backend - Full Dashboard, Search, Credentials, Email, Health Passport & Google Auth API',
    version: '1.0.0',
    status: 'active',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      chatbot: '/api/chatbot',
      dashboard: '/api/dashboard',
      search: '/api/search',
      credentials: '/api/dashboard/credentials',
      email: '/api/dashboard/email',
      healthPassport: '/api/dashboard/health-passport',
      sections: {
        overview: '/api/dashboard/overview',
        credentials: '/api/dashboard/credentials',
        resume: '/api/dashboard/resume',
        health: '/api/dashboard/health',
        wellness: '/api/dashboard/wellness',
        attendance: '/api/dashboard/attendance',
        publishing: '/api/dashboard/publishing',
        wallet: '/api/dashboard/wallet',
        assignments: '/api/dashboard/assignments',
        map: '/api/dashboard/map',
        results: '/api/dashboard/results',
        analytics: '/api/dashboard/analytics',
        email: '/api/dashboard/email',
        healthPassport: '/api/dashboard/health-passport'
      },
      authentication: {
        googleLogin: '/api/auth/google',
        logout: '/api/auth/logout',
        verify: '/api/auth/verify',
        profile: '/api/auth/profile',
        deleteAccount: '/api/auth/account'
      },
      healthPassport: {
        documents: '/api/dashboard/health-passport',
        upload: '/api/dashboard/health-passport/upload',
        share: '/api/dashboard/health-passport/:documentId/share',
        revoke: '/api/dashboard/health-passport/:documentId/revoke',
        privacy: '/api/dashboard/health-passport/:documentId/privacy',
        verify: '/api/dashboard/health-passport/:documentId/verify',
        delete: '/api/dashboard/health-passport/:documentId',
        sharedReceived: '/api/dashboard/health-passport/shared/received',
        sharedSent: '/api/dashboard/health-passport/shared/sent',
        bulkShare: '/api/dashboard/health-passport/bulk/share',
        export: '/api/dashboard/health-passport/export/data',
        analytics: '/api/dashboard/health-passport/analytics/overview'
      },
      email: {
        inbox: '/api/dashboard/email/inbox',
        sent: '/api/dashboard/email/sent',
        drafts: '/api/dashboard/email/drafts',
        send: '/api/dashboard/email/send',
        draft: '/api/dashboard/email/draft',
        search: '/api/dashboard/email/search',
        stats: '/api/dashboard/email/stats',
        bulk: '/api/dashboard/email/bulk'
      },
      search: {
        advanced: '/api/search/advanced',
        suggestions: '/api/search/suggestions',
        filter: '/api/search/filter',
        analytics: '/api/search/analytics',
        popular: '/api/search/popular',
        history: '/api/search/history/:userId',
        saved: '/api/search/saved/:userId',
        export: '/api/search/export'
      }
    },
    documentation: 'https://docs.blockitin.ai/api'
  })
})

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    message: `The requested endpoint ${req.originalUrl} does not exist`,
    availableEndpoints: ['/api/health', '/api/auth', '/api/chatbot', '/api/dashboard', '/api/search', '/api/dashboard/credentials', '/api/dashboard/email', '/api/dashboard/health-passport']
  })
})

// Error handling middleware
app.use(errorHandler)

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Blockitin AI Backend running on port ${PORT}`)
  console.log(`📊 Environment: ${process.env.NODE_ENV}`)
  console.log(`🔗 CORS Origin: ${process.env.CORS_ORIGIN}`)
  console.log(`📋 Google Apps Script: ${process.env.GOOGLE_APPS_SCRIPT_URL ? 'Connected' : 'Not configured'}`)
  console.log(`🔐 Google OAuth: Authentication system active`)
  console.log(`👤 User Management: Complete user lifecycle support`)
  console.log(`📧 Email Integration: Welcome & notification emails`)
  console.log(`🎯 Dashboard API: Full coverage for all 13 sections`)
  console.log(`🔍 Search API: Advanced search with analytics and filtering`)
  console.log(`💬 Chatbot API: Active with Google Sheets integration`)
  console.log(`🏆 Credentials API: Complete NFT minting and blockchain integration`)
  console.log(`📧 Email API: Full email system with SMTP integration`)
  console.log(`🏥 Health Passport API: Complete health document management system`)
  console.log(`⚡ Server ready at http://localhost:${PORT}`)
})

export default app

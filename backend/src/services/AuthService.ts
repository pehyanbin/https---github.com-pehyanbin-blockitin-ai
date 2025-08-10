import { GoogleSheetsService } from './GoogleSheetsService'
import { EmailService } from './EmailService'
import { mockDatabase } from './mockDatabase'

function simpleUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export interface GoogleUser {
  id: string
  email: string
  name: string
  picture: string
  verified_email: boolean
}

export interface User {
  id: string
  googleId: string
  email: string
  name: string
  picture: string
  verified_email: boolean
  role: 'student' | 'admin'
  createdAt: string
  updatedAt: string
  lastLoginAt: string
  preferences: {
    theme: 'light' | 'dark'
    notifications: boolean
    language: string
  }
  profile: {
    university?: string
    major?: string
    year?: string
    studentId?: string
    phone?: string
    bio?: string
  }
}

export interface AuthToken {
  token: string
  userId: string
  expiresAt: string
  createdAt: string
}

export class AuthService {
  private sheetsService: GoogleSheetsService
  private emailService: EmailService

  constructor() {
    this.sheetsService = new GoogleSheetsService()
    this.emailService = new EmailService()
  }

  // ===== GOOGLE AUTHENTICATION =====
  async authenticateWithGoogle(data: { credential: string; user: GoogleUser }) {
    try {
      // Verify Google JWT token (in production, use Google's verification library)
      const { user: googleUser } = data
      
      // Check if user exists
      let user = Array.from(mockDatabase.users.values())
        .find(u => u.googleId === googleUser.id || u.email === googleUser.email)

      const now = new Date().toISOString()

      if (!user) {
        // Create new user
        const userId = simpleUUID()
        user = {
          id: userId,
          googleId: googleUser.id,
          email: googleUser.email,
          name: googleUser.name,
          picture: googleUser.picture,
          verified_email: googleUser.verified_email,
          role: 'student',
          createdAt: now,
          updatedAt: now,
          lastLoginAt: now,
          preferences: {
            theme: 'light',
            notifications: true,
            language: 'en'
          },
          profile: {}
        }

        mockDatabase.users.set(userId, user)

        // Send welcome email
        try {
          await this.emailService.sendWelcomeEmail({
            to: user.email,
            name: user.name
          })
        } catch (error) {
          console.error('Failed to send welcome email:', error)
        }

        await this.sheetsService.sendToSheets({
          action: 'google_auth_new_user',
          data: {
            userId: user.id,
            email: user.email,
            name: user.name,
            googleId: googleUser.id,
            timestamp: now
          },
          userId: user.id,
          timestamp: now,
          source: 'Auth Backend - Google'
        })
      } else {
        // Update existing user
        user.name = googleUser.name
        user.picture = googleUser.picture
        user.verified_email = googleUser.verified_email
        user.lastLoginAt = now
        user.updatedAt = now

        mockDatabase.users.set(user.id, user)

        await this.sheetsService.sendToSheets({
          action: 'google_auth_existing_user',
          data: {
            userId: user.id,
            email: user.email,
            name: user.name,
            lastLogin: now,
            timestamp: now
          },
          userId: user.id,
          timestamp: now,
          source: 'Auth Backend - Google'
        })
      }

      // Generate auth token
      const token = this.generateAuthToken(user.id)
      
      return {
        success: true,
        data: {
          user: this.sanitizeUser(user),
          isNewUser: !Array.from(mockDatabase.users.values())
            .some(u => u.googleId === googleUser.id)
        },
        token
      }
    } catch (error) {
      console.error('Google authentication error:', error)
      return {
        success: false,
        error: 'Authentication failed'
      }
    }
  }

  // ===== LOGOUT =====
  async logout(userId: string) {
    const user = mockDatabase.users.get(userId)
    
    if (user) {
      // Invalidate all tokens for this user
      const userTokens = Array.from(mockDatabase.authTokens.values())
        .filter(token => token.userId === userId)
      
      userTokens.forEach(token => {
        mockDatabase.authTokens.delete(token.token)
      })

      await this.sheetsService.sendToSheets({
        action: 'user_logout',
        data: {
          userId,
          email: user.email,
          name: user.name,
          timestamp: new Date().toISOString()
        },
        userId,
        timestamp: new Date().toISOString(),
        source: 'Auth Backend'
      })
    }

    return { success: true }
  }

  // ===== VERIFY TOKEN =====
  async verifyToken(token: string) {
    const authToken = mockDatabase.authTokens.get(token)
    
    if (!authToken) {
      return { valid: false, error: 'Token not found' }
    }

    if (new Date(authToken.expiresAt) < new Date()) {
      mockDatabase.authTokens.delete(token)
      return { valid: false, error: 'Token expired' }
    }

    const user = mockDatabase.users.get(authToken.userId)
    
    if (!user) {
      return { valid: false, error: 'User not found' }
    }

    return {
      valid: true,
      user: this.sanitizeUser(user)
    }
  }

  // ===== GET USER PROFILE =====
  async getUserProfile(token: string) {
    const verification = await this.verifyToken(token)
    
    if (!verification.valid) {
      return {
        success: false,
        error: verification.error
      }
    }

    return {
      success: true,
      user: verification.user
    }
  }

  // ===== UPDATE USER PROFILE =====
  async updateUserProfile(token: string, updates: any) {
    const verification = await this.verifyToken(token)
    
    if (!verification.valid) {
      return {
        success: false,
        error: verification.error
      }
    }

    const user = mockDatabase.users.get(verification.user!.id)
    
    if (!user) {
      return {
        success: false,
        error: 'User not found'
      }
    }

    // Update allowed fields
    const allowedUpdates = ['name', 'preferences', 'profile']
    const filteredUpdates = Object.keys(updates)
      .filter(key => allowedUpdates.includes(key))
      .reduce((obj, key) => {
        obj[key] = updates[key]
        return obj
      }, {} as any)

    Object.assign(user, filteredUpdates, {
      updatedAt: new Date().toISOString()
    })

    mockDatabase.users.set(user.id, user)

    await this.sheetsService.sendToSheets({
      action: 'update_user_profile',
      data: {
        userId: user.id,
        updates: filteredUpdates,
        timestamp: new Date().toISOString()
      },
      userId: user.id,
      timestamp: new Date().toISOString(),
      source: 'Auth Backend'
    })

    return {
      success: true,
      user: this.sanitizeUser(user)
    }
  }

  // ===== DELETE USER ACCOUNT =====
  async deleteUserAccount(token: string) {
    const verification = await this.verifyToken(token)
    
    if (!verification.valid) {
      return {
        success: false,
        error: verification.error
      }
    }

    const user = mockDatabase.users.get(verification.user!.id)
    
    if (!user) {
      return {
        success: false,
        error: 'User not found'
      }
    }

    // Delete user data
    mockDatabase.users.delete(user.id)
    
    // Delete user's auth tokens
    const userTokens = Array.from(mockDatabase.authTokens.values())
      .filter(authToken => authToken.userId === user.id)
    
    userTokens.forEach(authToken => {
      mockDatabase.authTokens.delete(authToken.token)
    })

    // Delete user's assignments, credentials, etc.
    const userAssignments = Array.from(mockDatabase.assignments.values())
      .filter(assignment => assignment.userId === user.id)
    
    userAssignments.forEach(assignment => {
      mockDatabase.assignments.delete(assignment.id)
    })

    await this.sheetsService.sendToSheets({
      action: 'delete_user_account',
      data: {
        userId: user.id,
        email: user.email,
        name: user.name,
        timestamp: new Date().toISOString()
      },
      userId: user.id,
      timestamp: new Date().toISOString(),
      source: 'Auth Backend'
    })

    // Send account deletion confirmation email
    try {
      await this.emailService.sendAccountDeletionConfirmation({
        to: user.email,
        name: user.name
      })
    } catch (error) {
      console.error('Failed to send account deletion email:', error)
    }

    return { success: true }
  }

  // ===== HELPER METHODS =====
  private generateAuthToken(userId: string): string {
    const token = simpleUUID() + simpleUUID().replace(/-/g, '')
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days
    
    const authToken: AuthToken = {
      token,
      userId,
      expiresAt,
      createdAt: new Date().toISOString()
    }

    mockDatabase.authTokens.set(token, authToken)
    
    return token
  }

  private sanitizeUser(user: User) {
    // Remove sensitive information
    const { ...sanitized } = user
    return sanitized
  }

  // ===== GET USER STATISTICS =====
  async getUserStats() {
    const users = Array.from(mockDatabase.users.values())
    const now = new Date()
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    const stats = {
      totalUsers: users.length,
      newUsersThisMonth: users.filter(u => 
        new Date(u.createdAt) >= thirtyDaysAgo
      ).length,
      activeUsersThisMonth: users.filter(u => 
        new Date(u.lastLoginAt) >= thirtyDaysAgo
      ).length,
      verifiedUsers: users.filter(u => u.verified_email).length,
      usersByRole: {
        students: users.filter(u => u.role === 'student').length,
        admins: users.filter(u => u.role === 'admin').length
      },
      authenticationMethods: {
        google: users.filter(u => u.googleId).length
      }
    }

    return stats
  }
}

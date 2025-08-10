import nodemailer from 'nodemailer'
import { GoogleSheetsService } from './GoogleSheetsService'

export interface EmailOptions {
  to: string
  subject: string
  html: string
  text?: string
}

export interface WelcomeEmailData {
  to: string
  name: string
}

export interface AccountDeletionData {
  to: string
  name: string
}

export class EmailService {
  private transporter: nodemailer.Transporter
  private sheetsService: GoogleSheetsService

  constructor() {
    this.sheetsService = new GoogleSheetsService()
    
    this.transporter = nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER || 'm-860935@moe-dl.edu.my',
        pass: process.env.EMAIL_PASS || 'aibe vnrd thti lyrb'
      }
    })
  }

  // ===== SEND WELCOME EMAIL =====
  async sendWelcomeEmail(data: WelcomeEmailData) {
    const { to, name } = data

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Blockitin AI</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .features { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .feature { margin: 15px 0; padding: 10px 0; border-bottom: 1px solid #eee; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Welcome to Blockitin AI!</h1>
            <p>Your blockchain-powered academic journey starts here</p>
          </div>
          
          <div class="content">
            <h2>Hello ${name}! 👋</h2>
            
            <p>Thank you for joining Blockitin AI! We're excited to have you as part of our innovative educational platform that combines blockchain technology with academic excellence.</p>
            
            <div class="features">
              <h3>🚀 What you can do with Blockitin AI:</h3>
              
              <div class="feature">
                <strong>📚 Assignment Tracker</strong><br>
                Manage your coursework with blockchain-verified submissions
              </div>
              
              <div class="feature">
                <strong>🏆 Digital Credentials</strong><br>
                Earn NFT certificates and blockchain-verified achievements
              </div>
              
              <div class="feature">
                <strong>📄 AI Resume Builder</strong><br>
                Create professional resumes with AI assistance
              </div>
              
              <div class="feature">
                <strong>🏥 Health Passport</strong><br>
                Secure, blockchain-based health document management
              </div>
              
              <div class="feature">
                <strong>💪 Wellness Tracker</strong><br>
                Monitor your physical and mental well-being
              </div>
              
              <div class="feature">
                <strong>📧 Integrated Email</strong><br>
                Seamless communication within the platform
              </div>
            </div>
            
            <p>Your account has been successfully created with Google authentication. You can now access all features of the platform.</p>
            
            <div style="text-align: center;">
              <a href="http://localhost:5173" class="button">Start Exploring →</a>
            </div>
            
            <p><strong>Need help?</strong> Our support team is here to assist you. Simply reply to this email or contact us through the platform.</p>
            
            <p>Best regards,<br>The Blockitin AI Team</p>
          </div>
          
          <div class="footer">
            <p>© 2023 Blockitin AI. All rights reserved.</p>
            <p>This email was sent because you created an account with us.</p>
          </div>
        </div>
      </body>
      </html>
    `

    const text = `
      Welcome to Blockitin AI!
      
      Hello ${name}!
      
      Thank you for joining Blockitin AI! We're excited to have you as part of our innovative educational platform.
      
      Your account has been successfully created with Google authentication. You can now access all features including:
      
      - Assignment Tracker with blockchain verification
      - Digital Credentials and NFT certificates
      - AI Resume Builder
      - Health Passport
      - Wellness Tracker
      - Integrated Email
      
      Start exploring: http://localhost:5173
      
      Best regards,
      The Blockitin AI Team
    `

    try {
      await this.transporter.sendMail({
        from: process.env.EMAIL_USER || 'm-860935@moe-dl.edu.my',
        to,
        subject: '🎉 Welcome to Blockitin AI - Your Account is Ready!',
        html,
        text
      })

      await this.sheetsService.sendToSheets({
        action: 'send_welcome_email',
        data: {
          to,
          name,
          timestamp: new Date().toISOString()
        },
        userId: 'system',
        timestamp: new Date().toISOString(),
        source: 'Email Service - Welcome'
      })

      return { success: true, message: 'Welcome email sent successfully' }
    } catch (error) {
      console.error('Failed to send welcome email:', error)
      throw error
    }
  }

  // ===== SEND ACCOUNT DELETION CONFIRMATION =====
  async sendAccountDeletionConfirmation(data: AccountDeletionData) {
    const { to, name } = data

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Account Deletion Confirmation</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc3545; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
          .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Account Deletion Confirmed</h1>
            <p>Your Blockitin AI account has been permanently deleted</p>
          </div>
          
          <div class="content">
            <h2>Goodbye ${name} 👋</h2>
            
            <p>We're sorry to see you go. Your Blockitin AI account has been successfully deleted as requested.</p>
            
            <div class="warning">
              <strong>⚠️ Important Information:</strong><br>
              • All your personal data has been permanently removed<br>
              • Your assignments and submissions have been deleted<br>
              • Your digital credentials and NFTs remain on the blockchain<br>
              • This action cannot be undone
            </div>
            
            <p>If you deleted your account by mistake or change your mind, you can create a new account at any time. However, your previous data cannot be recovered.</p>
            
            <p>Thank you for being part of the Blockitin AI community. We hope our platform was helpful during your academic journey.</p>
            
            <p>If you have any questions or feedback, please don't hesitate to contact our support team.</p>
            
            <p>Best wishes for your future endeavors,<br>The Blockitin AI Team</p>
          </div>
          
          <div class="footer">
            <p>© 2023 Blockitin AI. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `

    const text = `
      Account Deletion Confirmed
      
      Goodbye ${name}!
      
      Your Blockitin AI account has been successfully deleted as requested.
      
      Important Information:
      - All your personal data has been permanently removed
      - Your assignments and submissions have been deleted
      - Your digital credentials and NFTs remain on the blockchain
      - This action cannot be undone
      
      Thank you for being part of the Blockitin AI community.
      
      Best wishes,
      The Blockitin AI Team
    `

    try {
      await this.transporter.sendMail({
        from: process.env.EMAIL_USER || 'm-860935@moe-dl.edu.my',
        to,
        subject: 'Account Deletion Confirmation - Blockitin AI',
        html,
        text
      })

      await this.sheetsService.sendToSheets({
        action: 'send_account_deletion_email',
        data: {
          to,
          name,
          timestamp: new Date().toISOString()
        },
        userId: 'system',
        timestamp: new Date().toISOString(),
        source: 'Email Service - Account Deletion'
      })

      return { success: true, message: 'Account deletion confirmation email sent successfully' }
    } catch (error) {
      console.error('Failed to send account deletion email:', error)
      throw error
    }
  }

  // ===== SEND ASSIGNMENT SUBMISSION CONFIRMATION =====
  async sendAssignmentSubmissionConfirmation(data: any) {
    const { to, assignmentTitle, course, submissionDate, blockchainHash, ipfsHash } = data

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Assignment Submission Confirmed</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
          .blockchain-info { background: #e3f2fd; border: 1px solid #2196f3; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .hash { font-family: monospace; font-size: 12px; word-break: break-all; background: #f5f5f5; padding: 5px; border-radius: 3px; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Assignment Submitted Successfully!</h1>
            <p>Your submission has been recorded on the blockchain</p>
          </div>
          
          <div class="content">
            <h2>Submission Confirmed</h2>
            
            <p><strong>Assignment:</strong> ${assignmentTitle}</p>
            <p><strong>Course:</strong> ${course}</p>
            <p><strong>Submitted:</strong> ${new Date(submissionDate).toLocaleString()}</p>
            
            <div class="blockchain-info">
              <h3>🔗 Blockchain Verification</h3>
              <p>Your submission has been permanently recorded on the blockchain for verification and authenticity.</p>
              
              <p><strong>Blockchain Hash:</strong></p>
              <div class="hash">${blockchainHash}</div>
              
              <p><strong>IPFS Hash:</strong></p>
              <div class="hash">${ipfsHash}</div>
            </div>
            
            <p>Your assignment submission is now immutably recorded and can be verified at any time. This provides permanent proof of your academic work and submission timestamp.</p>
            
            <p>You can view your submission status in the Assignment Tracker section of your dashboard.</p>
            
            <p>Best regards,<br>The Blockitin AI Team</p>
          </div>
          
          <div class="footer">
            <p>© 2023 Blockitin AI. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `

    try {
      await this.transporter.sendMail({
        from: process.env.EMAIL_USER || 'm-860935@moe-dl.edu.my',
        to,
        subject: `✅ Assignment Submitted: ${assignmentTitle}`,
        html
      })

      return { success: true, message: 'Assignment submission confirmation email sent successfully' }
    } catch (error) {
      console.error('Failed to send assignment submission email:', error)
      throw error
    }
  }

  // ===== SEND ASSIGNMENT REMINDER =====
  async sendAssignmentReminder(data: any) {
    const { to, assignmentTitle, course, dueDate, dueTime, progress, priority } = data

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Assignment Reminder</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #ffc107 0%, #ff9800 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
          .priority-urgent { background: #ffebee; border: 1px solid #f44336; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .priority-high { background: #fff3e0; border: 1px solid #ff9800; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .progress-bar { background: #e0e0e0; height: 20px; border-radius: 10px; overflow: hidden; margin: 10px 0; }
          .progress-fill { background: #4caf50; height: 100%; transition: width 0.3s ease; }
          .button { display: inline-block; background: #2196f3; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⏰ Assignment Reminder</h1>
            <p>Don't forget about your upcoming deadline</p>
          </div>
          
          <div class="content">
            <h2>${assignmentTitle}</h2>
            
            <p><strong>Course:</strong> ${course}</p>
            <p><strong>Due Date:</strong> ${dueDate} at ${dueTime}</p>
            <p><strong>Priority:</strong> ${priority.toUpperCase()}</p>
            
            ${priority === 'urgent' ? `
              <div class="priority-urgent">
                <strong>🚨 URGENT:</strong> This assignment is due very soon! Please prioritize completing it.
              </div>
            ` : priority === 'high' ? `
              <div class="priority-high">
                <strong>⚠️ HIGH PRIORITY:</strong> This assignment requires your attention.
              </div>
            ` : ''}
            
            <h3>Current Progress</h3>
            <div class="progress-bar">
              <div class="progress-fill" style="width: ${progress}%"></div>
            </div>
            <p>${progress}% Complete</p>
            
            <div style="text-align: center;">
              <a href="http://localhost:5173" class="button">Continue Working →</a>
            </div>
            
            <p>Stay on track with your academic goals. Log in to your dashboard to continue working on this assignment.</p>
            
            <p>Best regards,<br>The Blockitin AI Team</p>
          </div>
          
          <div class="footer">
            <p>© 2023 Blockitin AI. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `

    try {
      await this.transporter.sendMail({
        from: process.env.EMAIL_USER || 'm-860935@moe-dl.edu.my',
        to,
        subject: `⏰ Reminder: ${assignmentTitle} - Due ${dueDate}`,
        html
      })

      return { success: true, message: 'Assignment reminder email sent successfully' }
    } catch (error) {
      console.error('Failed to send assignment reminder email:', error)
      throw error
    }
  }
}

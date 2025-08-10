import React, { useState } from 'react'
import { FileText, Sparkles, Download, Eye, Edit3, Save, User, Mail, Phone, MapPin, Calendar, Building, Send, Users, Clock } from 'lucide-react'

const ResumeBuilder: React.FC = () => {
  const [isGenerating, setIsGenerating] = useState(false)
  const [showExpModal, setShowExpModal] = useState(false)
  const [showEmailModal, setShowEmailModal] = useState(false)
  const [isEmailSending, setIsEmailSending] = useState(false)
  const [newExp, setNewExp] = useState({ title:'', company:'', period:'', description:'' })
  const [emailForm, setEmailForm] = useState({
    to: '',
    cc: '',
    subject: 'Professional Resume - Application',
    body: `Dear Hiring Manager,

I hope this email finds you well. I am writing to express my interest in potential opportunities at your organization.

Please find my professional resume attached to this email. It contains comprehensive information about my:
- Educational background and academic achievements
- Professional experience and key accomplishments
- Technical skills and competencies
- Project portfolio and contributions

I am passionate about leveraging technology to solve complex problems and would welcome the opportunity to discuss how my skills and experience align with your team's needs.

Thank you for your time and consideration. I look forward to hearing from you.

Best regards,
[Your Name]`,
    priority: 'normal' as 'high' | 'normal' | 'low',
    includeAttachment: true
  })

  const [resumeData, setResumeData] = useState({
    personalInfo: {
      name: 'Sarah Johnson',
      email: 'sarah.johnson@email.com',
      phone: '(555) 123-4567',
      location: 'San Francisco, CA',
      website: 'linkedin.com/in/sarahjohnson'
    },
    objective: 'Passionate computer science graduate seeking to leverage AI and blockchain expertise in innovative tech solutions. Experienced in full-stack development with a strong foundation in machine learning algorithms and decentralized applications.',
    skills: ['Python', 'JavaScript', 'Solidity', 'Machine Learning', 'React', 'Node.js', 'Docker', 'AWS', 'Git', 'PostgreSQL'],
    experience: [
      {
        title: 'Blockchain Developer Intern',
        company: 'Tech Innovations Inc.',
        period: 'Jun 2023 - Aug 2023',
        description: 'Developed smart contracts for NFT marketplace using Solidity. Implemented automated testing suite reducing deployment bugs by 40%. Collaborated with cross-functional team to deliver MVP within 8-week timeline.'
      },
      {
        title: 'Full-Stack Developer',
        company: 'StartupXYZ',
        period: 'Jan 2023 - May 2023',
        description: 'Built responsive web applications using React and Node.js. Designed and implemented RESTful APIs serving 10,000+ daily active users. Optimized database queries improving application performance by 35%.'
      }
    ],
    education: [
      {
        degree: 'Bachelor of Computer Science',
        institution: 'Stanford University',
        year: '2023',
        gpa: '3.8/4.0',
        honors: 'Magna Cum Laude'
      }
    ]
  })

  const generateMockResume = () => ({
    personalInfo: {
      name: 'Alex Chen',
      email: 'alex.chen@email.com',
      phone: '(555) 987-6543',
      location: 'Seattle, WA',
      website: 'github.com/alexchen'
    },
    objective: 'Innovative software engineer passionate about blockchain and AI technologies. Seeking to contribute to cutting-edge projects that leverage machine learning and decentralized systems to solve real-world problems.',
    skills: ['TypeScript', 'React', 'Rust', 'Solidity', 'Docker', 'AWS', 'TensorFlow', 'GraphQL', 'MongoDB', 'Kubernetes'],
    experience: [
      {
        title: 'Full-stack Developer',
        company: 'Web3 Labs',
        period: 'Jan 2024 – Present',
        description: 'Building decentralized applications and smart contracts for DeFi protocols. Led development of yield farming platform processing $2M+ in transactions. Implemented automated market maker algorithms with 99.9% uptime.'
      },
      {
        title: 'Research Assistant',
        company: 'Stanford AI Lab',
        period: 'Sep 2022 – Dec 2023',
        description: 'Explored Large-Language-Model alignment techniques and published 3 peer-reviewed papers. Developed novel training methodologies improving model accuracy by 15%. Mentored 5 undergraduate researchers.'
      },
      {
        title: 'Software Engineering Intern',
        company: 'Google',
        period: 'Jun 2022 – Aug 2022',
        description: 'Contributed to Google Cloud infrastructure optimization. Reduced latency by 25% through efficient caching strategies. Collaborated with senior engineers on distributed systems architecture.'
      }
    ],
    education: [
      {
        degree: 'B.Sc. Computer Science',
        institution: 'Stanford University',
        year: '2024',
        gpa: '3.9/4.0',
        honors: 'Summa Cum Laude'
      }
    ]
  })

  const handleAIGenerate = () => {
    setIsGenerating(true)
    // Simulate AI generation
    setTimeout(() => {
      setResumeData(generateMockResume())
      setIsGenerating(false)
    }, 2000)
  }

  const generateResumePDF = async (): Promise<Blob> => {
    try {
      const { default: jsPDF } = await import('jspdf')
      const doc = new jsPDF()
      
      // Set up colors and fonts
      const primaryColor = [79, 70, 229] // Indigo
      const secondaryColor = [107, 114, 128] // Gray
      const textColor = [31, 41, 55] // Dark gray
      
      let yPosition = 20
      const leftMargin = 20
      const rightMargin = 190
      const lineHeight = 6
      
      // Helper function to add section with styling
      const addSection = (title: string, content: () => void) => {
        // Section title
        doc.setFontSize(14)
        doc.setTextColor(...primaryColor)
        doc.setFont('helvetica', 'bold')
        doc.text(title.toUpperCase(), leftMargin, yPosition)
        
        // Add underline
        doc.setDrawColor(...primaryColor)
        doc.setLineWidth(0.5)
        doc.line(leftMargin, yPosition + 2, rightMargin, yPosition + 2)
        
        yPosition += 8
        
        // Section content
        doc.setTextColor(...textColor)
        doc.setFont('helvetica', 'normal')
        content()
        
        yPosition += 5
      }
      
      // Helper function to wrap text
      const addWrappedText = (text: string, x: number, y: number, maxWidth: number, fontSize: number = 10) => {
        doc.setFontSize(fontSize)
        const lines = doc.splitTextToSize(text, maxWidth)
        doc.text(lines, x, y)
        return lines.length * (fontSize * 0.4) // Return height used
      }
      
      // HEADER - Personal Information
      doc.setFontSize(24)
      doc.setTextColor(...primaryColor)
      doc.setFont('helvetica', 'bold')
      doc.text(resumeData.personalInfo.name, leftMargin, yPosition)
      yPosition += 10
      
      // Contact Information
      doc.setFontSize(10)
      doc.setTextColor(...secondaryColor)
      doc.setFont('helvetica', 'normal')
      
      const contactInfo = [
        `📧 ${resumeData.personalInfo.email}`,
        `📱 ${resumeData.personalInfo.phone}`,
        `📍 ${resumeData.personalInfo.location}`,
        `🌐 ${resumeData.personalInfo.website}`
      ]
      
      contactInfo.forEach((info, index) => {
        doc.text(info, leftMargin + (index * 45), yPosition)
      })
      yPosition += 15
      
      // OBJECTIVE SECTION
      addSection('Professional Objective', () => {
        doc.setFontSize(10)
        const objectiveHeight = addWrappedText(resumeData.objective, leftMargin, yPosition, rightMargin - leftMargin)
        yPosition += objectiveHeight + 3
      })
      
      // SKILLS SECTION
      addSection('Core Skills', () => {
        doc.setFontSize(10)
        const skillsPerRow = 3
        const skillWidth = (rightMargin - leftMargin) / skillsPerRow
        
        resumeData.skills.forEach((skill, index) => {
          const row = Math.floor(index / skillsPerRow)
          const col = index % skillsPerRow
          const x = leftMargin + (col * skillWidth)
          const y = yPosition + (row * lineHeight)
          
          // Add bullet point
          doc.setTextColor(...primaryColor)
          doc.text('•', x, y)
          
          // Add skill text
          doc.setTextColor(...textColor)
          doc.text(skill, x + 5, y)
        })
        
        const totalRows = Math.ceil(resumeData.skills.length / skillsPerRow)
        yPosition += (totalRows * lineHeight) + 3
      })
      
      // EXPERIENCE SECTION
      addSection('Professional Experience', () => {
        resumeData.experience.forEach((exp, index) => {
          // Job title and company
          doc.setFontSize(12)
          doc.setFont('helvetica', 'bold')
          doc.setTextColor(...textColor)
          doc.text(exp.title, leftMargin, yPosition)
          
          // Company and period on the same line
          doc.setFontSize(10)
          doc.setFont('helvetica', 'normal')
          doc.setTextColor(...secondaryColor)
          doc.text(`${exp.company} | ${exp.period}`, leftMargin, yPosition + 5)
          
          yPosition += 10
          
          // Job description
          doc.setFontSize(10)
          doc.setTextColor(...textColor)
          const descHeight = addWrappedText(exp.description, leftMargin, yPosition, rightMargin - leftMargin)
          yPosition += descHeight + 8
          
          // Add some space between experiences
          if (index < resumeData.experience.length - 1) {
            yPosition += 3
          }
        })
      })
      
      // EDUCATION SECTION
      addSection('Education', () => {
        resumeData.education.forEach((edu, index) => {
          // Degree
          doc.setFontSize(12)
          doc.setFont('helvetica', 'bold')
          doc.setTextColor(...textColor)
          doc.text(edu.degree, leftMargin, yPosition)
          
          // Institution and year
          doc.setFontSize(10)
          doc.setFont('helvetica', 'normal')
          doc.setTextColor(...secondaryColor)
          doc.text(`${edu.institution} | ${edu.year}`, leftMargin, yPosition + 5)
          
          // GPA and honors
          if (edu.gpa || edu.honors) {
            doc.setFontSize(9)
            doc.setTextColor(...secondaryColor)
            const details = [edu.gpa, edu.honors].filter(Boolean).join(' • ')
            doc.text(details, leftMargin, yPosition + 10)
            yPosition += 15
          } else {
            yPosition += 10
          }
          
          if (index < resumeData.education.length - 1) {
            yPosition += 5
          }
        })
      })
      
      // Add footer with generation timestamp
      doc.setFontSize(8)
      doc.setTextColor(...secondaryColor)
      doc.text(`Generated on ${new Date().toLocaleDateString()} via BlockitIn AI Resume Builder`, leftMargin, 280)
      
      return doc.output('blob')
      
    } catch (error) {
      console.error('Error generating PDF:', error)
      throw new Error('Failed to generate resume PDF')
    }
  }

  const exportToPDF = async () => {
    try {
      const pdfBlob = await generateResumePDF()
      
      // Create download link
      const url = URL.createObjectURL(pdfBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${resumeData.personalInfo.name.replace(/\s+/g, '_')}_Resume.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      
    } catch (error) {
      console.error('Error exporting PDF:', error)
      alert('Error generating PDF. Please try again.')
    }
  }

  const sendResumeEmail = async () => {
    if (!emailForm.to.trim() || !emailForm.subject.trim() || !emailForm.body.trim()) {
      alert('Please fill in all required fields (To, Subject, Body)')
      return
    }

    setIsEmailSending(true)

    try {
      const formData = new FormData()
      formData.append('to', emailForm.to)
      if (emailForm.cc) formData.append('cc', emailForm.cc)
      formData.append('subject', emailForm.subject)
      formData.append('body', emailForm.body)
      formData.append('priority', emailForm.priority)

      // Add resume attachment if requested
      if (emailForm.includeAttachment) {
        const resumePDF = await generateResumePDF()
        const filename = `${resumeData.personalInfo.name.replace(/\s+/g, '_')}_Resume.pdf`
        formData.append('attachments', resumePDF, filename)
      }

      const response = await fetch('/api/dashboard/email/send', {
        method: 'POST',
        body: formData
      })

      const result = await response.json()

      if (result.success) {
        alert('Resume email sent successfully!')
        setShowEmailModal(false)
        setEmailForm({
          to: '',
          cc: '',
          subject: 'Professional Resume - Application',
          body: `Dear Hiring Manager,

I hope this email finds you well. I am writing to express my interest in potential opportunities at your organization.

Please find my professional resume attached to this email. It contains comprehensive information about my:
- Educational background and academic achievements
- Professional experience and key accomplishments
- Technical skills and competencies
- Project portfolio and contributions

I am passionate about leveraging technology to solve complex problems and would welcome the opportunity to discuss how my skills and experience align with your team's needs.

Thank you for your time and consideration. I look forward to hearing from you.

Best regards,
[Your Name]`,
          priority: 'normal',
          includeAttachment: true
        })
      } else {
        throw new Error(result.message || 'Failed to send email')
      }
    } catch (error) {
      console.error('Email sending failed:', error)
      alert(`Failed to send email: ${error.message}`)
    } finally {
      setIsEmailSending(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">AI Resume Builder</h2>
          <p className="text-gray-600 mt-1">Create professional resumes powered by AI</p>
        </div>
        <div className="flex space-x-3">
          <button className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors flex items-center space-x-2">
            <Eye className="w-5 h-5" />
            <span>Preview</span>
          </button>
          <button
            onClick={() => setShowEmailModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
            <Mail className="w-5 h-5" />
            <span>Email Resume</span>
          </button>
          <button
            onClick={exportToPDF}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-2">
            <Download className="w-5 h-5" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Editor Panel */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Resume Content</h3>
              <button 
                onClick={handleAIGenerate}
                disabled={isGenerating}
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2 disabled:opacity-50"
              >
                <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-pulse' : ''}`} />
                <span>{isGenerating ? 'Generating...' : 'AI Generate'}</span>
              </button>
            </div>

            {/* Personal Information Section */}
            <div className="mb-6">
              <h4 className="text-md font-medium text-gray-800 mb-3 flex items-center">
                <User className="w-4 h-4 mr-2" />
                Personal Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input 
                  type="text" 
                  placeholder="Full Name"
                  value={resumeData.personalInfo.name}
                  onChange={(e) => setResumeData({
                    ...resumeData, 
                    personalInfo: {...resumeData.personalInfo, name: e.target.value}
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                <input 
                  type="email" 
                  placeholder="Email Address"
                  value={resumeData.personalInfo.email}
                  onChange={(e) => setResumeData({
                    ...resumeData, 
                    personalInfo: {...resumeData.personalInfo, email: e.target.value}
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                <input 
                  type="tel" 
                  placeholder="Phone Number"
                  value={resumeData.personalInfo.phone}
                  onChange={(e) => setResumeData({
                    ...resumeData, 
                    personalInfo: {...resumeData.personalInfo, phone: e.target.value}
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                <input 
                  type="text" 
                  placeholder="Location"
                  value={resumeData.personalInfo.location}
                  onChange={(e) => setResumeData({
                    ...resumeData, 
                    personalInfo: {...resumeData.personalInfo, location: e.target.value}
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                <input 
                  type="text" 
                  placeholder="Website/LinkedIn"
                  value={resumeData.personalInfo.website}
                  onChange={(e) => setResumeData({
                    ...resumeData, 
                    personalInfo: {...resumeData.personalInfo, website: e.target.value}
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent md:col-span-2"
                />
              </div>
            </div>

            {/* Objective Section */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Professional Objective</label>
              <textarea 
                value={resumeData.objective}
                onChange={(e) => setResumeData({...resumeData, objective: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                rows={4}
                placeholder="Write a compelling professional objective that highlights your career goals and key strengths..."
              />
            </div>

            {/* Skills Section */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Skills</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {resumeData.skills.map((skill, index) => (
                  <span
                    key={index}
                    onClick={() => setResumeData({...resumeData, skills: resumeData.skills.filter((_, i) => i !== index)})}
                    className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm cursor-pointer hover:bg-indigo-200 transition-colors"
                    title="Click to remove"
                  >
                    {skill} ×
                  </span>
                ))}
              </div>
              <input 
                type="text" 
                placeholder="Add a skill and press Enter"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                    setResumeData({
                      ...resumeData, 
                      skills: [...resumeData.skills, e.currentTarget.value.trim()]
                    })
                    e.currentTarget.value = ''
                  }
                }}
              />
            </div>

            {/* Experience Section */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700">Professional Experience</label>
                <button
                  onClick={() => setShowExpModal(true)}
                  className="text-indigo-600 hover:text-indigo-700 text-sm flex items-center space-x-1">
                  <Edit3 className="w-4 h-4" />
                  <span>Add Experience</span>
                </button>
              </div>
              {resumeData.experience.map((exp, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-4 mb-3 relative group">
                    <button
                      onClick={() => setResumeData({...resumeData, experience: resumeData.experience.filter((_, i) => i !== index)})}
                      className="absolute top-2 right-2 text-gray-400 opacity-0 group-hover:opacity-100 hover:text-red-600 transition-all"
                      title="Remove"
                    >
                      ✕
                    </button>
                  <h4 className="font-semibold text-gray-900">{exp.title}</h4>
                  <p className="text-gray-600 text-sm flex items-center">
                    <Building className="w-3 h-3 mr-1" />
                    {exp.company} • 
                    <Calendar className="w-3 h-3 ml-2 mr-1" />
                    {exp.period}
                  </p>
                  <p className="text-gray-700 text-sm mt-2">{exp.description}</p>
                </div>
              ))}
            </div>

            {/* Education Section */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Education</label>
              {resumeData.education.map((edu, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-4 mb-3">
                  <h4 className="font-semibold text-gray-900">{edu.degree}</h4>
                  <p className="text-gray-600 text-sm">{edu.institution} • {edu.year}</p>
                  <p className="text-gray-700 text-sm">GPA: {edu.gpa} • {edu.honors}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Preview Panel */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <div className="border-2 border-gray-200 rounded-lg p-8 min-h-[800px] bg-white">
            {/* Header */}
            <div className="text-center mb-6 pb-4 border-b-2 border-indigo-200">
              <h3 className="text-3xl font-bold text-gray-900 mb-2">{resumeData.personalInfo.name}</h3>
              <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-600">
                <span className="flex items-center"><Mail className="w-3 h-3 mr-1" />{resumeData.personalInfo.email}</span>
                <span className="flex items-center"><Phone className="w-3 h-3 mr-1" />{resumeData.personalInfo.phone}</span>
                <span className="flex items-center"><MapPin className="w-3 h-3 mr-1" />{resumeData.personalInfo.location}</span>
              </div>
              <p className="text-sm text-indigo-600 mt-1">{resumeData.personalInfo.website}</p>
            </div>
            
            {/* Objective */}
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-2 border-b border-gray-300 pb-1 text-indigo-700">PROFESSIONAL OBJECTIVE</h4>
              <p className="text-gray-700 text-sm leading-relaxed">{resumeData.objective}</p>
            </div>

            {/* Skills */}
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-2 border-b border-gray-300 pb-1 text-indigo-700">CORE SKILLS</h4>
              <div className="grid grid-cols-3 gap-2">
                {resumeData.skills.map((skill, index) => (
                  <div key={index} className="flex items-center text-sm text-gray-700">
                    <span className="w-2 h-2 bg-indigo-500 rounded-full mr-2"></span>
                    {skill}
                  </div>
                ))}
              </div>
            </div>

            {/* Experience */}
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-2 border-b border-gray-300 pb-1 text-indigo-700">PROFESSIONAL EXPERIENCE</h4>
              {resumeData.experience.map((exp, index) => (
                <div key={index} className="mb-4">
                  <h5 className="font-semibold text-gray-900 text-base">{exp.title}</h5>
                  <p className="text-gray-600 text-sm font-medium">{exp.company} | {exp.period}</p>
                  <p className="text-gray-700 text-sm mt-1 leading-relaxed">{exp.description}</p>
                </div>
              ))}
            </div>

            {/* Education */}
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2 border-b border-gray-300 pb-1 text-indigo-700">EDUCATION</h4>
              {resumeData.education.map((edu, index) => (
                <div key={index} className="mb-2">
                  <h5 className="font-semibold text-gray-900">{edu.degree}</h5>
                  <p className="text-gray-600 text-sm">{edu.institution} • {edu.year}</p>
                  <p className="text-gray-700 text-sm">GPA: {edu.gpa} • {edu.honors}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Email Resume Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900 flex items-center">
                  <Send className="w-5 h-5 mr-2 text-blue-500" />
                  Email Resume
                </h3>
                <button
                  onClick={() => setShowEmailModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-4">
              {/* Recipients */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Users className="w-4 h-4 inline mr-1" />
                    To (Required)
                  </label>
                  <input
                    type="email"
                    value={emailForm.to}
                    onChange={(e) => setEmailForm({...emailForm, to: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="hr@company.com"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">CC (Optional)</label>
                  <input
                    type="email"
                    value={emailForm.cc}
                    onChange={(e) => setEmailForm({...emailForm, cc: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="cc@company.com"
                  />
                </div>
              </div>

              {/* Subject */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                <input
                  type="text"
                  value={emailForm.subject}
                  onChange={(e) => setEmailForm({...emailForm, subject: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              {/* Priority */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                <select
                  value={emailForm.priority}
                  onChange={(e) => setEmailForm({...emailForm, priority: e.target.value as 'high' | 'normal' | 'low'})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                </select>
              </div>

              {/* Body */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Cover Letter / Message</label>
                <textarea
                  value={emailForm.body}
                  onChange={(e) => setEmailForm({...emailForm, body: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={10}
                  required
                />
              </div>

              {/* Attachment Option */}
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="includeResumeAttachment"
                  checked={emailForm.includeAttachment}
                  onChange={(e) => setEmailForm({...emailForm, includeAttachment: e.target.checked})}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="includeResumeAttachment" className="text-sm text-gray-700">
                  Include resume PDF attachment
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowEmailModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  disabled={isEmailSending}
                >
                  Cancel
                </button>
                <button
                  onClick={sendResumeEmail}
                  disabled={isEmailSending}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 disabled:opacity-50"
                >
                  {isEmailSending ? (
                    <>
                      <Clock className="w-4 h-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Resume</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Experience Modal */}
      {showExpModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Add Professional Experience</h3>
            <input 
              className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" 
              placeholder="Job Title" 
              value={newExp.title} 
              onChange={e=>setNewExp({...newExp,title:e.target.value})} 
            />
            <input 
              className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" 
              placeholder="Company Name" 
              value={newExp.company} 
              onChange={e=>setNewExp({...newExp,company:e.target.value})} 
            />
            <input 
              className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" 
              placeholder="Time Period (e.g., Jan 2023 - Present)" 
              value={newExp.period} 
              onChange={e=>setNewExp({...newExp,period:e.target.value})} 
            />
            <textarea 
              className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" 
              placeholder="Job Description and Key Achievements" 
              rows={4}
              value={newExp.description} 
              onChange={e=>setNewExp({...newExp,description:e.target.value})} 
            />
            <div className="text-right space-x-3">
              <button 
                onClick={()=>setShowExpModal(false)} 
                className="px-4 py-2 text-gray-700 hover:text-gray-900 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={()=>{
                  if (newExp.title && newExp.company && newExp.period) {
                    setResumeData({...resumeData, experience:[...resumeData.experience, newExp]})
                    setShowExpModal(false)
                    setNewExp({title:'',company:'',period:'',description:''})
                  }
                }} 
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Add Experience
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ResumeBuilder

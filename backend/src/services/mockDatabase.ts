// Mock database for development
export interface MockDatabase {
  users: Map<string, any>
  authTokens: Map<string, any>
  assignments: Map<string, any>
  submissions: Map<string, any>
  credentials: Map<string, any>
  emails: Map<string, any>
  healthDocuments: Map<string, any>
}

export const mockDatabase: MockDatabase = {
  users: new Map(),
  authTokens: new Map(),
  assignments: new Map(),
  submissions: new Map(),
  credentials: new Map(),
  emails: new Map(),
  healthDocuments: new Map()
}

// Initialize with some sample data
const sampleAssignments = [
  {
    id: '1',
    userId: 'default_user',
    title: 'Machine Learning Final Project',
    course: 'CS 101 - Introduction to AI',
    dueDate: '2023-10-25',
    dueTime: '11:59 PM',
    status: 'in-progress',
    progress: 65,
    priority: 'high',
    description: 'Implement a neural network for image classification',
    attachments: 2,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: '2',
    userId: 'default_user',
    title: 'Blockchain Smart Contract Development',
    course: 'CS 201 - Blockchain Development',
    dueDate: '2023-10-23',
    dueTime: '5:00 PM',
    status: 'not-started',
    progress: 0,
    priority: 'urgent',
    description: 'Create a DeFi smart contract with staking functionality',
    attachments: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: '3',
    userId: 'default_user',
    title: 'Calculus Problem Set #8',
    course: 'MATH 301 - Advanced Calculus',
    dueDate: '2023-10-22',
    dueTime: '9:00 AM',
    status: 'completed',
    progress: 100,
    priority: 'medium',
    description: 'Complete exercises 1-20 from Chapter 8',
    attachments: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: '4',
    userId: 'default_user',
    title: 'Research Paper: AI Ethics',
    course: 'CS 101 - Introduction to AI',
    dueDate: '2023-10-28',
    dueTime: '11:59 PM',
    status: 'in-progress',
    progress: 30,
    priority: 'medium',
    description: '10-page paper on ethical considerations in AI development',
    attachments: 3,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
]

// Initialize sample assignments
sampleAssignments.forEach(assignment => {
  mockDatabase.assignments.set(assignment.id, assignment)
})

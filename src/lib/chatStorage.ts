/**
 * Chat history and session management utilities
 */

export interface Message {
  id: string
  content: string
  sender: 'user' | 'agent'
  timestamp: Date
}

export interface ChatSession {
  id: string
  startTime: Date
  lastUpdated: Date
  messages: Message[]
  preview: string // First message preview
}

const STORAGE_KEY = 'customer_support_chats'
const MAX_SESSIONS = 20
const MAX_MESSAGES_IN_MEMORY = 100

export const chatStorage = {
  /**
   * Get all chat sessions
   */
  getAllSessions(): ChatSession[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY)
      return data ? JSON.parse(data) : []
    } catch {
      return []
    }
  },

  /**
   * Get a specific chat session
   */
  getSession(sessionId: string): ChatSession | null {
    const sessions = this.getAllSessions()
    return sessions.find(s => s.id === sessionId) || null
  },

  /**
   * Create a new chat session
   */
  createSession(): ChatSession {
    const session: ChatSession = {
      id: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      startTime: new Date(),
      lastUpdated: new Date(),
      messages: [],
      preview: 'New conversation'
    }
    return session
  },

  /**
   * Save or update a chat session
   */
  saveSession(session: ChatSession): void {
    try {
      let sessions = this.getAllSessions()

      // Remove if exists and add to front
      sessions = sessions.filter(s => s.id !== session.id)
      sessions.unshift(session)

      // Keep only recent sessions
      sessions = sessions.slice(0, MAX_SESSIONS)

      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions))
    } catch {
      console.warn('Failed to save chat session to localStorage')
    }
  },

  /**
   * Delete a chat session
   */
  deleteSession(sessionId: string): void {
    try {
      const sessions = this.getAllSessions().filter(s => s.id !== sessionId)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions))
    } catch {
      console.warn('Failed to delete chat session')
    }
  },

  /**
   * Clear all chat sessions
   */
  clearAllSessions(): void {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      console.warn('Failed to clear chat sessions')
    }
  },

  /**
   * Add a message to a session
   */
  addMessage(session: ChatSession, message: Message): ChatSession {
    const updated = { ...session }
    updated.messages = [...updated.messages, message]
    updated.lastUpdated = new Date()

    // Update preview if this is the first message
    if (updated.messages.length === 1 && message.sender === 'user') {
      updated.preview = message.content.substring(0, 50)
    }

    // Trim old messages if needed
    if (updated.messages.length > MAX_MESSAGES_IN_MEMORY) {
      updated.messages = updated.messages.slice(-MAX_MESSAGES_IN_MEMORY)
    }

    this.saveSession(updated)
    return updated
  },

  /**
   * Get context window for conversation (last 10 messages)
   */
  getContextWindow(messages: Message[], windowSize: number = 10): Message[] {
    return messages.slice(Math.max(0, messages.length - windowSize))
  },

  /**
   * Format messages for API call
   */
  formatMessagesForAPI(messages: Message[]): string {
    return messages
      .map(m => `${m.sender === 'user' ? 'Customer' : 'Support'}: ${m.content}`)
      .join('\n')
  }
}

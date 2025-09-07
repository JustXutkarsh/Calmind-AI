// Session and chat history management
export class SessionManager {
  private static instance: SessionManager;
  private sessionData: Map<string, any> = new Map();
  private chatSessions: Map<string, any[]> = new Map();

  static getInstance(): SessionManager {
    if (!SessionManager.instance) {
      SessionManager.instance = new SessionManager();
    }
    return SessionManager.instance;
  }

  // Store current session data
  setSessionData(key: string, data: any): void {
    this.sessionData.set(key, data);
  }

  // Get current session data
  getSessionData(key: string): any {
    return this.sessionData.get(key);
  }

  // Store chat session
  setChatSession(tabId: string, messages: any[]): void {
    this.chatSessions.set(tabId, messages);
  }

  // Get chat session
  getChatSession(tabId: string): any[] {
    return this.chatSessions.get(tabId) || [];
  }

  // Clear specific session
  clearSession(key: string): void {
    this.sessionData.delete(key);
    this.chatSessions.delete(key);
  }

  // Clear all sessions (on app close)
  clearAllSessions(): void {
    this.sessionData.clear();
    this.chatSessions.clear();
  }

  // Check if session exists
  hasSession(key: string): boolean {
    return this.sessionData.has(key) || this.chatSessions.has(key);
  }
}

// Hook for using session manager
export const useSessionManager = () => {
  const sessionManager = SessionManager.getInstance();
  
  return {
    setSessionData: sessionManager.setSessionData.bind(sessionManager),
    getSessionData: sessionManager.getSessionData.bind(sessionManager),
    setChatSession: sessionManager.setChatSession.bind(sessionManager),
    getChatSession: sessionManager.getChatSession.bind(sessionManager),
    clearSession: sessionManager.clearSession.bind(sessionManager),
    clearAllSessions: sessionManager.clearAllSessions.bind(sessionManager),
    hasSession: sessionManager.hasSession.bind(sessionManager)
  };
};
import React, { createContext, useContext, useState } from 'react';
import { useAuth } from './AuthContext';

export interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
  timestamp: Date;
  feature?: string;
}

interface AIChatContextType {
  messages: ChatMessage[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  sendMessage: (query: string, feature?: string, code?: string) => Promise<void>;
  clearChat: () => void;
  loading: boolean;
}

const AIChatContext = createContext<AIChatContextType | undefined>(undefined);

export const AIChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'ai',
      text: 'Hello! I am your global CodeVerse AI Assistant. How can I help you write, explain, optimize, or debug code today?',
      timestamp: new Date()
    }
  ]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { token } = useAuth();

  const sendMessage = async (query: string, feature: string = 'chat', code?: string) => {
    if (!query.trim()) return;

    // Add user message
    const userMsg: ChatMessage = { sender: 'user', text: query, timestamp: new Date(), feature };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/assist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || ''}`
        },
        body: JSON.stringify({ feature, query, code })
      });

      if (res.ok) {
        const data = await res.json();
        const aiMsg: ChatMessage = {
          sender: 'ai',
          text: data.response,
          timestamp: new Date(),
          feature
        };
        setMessages(prev => [...prev, aiMsg]);
      } else {
        const errData = await res.json();
        setMessages(prev => [...prev, {
          sender: 'ai',
          text: `Error: ${errData.error || 'Failed to connect with AI service. Please make sure you are logged in.'}`,
          timestamp: new Date()
        }]);
      }
    } catch (e) {
      console.error('AI Request Error:', e);
      setMessages(prev => [...prev, {
        sender: 'ai',
        text: 'Sorry, I couldn\'t reach the AI server. Verify the server is running.',
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        sender: 'ai',
        text: 'Chat reset. How can I help you learn today?',
        timestamp: new Date()
      }
    ]);
  };

  return (
    <AIChatContext.Provider value={{ messages, isOpen, setIsOpen, sendMessage, clearChat, loading }}>
      {children}
    </AIChatContext.Provider>
  );
};

export const useAIChat = () => {
  const context = useContext(AIChatContext);
  if (!context) throw new Error('useAIChat must be used within an AIChatProvider');
  return context;
};

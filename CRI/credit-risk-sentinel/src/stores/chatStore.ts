import { create } from 'zustand';

export interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

export interface ChatThread {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

interface ChatStore {
  threads: ChatThread[];
  activeThreadId: string | null;
  createThread: () => string;
  addMessage: (threadId: string, message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  setActiveThread: (threadId: string | null) => void;
  getActiveThread: () => ChatThread | null;
}

const createWelcomeThread = (): ChatThread => ({
  id: 'thread-1',
  title: 'Discussion',
  messages: [
    {
      id: 'msg-1',
      role: 'bot',
      content: "Bonjour ! Je suis l'assistant EPSILON. Je peux vous aider à analyser votre portefeuille de crédit. Essayez de chercher un client par nom ou d'analyser une agence !",
      timestamp: new Date(),
    },
  ],
  createdAt: new Date(),
  updatedAt: new Date(),
});

export const useChatStore = create<ChatStore>((set, get) => ({
  threads: [createWelcomeThread()],
  activeThreadId: 'thread-1',

  createThread: () => {
    const newThread: ChatThread = {
      id: `thread-${Date.now()}`,
      title: 'Nouvelle Discussion',
      messages: [
        {
          id: `msg-${Date.now()}`,
          role: 'bot',
          content: "Nouvelle discussion. Comment puis-je vous aider ?",
          timestamp: new Date(),
        },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    set((state) => ({
      threads: [newThread, ...state.threads],
      activeThreadId: newThread.id,
    }));

    return newThread.id;
  },

  addMessage: (threadId, message) => {
    const newMessage: ChatMessage = {
      ...message,
      id: `msg-${Date.now()}-${Math.random()}`,
      timestamp: new Date(),
    };

    set((state) => ({
      threads: state.threads.map((thread) =>
        thread.id === threadId
          ? {
              ...thread,
              messages: [...thread.messages, newMessage],
              updatedAt: new Date(),
              // Update title based on first user message
              title:
                message.role === 'user' && thread.messages.length <= 1
                  ? message.content.slice(0, 30) + (message.content.length > 30 ? '...' : '')
                  : thread.title,
            }
          : thread
      ),
    }));
  },

  setActiveThread: (threadId) => {
    set({ activeThreadId: threadId });
  },

  getActiveThread: () => {
    const state = get();
    return state.threads.find((t) => t.id === state.activeThreadId) || null;
  },
}));

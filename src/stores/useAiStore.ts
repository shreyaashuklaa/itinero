import { create } from 'zustand';
import type { AiConciergeResponse } from '@/types/ai';

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  payload?: AiConciergeResponse;
}

interface AiStoreState {
  isOpen: boolean;
  messages: AiChatMessage[];
  lastMode: 'gemini' | 'local-rag';
  openDrawer: (initialPrompt?: string) => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  pendingPrompt: string | null;
  consumePendingPrompt: () => string | null;
  appendMessage: (msg: AiChatMessage) => void;
  setLastMode: (mode: 'gemini' | 'local-rag') => void;
  clearMessages: () => void;
}

export const useAiStore = create<AiStoreState>((set, get) => ({
  isOpen: false,
  messages: [],
  lastMode: 'local-rag',
  pendingPrompt: null,

  openDrawer: (initialPrompt) =>
    set({
      isOpen: true,
      pendingPrompt: initialPrompt?.trim() ? initialPrompt.trim() : null,
    }),

  closeDrawer: () => set({ isOpen: false }),

  toggleDrawer: () => set((state) => ({ isOpen: !state.isOpen })),

  consumePendingPrompt: () => {
    const prompt = get().pendingPrompt;
    if (prompt) set({ pendingPrompt: null });
    return prompt;
  },

  appendMessage: (msg) =>
    set((state) => ({
      messages: [...state.messages, msg],
    })),

  setLastMode: (lastMode) => set({ lastMode }),

  clearMessages: () => set({ messages: [] }),
}));

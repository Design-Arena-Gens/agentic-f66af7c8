import { nanoid } from 'nanoid';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { defaultConnectors } from '../lib/connectors';
import { defaultModes } from '../lib/modes';
import type {
  AssistantMode,
  Connector,
  ConversationMessage,
  EnhancementIdea
} from '../types/assistant';

type AssistantState = {
  modes: AssistantMode[];
  connectors: Connector[];
  enhancements: EnhancementIdea[];
  messages: ConversationMessage[];
  activeModeId: string;
  isListening: boolean;
  addMessage: (role: ConversationMessage['role'], content: string) => void;
  setActiveMode: (modeId: string) => void;
  addEnhancement: (idea: Omit<EnhancementIdea, 'id' | 'createdAt' | 'status'>) => void;
  toggleConnector: (connectorId: string) => void;
  addMode: (mode: Omit<AssistantMode, 'id'>) => AssistantMode;
  updateMode: (modeId: string, patch: Partial<AssistantMode>) => void;
  setListening: (value: boolean) => void;
  resetConversation: () => void;
};

export const useAssistantStore = create<AssistantState>()(
  persist(
    (set, get) => ({
      modes: defaultModes,
      connectors: defaultConnectors,
      enhancements: [],
      messages: [],
      activeModeId: defaultModes[0]?.id ?? 'conversational-live',
      isListening: false,
      addMessage: (role, content) => {
        const { activeModeId, messages } = get();
        const message: ConversationMessage = {
          id: nanoid(),
          role,
          content,
          modeId: activeModeId,
          createdAt: Date.now()
        };
        set({ messages: [...messages.slice(-24), message] });
      },
      setActiveMode: (modeId) => set({ activeModeId: modeId }),
      addEnhancement: ({ title, summary, category }) => {
        const enhancement: EnhancementIdea = {
          id: nanoid(),
          title,
          summary,
          category,
          createdAt: Date.now(),
          status: 'draft'
        };
        set((state) => ({ enhancements: [enhancement, ...state.enhancements] }));
      },
      toggleConnector: (connectorId) => {
        set((state) => ({
          connectors: state.connectors.map((connector) =>
            connector.id === connectorId
              ? { ...connector, enabled: !connector.enabled }
              : connector
          )
        }));
      },
      addMode: (modeWithoutId) => {
        const mode: AssistantMode = { ...modeWithoutId, id: nanoid() };
        set((state) => ({ modes: [...state.modes, mode] }));
        return mode;
      },
      updateMode: (modeId, patch) => {
        set((state) => ({
          modes: state.modes.map((mode) =>
            mode.id === modeId ? { ...mode, ...patch } : mode
          )
        }));
      },
      setListening: (value) => set({ isListening: value }),
      resetConversation: () => set({ messages: [] })
    }),
    {
      name: 'agentic-voice-store'
    }
  )
);

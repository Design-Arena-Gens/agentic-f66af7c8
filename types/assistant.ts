export type Role = 'user' | 'assistant' | 'system';

export type ConversationMessage = {
  id: string;
  role: Role;
  content: string;
  modeId: string;
  createdAt: number;
};

export type AssistantMode = {
  id: string;
  name: string;
  description: string;
  accentColor: string;
  waveformColor: string;
  promptPrimer: string;
  voicePersona: string;
  icon?: string;
  tags?: string[];
};

export type Connector = {
  id: string;
  name: string;
  description: string;
  endpoint: string;
  authType: 'none' | 'apiKey' | 'oauth' | 'mcp';
  enabled: boolean;
};

export type EnhancementIdea = {
  id: string;
  title: string;
  summary: string;
  createdAt: number;
  category: 'mode' | 'connector' | 'experience';
  status: 'draft' | 'in-progress' | 'shipped';
};

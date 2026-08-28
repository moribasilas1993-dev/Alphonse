export type Role = 'user' | 'assistant' | 'system';

export interface WebCitation {
  title: string;
  url: string;
  snippet?: string;
}

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
  citations?: WebCitation[];
  isStreaming?: boolean;
  isError?: boolean;
  model?: string;
  webSearchUsed?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  pinned?: boolean;
  systemPromptPreset?: string;
}

export type TextSize = 'normal' | 'large' | 'xlarge';
export type ThemeMode = 'dark' | 'light' | 'system';
export type AppLanguage = 'fr' | 'en' | 'sus' | 'ff' | 'man';

export interface UserSettings {
  theme: ThemeMode;
  textSize: TextSize;
  language: AppLanguage;
  voiceRate: number; // 0.8 to 1.3
  voicePitch: number;
  autoSpeak: boolean;
  dataSaver: boolean;
  enableWebSearchDefault: boolean;
}

export interface UserProfile {
  id: string;
  email?: string;
  name: string;
  isAnonymous: boolean;
  createdAt: number;
}

export interface QuickSuggestion {
  id: string;
  icon: string;
  title: string;
  description: string;
  prompt: string;
  category: 'education' | 'business' | 'writing' | 'coding' | 'translation' | 'summary' | 'future';
  isComingSoon?: boolean;
}

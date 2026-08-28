import { Conversation, UserProfile, UserSettings } from '../types';

const STORAGE_KEYS = {
  CONVERSATIONS: 'ianz_conversations_v1',
  ACTIVE_ID: 'ianz_active_conversation_v1',
  SETTINGS: 'ianz_settings_v1',
  USER: 'ianz_user_profile_v1',
};

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark',
  textSize: 'normal',
  language: 'fr',
  voiceRate: 1.0,
  voicePitch: 1.0,
  autoSpeak: false,
  dataSaver: false,
  enableWebSearchDefault: false,
};

export const DEFAULT_USER: UserProfile = {
  id: 'guest_' + Math.random().toString(36).substring(2, 9),
  name: 'Utilisateur Invité',
  isAnonymous: true,
  createdAt: Date.now(),
};

export function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Failed to load conversations from storage:', e);
    return [];
  }
}

export function saveConversations(conversations: Conversation[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(conversations));
  } catch (e) {
    console.error('Failed to save conversations to storage:', e);
  }
}

export function loadActiveConversationId(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_ID);
  } catch {
    return null;
  }
}

export function saveActiveConversationId(id: string | null): void {
  try {
    if (id) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_ID, id);
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_ID);
    }
  } catch (e) {
    console.error('Failed to save active id:', e);
  }
}

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
}

export function loadUserProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    if (!raw) {
      const guest = DEFAULT_USER;
      saveUserProfile(guest);
      return guest;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_USER;
  }
}

export function saveUserProfile(user: UserProfile): void {
  try {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  } catch (e) {
    console.error('Failed to save user:', e);
  }
}

export function exportUserDataAsJSON(): string {
  const data = {
    exportedAt: new Date().toISOString(),
    conversations: loadConversations(),
    settings: loadSettings(),
    profile: loadUserProfile(),
  };
  return JSON.stringify(data, null, 2);
}

export function purgeAllUserData(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.CONVERSATIONS);
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_ID);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.USER);
  } catch (e) {
    console.error('Failed to purge data:', e);
  }
}

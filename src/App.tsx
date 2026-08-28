/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Conversation, Message, UserSettings, UserProfile, WebCitation } from './types';
import {
  loadConversations,
  saveConversations,
  loadActiveConversationId,
  saveActiveConversationId,
  loadSettings,
  saveSettings,
  loadUserProfile,
  saveUserProfile,
  DEFAULT_SETTINGS,
  exportUserDataAsJSON,
  purgeAllUserData,
} from './lib/storage';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { SettingsModal } from './components/SettingsModal';
import { AuthModal } from './components/AuthModal';
import { ShareModal } from './components/ShareModal';
import { Sparkles } from 'lucide-react';

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>(() => loadConversations());
  const [activeId, setActiveId] = useState<string | null>(() => loadActiveConversationId());
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [user, setUser] = useState<UserProfile>(() => loadUserProfile());

  // UI Modals & Drawers
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [shareTargetConv, setShareTargetConv] = useState<Conversation | null>(null);

  // Web search state
  const [webSearchEnabled, setWebSearchEnabled] = useState<boolean>(settings.enableWebSearchDefault);

  // Streaming state
  const [isStreaming, setIsStreaming] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Save to storage on updates
  useEffect(() => {
    saveConversations(conversations);
  }, [conversations]);

  useEffect(() => {
    saveActiveConversationId(activeId);
  }, [activeId]);

  useEffect(() => {
    saveSettings(settings);
    // Apply theme to document element
    const root = document.documentElement;
    if (settings.theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
    }
  }, [settings]);

  useEffect(() => {
    saveUserProfile(user);
  }, [user]);

  // Current active conversation
  const activeConversation = conversations.find((c) => c.id === activeId) || null;

  // Auto-scroll to bottom on message update
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeConversation?.messages, isStreaming, isThinking]);

  // Create new conversation
  const handleNewConversation = () => {
    if (isStreaming) {
      handleStopStreaming();
    }
    setActiveId(null);
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  };

  // Switch conversation
  const handleSelectConversation = (id: string) => {
    if (isStreaming) {
      handleStopStreaming();
    }
    setActiveId(id);
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  };

  // Delete conversation
  const handleDeleteConversation = (id: string) => {
    const updated = conversations.filter((c) => c.id !== id);
    setConversations(updated);
    if (activeId === id) {
      setActiveId(updated.length > 0 ? updated[0].id : null);
    }
  };

  // Rename conversation
  const handleRenameConversation = (id: string, newTitle: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: newTitle, updatedAt: Date.now() } : c))
    );
  };

  // Clear all conversations
  const handleClearAllHistory = () => {
    setConversations([]);
    setActiveId(null);
  };

  // Purge all account data (2-click privacy requirement)
  const handlePurgeAllData = () => {
    purgeAllUserData();
    setConversations([]);
    setActiveId(null);
    setSettings(DEFAULT_SETTINGS);
    setUser(loadUserProfile());
  };

  // Export data as JSON file
  const handleExportData = () => {
    const json = exportUserDataAsJSON();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ia-nzerekore-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Stop active streaming
  const handleStopStreaming = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
    setIsThinking(false);

    // Finalize assistant message streaming flag
    if (activeId) {
      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id !== activeId) return conv;
          const msgs = [...conv.messages];
          const lastIndex = msgs.length - 1;
          if (lastIndex >= 0 && msgs[lastIndex].role === 'assistant') {
            msgs[lastIndex] = {
              ...msgs[lastIndex],
              isStreaming: false,
            };
          }
          return { ...conv, messages: msgs, updatedAt: Date.now() };
        })
      );
    }
  };

  // Fetch auto-generated title for first message
  const triggerAutoTitle = async (convId: string, firstText: string) => {
    try {
      const res = await fetch('/api/title', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstMessage: firstText }),
      });
      const data = await res.json();
      if (data?.title) {
        setConversations((prev) =>
          prev.map((c) => (c.id === convId ? { ...c, title: data.title } : c))
        );
      }
    } catch (e) {
      console.warn('Auto-title failed, keeping initial title:', e);
    }
  };

  // Send message
  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isStreaming) return;

    let targetConvId = activeId;
    let targetConv = conversations.find((c) => c.id === targetConvId);

    const userMessage: Message = {
      id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };

    const assistantPlaceholderId = 'msg_' + (Date.now() + 1) + '_' + Math.random().toString(36).substring(2, 7);
    const assistantPlaceholder: Message = {
      id: assistantPlaceholderId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      isStreaming: true,
      webSearchUsed: webSearchEnabled,
    };

    let isNewConv = false;

    if (!targetConv) {
      isNewConv = true;
      targetConvId = 'conv_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
      const newTitle = text.slice(0, 32) + (text.length > 32 ? '...' : '');
      const newConv: Conversation = {
        id: targetConvId,
        title: newTitle,
        messages: [userMessage, assistantPlaceholder],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setConversations((prev) => [newConv, ...prev]);
      setActiveId(targetConvId);
      triggerAutoTitle(targetConvId, text);
    } else {
      // Append to existing
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== targetConvId) return c;
          return {
            ...c,
            messages: [...c.messages, userMessage, assistantPlaceholder],
            updatedAt: Date.now(),
          };
        })
      );
    }

    setIsStreaming(true);
    setIsThinking(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      // Gather conversational history to send
      const previousMessages = targetConv ? targetConv.messages : [];
      const messagesPayload = [...previousMessages, userMessage].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messagesPayload,
          enableWebSearch: webSearchEnabled,
          language: settings.language,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Erreur réseau (${response.status}) : Impossible de joindre l'assistant.`);
      }

      if (!response.body) {
        throw new Error('Le flux de réponse est vide.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let accumulatedContent = '';
      let accumulatedCitations: WebCitation[] = [];

      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6).trim();
            if (!dataStr) continue;

            if (dataStr === '[DONE]') {
              break;
            }

            try {
              const parsed = JSON.parse(dataStr);

              if (parsed.error) {
                throw new Error(parsed.error);
              }

              if (parsed.text) {
                accumulatedContent += parsed.text;
                setIsThinking(false);
              }

              if (parsed.citations && Array.isArray(parsed.citations)) {
                accumulatedCitations = parsed.citations;
              }

              // Update in state
              setConversations((prev) =>
                prev.map((c) => {
                  if (c.id !== targetConvId) return c;
                  const updatedMsgs = [...c.messages];
                  const idx = updatedMsgs.findIndex((m) => m.id === assistantPlaceholderId);
                  if (idx !== -1) {
                    updatedMsgs[idx] = {
                      ...updatedMsgs[idx],
                      content: accumulatedContent,
                      citations: accumulatedCitations.length > 0 ? accumulatedCitations : undefined,
                      isStreaming: !parsed.done,
                      webSearchUsed: webSearchEnabled,
                    };
                  }
                  return { ...c, messages: updatedMsgs, updatedAt: Date.now() };
                })
              );

              if (parsed.done) {
                break;
              }
            } catch (err: any) {
              if (err.name !== 'AbortError') {
                console.warn('Failed to parse SSE line:', line, err);
              }
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Chat error:', err);
        setConversations((prev) =>
          prev.map((c) => {
            if (c.id !== targetConvId) return c;
            const updatedMsgs = [...c.messages];
            const idx = updatedMsgs.findIndex((m) => m.id === assistantPlaceholderId);
            if (idx !== -1) {
              updatedMsgs[idx] = {
                ...updatedMsgs[idx],
                content:
                  err.message ||
                  "Une erreur s'est produite lors de la génération. Veuillez vérifier votre connexion et réessayer.",
                isError: true,
                isStreaming: false,
              };
            }
            return { ...c, messages: updatedMsgs, updatedAt: Date.now() };
          })
        );
      }
    } finally {
      setIsStreaming(false);
      setIsThinking(false);
      abortControllerRef.current = null;
    }
  };

  // Regenerate message
  const handleRegenerate = (messageId: string) => {
    if (!activeConversation || isStreaming) return;
    const msgIndex = activeConversation.messages.findIndex((m) => m.id === messageId);
    if (msgIndex === -1) return;

    // Find previous user prompt
    let previousUserPrompt = '';
    for (let i = msgIndex - 1; i >= 0; i--) {
      if (activeConversation.messages[i].role === 'user') {
        previousUserPrompt = activeConversation.messages[i].content;
        break;
      }
    }

    if (!previousUserPrompt) return;

    // Remove this assistant message and forward
    const trimmedMessages = activeConversation.messages.slice(0, msgIndex);
    setConversations((prev) =>
      prev.map((c) => (c.id === activeId ? { ...c, messages: trimmedMessages } : c))
    );

    handleSendMessage(previousUserPrompt);
  };

  return (
    <div className={`h-full w-full flex flex-col ${settings.theme === 'light' ? 'bg-neutral-100 text-neutral-900' : 'bg-neutral-950 text-neutral-100'}`}>
      {/* Top Header */}
      <Header
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        onNewChat={handleNewConversation}
        onOpenSettings={() => setIsSettingsOpen(true)}
        webSearchEnabled={webSearchEnabled}
        onToggleWebSearch={() => setWebSearchEnabled(!webSearchEnabled)}
        currentTheme={settings.theme}
        onToggleTheme={() =>
          setSettings((prev) => ({
            ...prev,
            theme: prev.theme === 'light' ? 'dark' : 'light',
          }))
        }
        activeConversationTitle={activeConversation?.title}
        dataSaver={settings.dataSaver}
      />

      {/* Main Workspace: Sidebar + Chat Area */}
      <div className="flex-1 flex min-h-0 relative overflow-hidden">
        {/* Responsive Sidebar / Drawer */}
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          conversations={conversations}
          activeId={activeId}
          onSelectConversation={handleSelectConversation}
          onNewConversation={handleNewConversation}
          onDeleteConversation={handleDeleteConversation}
          onRenameConversation={handleRenameConversation}
          onOpenSettings={() => setIsSettingsOpen(true)}
          user={user}
          onOpenAuth={() => setIsAuthOpen(true)}
          onExportData={handleExportData}
        />

        {/* Chat / Welcome viewport */}
        <main className="flex-1 flex flex-col min-w-0 h-full relative">
          {/* Messages Viewport */}
          <div className="flex-1 overflow-y-auto px-2 sm:px-4 py-4 space-y-2">
            {!activeConversation || activeConversation.messages.length === 0 ? (
              <WelcomeScreen onSelectPrompt={handleSendMessage} />
            ) : (
              <div className="max-w-4xl mx-auto space-y-1">
                {activeConversation.messages.map((msg, index) => (
                  <ChatMessage
                    key={msg.id}
                    message={msg}
                    textSize={settings.textSize}
                    onRegenerate={handleRegenerate}
                    onShareMessage={(content) => {
                      setShareTargetConv(activeConversation);
                    }}
                    isLastAssistant={
                      msg.role === 'assistant' &&
                      index === activeConversation.messages.length - 1
                    }
                  />
                ))}

                {/* Thinking Indicator (Phase 1 spec: "IA-N'ZEREKORE réfléchit…") */}
                {isThinking && (
                  <div className="flex items-center space-x-2 px-6 py-3 text-neutral-400 text-xs sm:text-sm animate-pulse">
                    <div className="w-5 h-5 rounded-lg bg-blue-600/20 text-cyan-400 flex items-center justify-center">
                      <Sparkles className="w-3.5 h-3.5 animate-spin" />
                    </div>
                    <span className="font-medium text-cyan-300">
                      IA-N'ZEREKORE réfléchit…
                    </span>
                  </div>
                )}

                <div ref={chatBottomRef} className="h-4" />
              </div>
            )}
          </div>

          {/* Sticky Bottom Chat Input */}
          <div className="shrink-0 bg-gradient-to-t from-neutral-950 via-neutral-950/95 to-transparent pt-2">
            <ChatInput
              onSendMessage={handleSendMessage}
              onStopStreaming={handleStopStreaming}
              isStreaming={isStreaming}
              webSearchEnabled={webSearchEnabled}
              onToggleWebSearch={() => setWebSearchEnabled(!webSearchEnabled)}
            />
          </div>
        </main>
      </div>

      {/* Modals */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={(newVals) => setSettings((prev) => ({ ...prev, ...newVals }))}
        onExportData={handleExportData}
        onClearHistory={handleClearAllHistory}
        onPurgeAccountData={handlePurgeAllData}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        currentUser={user}
        onSaveUser={(updatedUser) => setUser(updatedUser)}
      />

      <ShareModal
        isOpen={!!shareTargetConv}
        onClose={() => setShareTargetConv(null)}
        conversation={shareTargetConv}
      />
    </div>
  );
}

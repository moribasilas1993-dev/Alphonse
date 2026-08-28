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
        onClose={() => setShareTargetConv(null)}   );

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
        onClose={() => setShareTargetConv(null)}   );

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
  process.exit(1);
});

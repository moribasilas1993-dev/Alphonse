import React from 'react';
import { Menu, Plus, Globe, Settings, Moon, Sun, Sparkles, Wifi } from 'lucide-react';
import { ThemeMode, TextSize } from '../types';

interface HeaderProps {
  onToggleSidebar: () => void;
  onNewChat: () => void;
  onOpenSettings: () => void;
  webSearchEnabled: boolean;
  onToggleWebSearch: () => void;
  currentTheme: ThemeMode;
  onToggleTheme: () => void;
  activeConversationTitle?: string;
  dataSaver: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleSidebar,
  onNewChat,
  onOpenSettings,
  webSearchEnabled,
  onToggleWebSearch,
  currentTheme,
  onToggleTheme,
  activeConversationTitle,
  dataSaver,
}) => {
  return (
    <header className="h-14 border-b border-neutral-800 bg-neutral-900/90 backdrop-blur-md px-3 md:px-5 flex items-center justify-between sticky top-0 z-20 shrink-0 select-none">
      {/* Left section: Sidebar toggle & Brand */}
      <div className="flex items-center space-x-2.5 min-w-0">
        <button
          id="btn-toggle-sidebar"
          onClick={onToggleSidebar}
          aria-label="Ouvrir le menu de navigation"
          className="p-2 rounded-lg text-neutral-300 hover:text-white hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-700 via-blue-600 to-cyan-400 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
            <Sparkles className="w-4 h-4 text-cyan-200" />
          </div>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center space-x-1.5">
              <span className="font-bold text-sm md:text-base tracking-tight text-white truncate">
                IA-N'ZEREKORE
              </span>
              <span className="hidden sm:inline-block text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-blue-900/60 text-blue-300 border border-blue-700/50">
                Guinée IA
              </span>
            </div>
            {activeConversationTitle && (
              <span className="text-xs text-neutral-400 truncate max-w-[140px] sm:max-w-[240px] md:max-w-[320px]">
                {activeConversationTitle}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right section: Action toggles */}
      <div className="flex items-center space-x-1 sm:space-x-2 shrink-0">
        {/* Network & Data saver badge */}
        {dataSaver && (
          <div className="hidden lg:flex items-center space-x-1 text-[11px] px-2 py-1 rounded-full bg-emerald-950/60 text-emerald-300 border border-emerald-800/40">
            <Wifi className="w-3 h-3 text-emerald-400" />
            <span>Mode 3G léger</span>
          </div>
        )}

        {/* Web Search Toggle */}
        <button
          id="btn-header-websearch"
          onClick={onToggleWebSearch}
          title={webSearchEnabled ? 'Recherche Web active (Google)' : 'Activer la recherche sur Internet'}
          className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
            webSearchEnabled
              ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 shadow-sm shadow-cyan-500/10'
              : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800 border border-transparent'
          }`}
        >
          <Globe className={`w-3.5 h-3.5 ${webSearchEnabled ? 'text-cyan-400 animate-pulse' : ''}`} />
          <span className="hidden sm:inline">{webSearchEnabled ? 'Web Actif' : 'Web'}</span>
        </button>

        {/* New Chat Button */}
        <button
          id="btn-header-new-chat"
          onClick={onNewChat}
          aria-label="Nouvelle discussion"
          className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Nouveau</span>
        </button>

        {/* Theme Toggle */}
        <button
          id="btn-header-theme"
          onClick={onToggleTheme}
          aria-label="Changer de thème"
          className="p-2 rounded-lg text-neutral-300 hover:text-white hover:bg-neutral-800 transition-colors"
        >
          {currentTheme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-300" />}
        </button>

        {/* Settings Button */}
        <button
          id="btn-header-settings"
          onClick={onOpenSettings}
          aria-label="Ouvrir les paramètres"
          className="p-2 rounded-lg text-neutral-300 hover:text-white hover:bg-neutral-800 transition-colors"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};

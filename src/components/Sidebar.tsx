import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  MessageSquare,
  Trash2,
  Settings,
  X,
  Sparkles,
  Shield,
  Download,
  Share2,
  Check,
  Edit2,
} from 'lucide-react';
import { Conversation, UserProfile } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  conversations: Conversation[];
  activeId: string | null;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onDeleteConversation: (id: string) => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  onOpenSettings: () => void;
  user: UserProfile;
  onOpenAuth: () => void;
  onExportData: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  conversations,
  activeId,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  onRenameConversation,
  onOpenSettings,
  user,
  onOpenAuth,
  onExportData,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Filter conversations by search term
  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return conversations;
    const query = searchQuery.toLowerCase();
    return conversations.filter(
      (c) =>
        c.title.toLowerCase().includes(query) ||
        c.messages.some((m) => m.content.toLowerCase().includes(query))
    );
  }, [conversations, searchQuery]);

  // Group conversations by date
  const groupedConversations = useMemo(() => {
    const today: Conversation[] = [];
    const yesterday: Conversation[] = [];
    const lastWeek: Conversation[] = [];
    const older: Conversation[] = [];

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const yesterdayStart = todayStart - 86400000;
    const lastWeekStart = todayStart - 86400000 * 7;

    filteredConversations.forEach((conv) => {
      const time = conv.updatedAt || conv.createdAt;
      if (time >= todayStart) {
        today.push(conv);
      } else if (time >= yesterdayStart) {
        yesterday.push(conv);
      } else if (time >= lastWeekStart) {
        lastWeek.push(conv);
      } else {
        older.push(conv);
      }
    });

    return { today, yesterday, lastWeek, older };
  }, [filteredConversations]);

  const handleStartRename = (conv: Conversation, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(conv.id);
    setEditTitle(conv.title);
  };

  const handleSaveRename = (id: string, e: React.MouseEvent | React.FormEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (editTitle.trim()) {
      onRenameConversation(id, editTitle.trim());
    }
    setEditingId(null);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (deleteConfirmId === id) {
      onDeleteConversation(id);
      setDeleteConfirmId(null);
    } else {
      setDeleteConfirmId(id);
      setTimeout(() => setDeleteConfirmId(null), 3500);
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-30 lg:hidden transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-40 w-72 sm:w-80 bg-neutral-950 border-r border-neutral-800 flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top Header & Logo */}
        <div className="p-4 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-700 to-cyan-400 flex items-center justify-center text-white shadow-md shadow-blue-600/30">
              <Sparkles className="w-4 h-4 text-cyan-100" />
            </div>
            <div>
              <div className="font-bold text-sm text-white tracking-wide">IA-N'ZEREKORE</div>
              <div className="text-[10px] text-neutral-400">Assistant IA de Guinée</div>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Fermer le menu"
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action: New Chat Button */}
        <div className="p-3">
          <button
            id="btn-sidebar-new-chat"
            onClick={() => {
              onNewConversation();
              if (window.innerWidth < 1024) onClose();
            }}
            className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm shadow-md shadow-blue-600/20 hover:shadow-blue-600/30 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle discussion</span>
          </button>
        </div>

        {/* Search input in history */}
        <div className="px-3 pb-2">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-2.5 pointer-events-none" />
            <input
              id="input-history-search"
              type="text"
              placeholder="Rechercher dans l'historique..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2 text-neutral-400 hover:text-white text-xs"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Conversation List / Groups */}
        <div className="flex-1 overflow-y-auto px-2 space-y-4 py-2">
          {conversations.length === 0 ? (
            <div className="px-4 py-8 text-center text-neutral-500 text-xs">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p>Aucune conversation enregistrée.</p>
              <p className="mt-1 text-neutral-600">Posez une question pour commencer.</p>
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="px-4 py-6 text-center text-neutral-500 text-xs">
              <p>Aucun résultat pour « {searchQuery} »</p>
            </div>
          ) : (
            <>
              {groupedConversations.today.length > 0 && (
                <div>
                  <div className="px-2 pb-1 text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
                    Aujourd'hui
                  </div>
                  <div className="space-y-0.5">
                    {groupedConversations.today.map((conv) => (
                      <ConversationItem
                        key={conv.id}
                        conv={conv}
                        isActive={conv.id === activeId}
                        isEditing={editingId === conv.id}
                        editTitle={editTitle}
                        isConfirmingDelete={deleteConfirmId === conv.id}
                        onSelect={() => {
                          onSelectConversation(conv.id);
                          if (window.innerWidth < 1024) onClose();
                        }}
                        onStartRename={(e) => handleStartRename(conv, e)}
                        onSaveRename={(e) => handleSaveRename(conv.id, e)}
                        onEditTitleChange={setEditTitle}
                        onDelete={(e) => handleDelete(conv.id, e)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {groupedConversations.yesterday.length > 0 && (
                <div>
                  <div className="px-2 pb-1 text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
                    Hier
                  </div>
                  <div className="space-y-0.5">
                    {groupedConversations.yesterday.map((conv) => (
                      <ConversationItem
                        key={conv.id}
                        conv={conv}
                        isActive={conv.id === activeId}
                        isEditing={editingId === conv.id}
                        editTitle={editTitle}
                        isConfirmingDelete={deleteConfirmId === conv.id}
                        onSelect={() => {
                          onSelectConversation(conv.id);
                          if (window.innerWidth < 1024) onClose();
                        }}
                        onStartRename={(e) => handleStartRename(conv, e)}
                        onSaveRename={(e) => handleSaveRename(conv.id, e)}
                        onEditTitleChange={setEditTitle}
                        onDelete={(e) => handleDelete(conv.id, e)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {groupedConversations.lastWeek.length > 0 && (
                <div>
                  <div className="px-2 pb-1 text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
                    7 derniers jours
                  </div>
                  <div className="space-y-0.5">
                    {groupedConversations.lastWeek.map((conv) => (
                      <ConversationItem
                        key={conv.id}
                        conv={conv}
                        isActive={conv.id === activeId}
                        isEditing={editingId === conv.id}
                        editTitle={editTitle}
                        isConfirmingDelete={deleteConfirmId === conv.id}
                        onSelect={() => {
                          onSelectConversation(conv.id);
                          if (window.innerWidth < 1024) onClose();
                        }}
                        onStartRename={(e) => handleStartRename(conv, e)}
                        onSaveRename={(e) => handleSaveRename(conv.id, e)}
                        onEditTitleChange={setEditTitle}
                        onDelete={(e) => handleDelete(conv.id, e)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {groupedConversations.older.length > 0 && (
                <div>
                  <div className="px-2 pb-1 text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
                    Plus ancien
                  </div>
                  <div className="space-y-0.5">
                    {groupedConversations.older.map((conv) => (
                      <ConversationItem
                        key={conv.id}
                        conv={conv}
                        isActive={conv.id === activeId}
                        isEditing={editingId === conv.id}
                        editTitle={editTitle}
                        isConfirmingDelete={deleteConfirmId === conv.id}
                        onSelect={() => {
                          onSelectConversation(conv.id);
                          if (window.innerWidth < 1024) onClose();
                        }}
                        onStartRename={(e) => handleStartRename(conv, e)}
                        onSaveRename={(e) => handleSaveRename(conv.id, e)}
                        onEditTitleChange={setEditTitle}
                        onDelete={(e) => handleDelete(conv.id, e)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Bottom User & Settings Bar */}
        <div className="p-3 border-t border-neutral-800 bg-neutral-900/50 space-y-2">
          {/* User Status / Account */}
          <div
            onClick={onOpenAuth}
            className="flex items-center justify-between p-2 rounded-lg hover:bg-neutral-800 cursor-pointer transition-colors"
          >
            <div className="flex items-center space-x-2 min-w-0">
              <div className="w-7 h-7 rounded-full bg-blue-900/70 border border-blue-600/40 text-blue-300 flex items-center justify-center text-xs font-semibold shrink-0">
                {user.isAnonymous ? '👤' : user.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-medium text-neutral-200 truncate">{user.name}</div>
                <div className="text-[10px] text-neutral-400">
                  {user.isAnonymous ? 'Session locale (anonyme)' : user.email || 'Compte vérifié'}
                </div>
              </div>
            </div>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-400">
              {user.isAnonymous ? 'Connexion' : 'Profil'}
            </span>
          </div>

          {/* Settings & Export Buttons */}
          <div className="flex items-center space-x-1">
            <button
              id="btn-sidebar-settings"
              onClick={onOpenSettings}
              className="flex-1 flex items-center justify-center space-x-1.5 py-1.5 px-2 rounded-lg text-xs text-neutral-300 hover:text-white hover:bg-neutral-800 transition-colors"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Paramètres</span>
            </button>
            <button
              id="btn-sidebar-export"
              onClick={onExportData}
              title="Exporter les conversations en JSON"
              className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

interface ConversationItemProps {
  conv: Conversation;
  isActive: boolean;
  isEditing: boolean;
  editTitle: string;
  isConfirmingDelete: boolean;
  onSelect: () => void;
  onStartRename: (e: React.MouseEvent) => void;
  onSaveRename: (e: React.MouseEvent | React.FormEvent) => void;
  onEditTitleChange: (val: string) => void;
  onDelete: (e: React.MouseEvent) => void;
}

const ConversationItem: React.FC<ConversationItemProps> = ({
  conv,
  isActive,
  isEditing,
  editTitle,
  isConfirmingDelete,
  onSelect,
  onStartRename,
  onSaveRename,
  onEditTitleChange,
  onDelete,
}) => {
  return (
    <div
      onClick={onSelect}
      className={`group relative flex items-center justify-between px-3 py-2 rounded-lg text-xs cursor-pointer transition-all ${
        isActive
          ? 'bg-blue-600/20 text-blue-300 font-medium border border-blue-500/30'
          : 'text-neutral-300 hover:bg-neutral-900 hover:text-white border border-transparent'
      }`}
    >
      <div className="flex items-center space-x-2 min-w-0 flex-1 pr-2">
        <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-blue-400' : 'text-neutral-500'}`} />
        {isEditing ? (
          <form onSubmit={onSaveRename} className="flex-1 flex items-center space-x-1" onClick={(e) => e.stopPropagation()}>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => onEditTitleChange(e.target.value)}
              autoFocus
              className="w-full bg-neutral-950 px-1.5 py-0.5 rounded text-xs border border-blue-500 text-white focus:outline-none"
            />
            <button type="submit" className="p-0.5 text-emerald-400 hover:text-emerald-300">
              <Check className="w-3 h-3" />
            </button>
          </form>
        ) : (
          <span className="truncate">{conv.title || 'Nouvelle discussion'}</span>
        )}
      </div>

      {/* Action Buttons */}
      {!isEditing && (
        <div className="flex items-center space-x-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={onStartRename}
            title="Renommer"
            className="p-1 rounded text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800"
          >
            <Edit2 className="w-3 h-3" />
          </button>
          <button
            onClick={onDelete}
            title={isConfirmingDelete ? 'Confirmer la suppression' : 'Supprimer'}
            className={`p-1 rounded transition-colors ${
              isConfirmingDelete
                ? 'bg-red-950 text-red-400 border border-red-800'
                : 'text-neutral-400 hover:text-red-400 hover:bg-neutral-800'
            }`}
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
};

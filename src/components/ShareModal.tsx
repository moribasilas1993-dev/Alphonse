import React, { useState } from 'react';
import { X, Copy, Check, Share2, FileText, Download } from 'lucide-react';
import { Conversation } from '../types';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  conversation: Conversation | null;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  conversation,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !conversation) return null;

  const generateMarkdown = () => {
    let md = `# ${conversation.title || 'Discussion IA-N\'ZEREKORE'}\n\n`;
    md += `*Date : ${new Date(conversation.createdAt).toLocaleDateString('fr-FR')}*\n\n---\n\n`;

    conversation.messages.forEach((msg) => {
      const sender = msg.role === 'user' ? '👤 **Utilisateur**' : '🤖 **IA-N\'ZEREKORE**';
      md += `${sender} : \n\n${msg.content}\n\n`;
      if (msg.citations && msg.citations.length > 0) {
        md += `*Sources :*\n`;
        msg.citations.forEach((c) => {
          md += `- [${c.title}](${c.url})\n`;
        });
        md += '\n';
      }
      md += '---\n\n';
    });

    return md;
  };

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(generateMarkdown());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadFile = () => {
    const text = generateMarkdown();
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${conversation.title.replace(/\s+/g, '_') || 'discussion'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div className="bg-neutral-900 border border-neutral-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Share2 className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-bold text-white tracking-wide">Partager la conversation</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white truncate">{conversation.title}</h3>
            <p className="text-xs text-neutral-400 mt-1">
              {conversation.messages.length} message(s) échangés dans cette discussion.
            </p>
          </div>

          <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 max-h-48 overflow-y-auto font-mono text-xs text-neutral-300 whitespace-pre-wrap">
            {generateMarkdown().slice(0, 500)}...
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={handleCopyMarkdown}
              className="flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Texte copié !' : 'Copier en texte'}</span>
            </button>

            <button
              onClick={handleDownloadFile}
              className="flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-medium text-xs border border-neutral-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Télécharger (.md)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

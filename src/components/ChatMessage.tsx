import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Copy,
  Check,
  RotateCcw,
  Volume2,
  VolumeX,
  Share2,
  ExternalLink,
  Sparkles,
  AlertTriangle,
  Globe,
  User,
} from 'lucide-react';
import { Message, TextSize } from '../types';
import { TextToSpeechManager } from '../lib/audio';

interface ChatMessageProps {
  message: Message;
  textSize: TextSize;
  onRegenerate?: (messageId: string) => void;
  onShareMessage?: (content: string) => void;
  isLastAssistant?: boolean;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  textSize,
  onRegenerate,
  onShareMessage,
  isLastAssistant,
}) => {
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copyCodeSuccess, setCopyCodeSuccess] = useState<string | null>(null);

  const isUser = message.role === 'user';

  const getTextSizeClass = () => {
    switch (textSize) {
      case 'large':
        return 'text-base sm:text-lg';
      case 'xlarge':
        return 'text-lg sm:text-xl';
      case 'normal':
      default:
        return 'text-sm sm:text-base';
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyCode = (codeText: string) => {
    navigator.clipboard.writeText(codeText);
    setCopyCodeSuccess(codeText);
    setTimeout(() => setCopyCodeSuccess(null), 2000);
  };

  const handleToggleSpeak = () => {
    if (isSpeaking) {
      TextToSpeechManager.stop();
      setIsSpeaking(false);
    } else {
      TextToSpeechManager.speak(message.content, message.id, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
    }
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div
      className={`w-full py-3 px-3 sm:px-4 transition-colors ${
        isUser ? 'flex justify-end' : 'flex justify-start'
      }`}
    >
      <div
        className={`flex items-start space-x-2.5 sm:space-x-3.5 max-w-[92%] sm:max-w-[85%] md:max-w-[78%] ${
          isUser ? 'flex-row-reverse space-x-reverse' : 'flex-row'
        }`}
      >
        {/* Avatar */}
        <div className="shrink-0 mt-1">
          {isUser ? (
            <div className="w-8 h-8 rounded-full bg-neutral-800 border border-neutral-700 text-neutral-300 flex items-center justify-center text-xs font-semibold shadow-xs">
              <User className="w-4 h-4 text-neutral-300" />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-700 via-blue-600 to-cyan-400 p-[1.5px] shadow-md shadow-blue-600/20">
              <div className="w-full h-full bg-neutral-950 rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-cyan-300" />
              </div>
            </div>
          )}
        </div>

        {/* Message Content Bubble */}
        <div className="flex-1 min-w-0">
          {/* Header info (Name & Time) */}
          <div
            className={`flex items-center space-x-2 mb-1 text-[11px] ${
              isUser ? 'justify-end text-neutral-400' : 'justify-start text-neutral-400'
            }`}
          >
            <span className="font-semibold text-neutral-300">
              {isUser ? 'Vous' : "IA-N'ZEREKORE"}
            </span>
            <span>•</span>
            <span>{formatTimestamp(message.timestamp)}</span>
            {message.webSearchUsed && (
              <span className="inline-flex items-center space-x-1 px-1.5 py-0.2 rounded bg-cyan-950/80 text-cyan-300 text-[10px] border border-cyan-800/40">
                <Globe className="w-2.5 h-2.5" />
                <span>Recherche Web</span>
              </span>
            )}
          </div>

          {/* Bubble body */}
          <div
            className={`rounded-2xl p-4 sm:p-4.5 ${getTextSizeClass()} ${
              isUser
                ? 'bg-blue-600 text-white rounded-tr-none shadow-md shadow-blue-600/15'
                : 'bg-neutral-900 border border-neutral-800 text-neutral-100 rounded-tl-none shadow-sm'
            }`}
          >
            {message.isError ? (
              <div className="flex items-start space-x-2.5 text-red-300 bg-red-950/40 p-3 rounded-xl border border-red-800/50">
                <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div className="flex-1 text-xs sm:text-sm">
                  <p className="font-semibold">Une difficulté technique est survenue</p>
                  <p className="mt-1 text-red-300/80">{message.content}</p>
                  {onRegenerate && (
                    <button
                      onClick={() => onRegenerate(message.id)}
                      className="mt-2 inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-red-900/60 hover:bg-red-800/80 text-white text-xs font-medium border border-red-700 transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Réessayer</span>
                    </button>
                  )}
                </div>
              </div>
            ) : isUser ? (
              <div className="whitespace-pre-wrap break-words">{message.content}</div>
            ) : (
              <div className="prose-chat break-words">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ node, inline, className, children, ...props }: any) {
                      const match = /language-(\w+)/.exec(className || '');
                      const codeString = String(children).replace(/\n$/, '');

                      return !inline ? (
                        <div className="relative my-3 rounded-xl overflow-hidden border border-neutral-700/80 bg-neutral-950">
                          <div className="flex items-center justify-between px-3 py-1.5 bg-neutral-900 border-b border-neutral-800 text-xs text-neutral-400">
                            <span className="font-mono">{match ? match[1] : 'code'}</span>
                            <button
                              onClick={() => handleCopyCode(codeString)}
                              className="flex items-center space-x-1 hover:text-white transition-colors"
                              title="Copier le code"
                            >
                              {copyCodeSuccess === codeString ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-400" />
                                  <span className="text-[11px] text-emerald-400">Copié</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span className="text-[11px]">Copier</span>
                                </>
                              )}
                            </button>
                          </div>
                          <div className="p-3 overflow-x-auto text-xs sm:text-sm font-mono text-cyan-200">
                            <code>{children}</code>
                          </div>
                        </div>
                      ) : (
                        <code className="bg-neutral-800 px-1.5 py-0.5 rounded text-cyan-300 font-mono text-xs" {...props}>
                          {children}
                        </code>
                      );
                    },
                  }}
                >
                  {message.content}
                </ReactMarkdown>

                {message.isStreaming && (
                  <span className="inline-block w-2 h-4 ml-1 bg-cyan-400 animate-pulse align-middle" />
                )}
              </div>
            )}

            {/* Citations and Web Sources box */}
            {message.citations && message.citations.length > 0 && (
              <div className="mt-4 pt-3 border-t border-neutral-800">
                <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-2 flex items-center space-x-1">
                  <Globe className="w-3 h-3 text-cyan-400" />
                  <span>Sources & Références Web :</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {message.citations.map((cite, idx) => (
                    <a
                      key={idx}
                      href={cite.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-2 rounded-lg bg-neutral-950/80 border border-neutral-800 hover:border-cyan-500/40 text-neutral-300 hover:text-white text-xs transition-colors group"
                    >
                      <div className="flex items-center space-x-2 min-w-0 pr-2">
                        <span className="w-4 h-4 rounded-full bg-cyan-950 text-cyan-400 flex items-center justify-center text-[10px] font-bold shrink-0">
                          {idx + 1}
                        </span>
                        <span className="truncate font-medium group-hover:text-cyan-300">
                          {cite.title || cite.url}
                        </span>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-neutral-500 group-hover:text-cyan-400 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Toolbar for AI responses */}
          {!isUser && !message.isError && (
            <div className="flex items-center space-x-1 mt-1.5 px-1 text-neutral-400">
              <button
                onClick={handleCopy}
                title="Copier la réponse"
                className="flex items-center space-x-1 p-1.5 rounded-md hover:bg-neutral-800 hover:text-neutral-200 text-xs transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-[11px] text-emerald-400">Copié</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline text-[11px]">Copier</span>
                  </>
                )}
              </button>

              <button
                onClick={handleToggleSpeak}
                title={isSpeaking ? 'Arrêter la lecture' : 'Écouter la réponse (Voix)'}
                className={`flex items-center space-x-1 p-1.5 rounded-md text-xs transition-colors ${
                  isSpeaking
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                    : 'hover:bg-neutral-800 hover:text-neutral-200'
                }`}
              >
                {isSpeaking ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
                    <span className="text-[11px] text-cyan-400">Stop</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline text-[11px]">Écouter</span>
                  </>
                )}
              </button>

              {onRegenerate && isLastAssistant && (
                <button
                  onClick={() => onRegenerate(message.id)}
                  title="Régénérer cette réponse"
                  className="flex items-center space-x-1 p-1.5 rounded-md hover:bg-neutral-800 hover:text-neutral-200 text-xs transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline text-[11px]">Régénérer</span>
                </button>
              )}

              {onShareMessage && (
                <button
                  onClick={() => onShareMessage(message.content)}
                  title="Partager cette réponse"
                  className="flex items-center space-x-1 p-1.5 rounded-md hover:bg-neutral-800 hover:text-neutral-200 text-xs transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline text-[11px]">Partager</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

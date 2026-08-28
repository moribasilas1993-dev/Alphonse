import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Square,
  Mic,
  MicOff,
  Paperclip,
  Globe,
  Sparkles,
  Info,
} from 'lucide-react';
import { createSpeechRecognizer } from '../lib/audio';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  onStopStreaming?: () => void;
  isStreaming: boolean;
  webSearchEnabled: boolean;
  onToggleWebSearch: () => void;
  disabled?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  onStopStreaming,
  isStreaming,
  webSearchEnabled,
  onToggleWebSearch,
  disabled,
}) => {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [listeningFeedback, setListeningFeedback] = useState<string | null>(null);
  const [showAttachmentTooltip, setShowAttachmentTooltip] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognizerRef = useRef<any>(null);

  // Auto-resize textarea height
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [input]);

  // Initialize speech recognition
  useEffect(() => {
    recognizerRef.current = createSpeechRecognizer({
      onStart: () => {
        setIsListening(true);
        setListeningFeedback('Je vous écoute...');
      },
      onResult: (transcript) => {
        setInput(transcript);
      },
      onError: (err) => {
        setIsListening(false);
        setListeningFeedback(err);
        setTimeout(() => setListeningFeedback(null), 3000);
      },
      onEnd: () => {
        setIsListening(false);
        setTimeout(() => setListeningFeedback(null), 1500);
      },
    });

    return () => {
      try {
        recognizerRef.current?.stop();
      } catch {}
    };
  }, []);

  const handleToggleMic = () => {
    if (isListening) {
      recognizerRef.current?.stop();
      setIsListening(false);
    } else {
      if (!recognizerRef.current?.isSupported) {
        setListeningFeedback("La reconnaissance vocale n'est pas supportée sur ce navigateur.");
        setTimeout(() => setListeningFeedback(null), 3000);
        return;
      }
      recognizerRef.current?.start();
    }
  };

  const handleSend = () => {
    if (!input.trim() || isStreaming || disabled) return;
    if (isListening) {
      recognizerRef.current?.stop();
      setIsListening(false);
    }
    onSendMessage(input.trim());
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-4 pb-3 sm:pb-4 pt-1">
      {/* Listening State Banner (Phase 2 feature) */}
      {listeningFeedback && (
        <div className="mb-2 px-3 py-1.5 rounded-xl bg-blue-950/80 border border-blue-800/60 text-blue-300 text-xs flex items-center justify-between animate-fadeIn shadow-sm">
          <div className="flex items-center space-x-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500"></span>
            </span>
            <span className="font-medium">{listeningFeedback}</span>
          </div>
          <button
            onClick={() => {
              recognizerRef.current?.stop();
              setIsListening(false);
              setListeningFeedback(null);
            }}
            className="text-neutral-400 hover:text-white text-xs underline"
          >
            Arrêter
          </button>
        </div>
      )}

      {/* Main Input Box */}
      <div className="relative rounded-2xl bg-neutral-900 border border-neutral-800 focus-within:border-blue-500/70 focus-within:ring-1 focus-within:ring-blue-500/30 transition-all shadow-lg shadow-black/30">
        {/* Text Area */}
        <textarea
          id="chat-textarea-input"
          ref={textareaRef}
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder="Posez votre question à IA-N'ZEREKORE…"
          className="w-full bg-transparent px-4 pt-3.5 pb-2.5 text-sm sm:text-base text-neutral-100 placeholder-neutral-500 resize-none focus:outline-none max-h-44 min-h-[48px]"
        />

        {/* Bottom Toolbar inside Input Box */}
        <div className="flex items-center justify-between px-3 pb-2.5 pt-1 border-t border-neutral-800/40">
          {/* Left tools: Web search toggle, Attachment (Coming soon) */}
          <div className="flex items-center space-x-1.5">
            {/* Web Search Button */}
            <button
              id="btn-toggle-websearch-input"
              type="button"
              onClick={onToggleWebSearch}
              title={webSearchEnabled ? 'Recherche Web activée' : 'Activer la recherche sur Internet'}
              className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                webSearchEnabled
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-xs'
                  : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800'
              }`}
            >
              <Globe className={`w-3.5 h-3.5 ${webSearchEnabled ? 'text-cyan-400' : ''}`} />
              <span className="text-[11px]">Recherche Web</span>
            </button>

            {/* Paperclip Attachment button (Phase 1 spec: disabled with 'Bientôt' badge) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowAttachmentTooltip(!showAttachmentTooltip)}
                onMouseEnter={() => setShowAttachmentTooltip(true)}
                onMouseLeave={() => setShowAttachmentTooltip(false)}
                title="Joindre un fichier (Bientôt)"
                className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-300 hover:bg-neutral-800 transition-colors flex items-center space-x-1"
              >
                <Paperclip className="w-4 h-4" />
                <span className="text-[9px] uppercase font-bold px-1.5 py-0.2 rounded bg-neutral-800 text-cyan-400 border border-neutral-700">
                  Bientôt
                </span>
              </button>

              {showAttachmentTooltip && (
                <div className="absolute bottom-full left-0 mb-2 w-48 p-2 rounded-lg bg-neutral-950 border border-neutral-800 text-[11px] text-neutral-300 shadow-xl z-20 pointer-events-none">
                  L'analyse de documents PDF et photos arrivera en Phase 3.
                </div>
              )}
            </div>
          </div>

          {/* Right tools: Microphone & Send/Stop button */}
          <div className="flex items-center space-x-1.5">
            {/* Voice Input (Speech-to-Text) */}
            <button
              id="btn-voice-input"
              type="button"
              onClick={handleToggleMic}
              title={isListening ? 'Arrêter la saisie vocale' : 'Parler au microphone'}
              className={`p-2 rounded-xl transition-all ${
                isListening
                  ? 'bg-red-600 text-white animate-pulse shadow-md shadow-red-600/30'
                  : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            {/* Send / Stop Streaming Button */}
            {isStreaming ? (
              <button
                id="btn-stop-stream"
                type="button"
                onClick={onStopStreaming}
                title="Arrêter la réponse"
                className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 shadow-sm transition-all"
              >
                <Square className="w-4 h-4 text-cyan-400 fill-cyan-400" />
              </button>
            ) : (
              <button
                id="btn-send-message"
                type="button"
                onClick={handleSend}
                disabled={!input.trim() || disabled}
                title="Envoyer la question"
                className={`p-2 rounded-xl font-medium transition-all ${
                  input.trim() && !disabled
                    ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-600/30'
                    : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                }`}
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Network and lightweight disclaimer note */}
      <div className="flex items-center justify-between mt-1 px-1 text-[10px] text-neutral-500">
        <span>IA-N'ZEREKORE • Optimisé pour connexions 3G/4G en Guinée</span>
        <span>Entrée pour envoyer • Shift + Entrée pour saut de ligne</span>
      </div>
    </div>
  );
};

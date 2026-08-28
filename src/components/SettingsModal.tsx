import React, { useState } from 'react';
import {
  X,
  Moon,
  Sun,
  Monitor,
  Type,
  Volume2,
  Download,
  Trash2,
  Shield,
  Languages,
  Wifi,
  Sparkles,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { UserSettings, TextSize, ThemeMode, AppLanguage } from '../types';
import { TextToSpeechManager } from '../lib/audio';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
  onExportData: () => void;
  onClearHistory: () => void;
  onPurgeAccountData: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onExportData,
  onClearHistory,
  onPurgeAccountData,
}) => {
  const [activeTab, setActiveTab] = useState<'appearance' | 'voice' | 'privacy' | 'about'>('appearance');
  const [purgeStep, setPurgeStep] = useState<0 | 1 | 2>(0);
  const [clearHistoryConfirm, setClearHistoryConfirm] = useState(false);
  const [voiceTestSpeaking, setVoiceTestSpeaking] = useState(false);

  if (!isOpen) return null;

  const handleTestVoice = () => {
    if (voiceTestSpeaking) {
      TextToSpeechManager.stop();
      setVoiceTestSpeaking(false);
    } else {
      TextToSpeechManager.speak(
        "Bonjour ! Je suis IA-N'ZEREKORE, votre assistant intelligent en Guinée.",
        'test-voice',
        {
          rate: settings.voiceRate,
          pitch: settings.voicePitch,
          onStart: () => setVoiceTestSpeaking(true),
          onEnd: () => setVoiceTestSpeaking(false),
          onError: () => setVoiceTestSpeaking(false),
        }
      );
    }
  };

  const handleExecutePurge = () => {
    onPurgeAccountData();
    setPurgeStep(0);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs">
      <div className="bg-neutral-900 border border-neutral-800 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-white tracking-wide">Paramètres de l'application</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-neutral-800 bg-neutral-950 px-3 text-xs overflow-x-auto">
          <button
            onClick={() => setActiveTab('appearance')}
            className={`px-3 py-2.5 font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'appearance'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            Affichage & Thème
          </button>
          <button
            onClick={() => setActiveTab('voice')}
            className={`px-3 py-2.5 font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'voice'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            Voix & Langues
          </button>
          <button
            onClick={() => setActiveTab('privacy')}
            className={`px-3 py-2.5 font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'privacy'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            Données & Vie privée
          </button>
          <button
            onClick={() => setActiveTab('about')}
            className={`px-3 py-2.5 font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'about'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            À propos
          </button>
        </div>

        {/* Tab Contents */}
        <div className="p-5 overflow-y-auto space-y-6 flex-1 text-sm text-neutral-200">
          {/* TAB 1: APPEARANCE */}
          {activeTab === 'appearance' && (
            <div className="space-y-6">
              {/* Theme Mode */}
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2.5">
                  Thème visuel
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'dark', label: 'Sombre', icon: Moon },
                    { id: 'light', label: 'Clair', icon: Sun },
                    { id: 'system', label: 'Système', icon: Monitor },
                  ].map((t) => {
                    const Icon = t.icon;
                    const isActive = settings.theme === t.id;
                    return (
                      <button
                        key={t.id}
                        onClick={() => onUpdateSettings({ theme: t.id as ThemeMode })}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-medium transition-all ${
                          isActive
                            ? 'bg-blue-600/20 border-blue-500 text-blue-300 shadow-xs'
                            : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-850'
                        }`}
                      >
                        <Icon className="w-5 h-5 mb-1.5" />
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Text Size */}
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2.5">
                  Taille du texte des messages
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'normal', label: 'Normal', desc: '15px' },
                    { id: 'large', label: 'Grand', desc: '17px' },
                    { id: 'xlarge', label: 'Très grand', desc: '19px' },
                  ].map((s) => {
                    const isActive = settings.textSize === s.id;
                    return (
                      <button
                        key={s.id}
                        onClick={() => onUpdateSettings({ textSize: s.id as TextSize })}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                          isActive
                            ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                            : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-850'
                        }`}
                      >
                        <span className="text-xs font-medium">{s.label}</span>
                        <span className="text-[10px] text-neutral-500 mt-0.5">{s.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Data Saver Mode */}
              <div className="pt-3 border-t border-neutral-800 flex items-center justify-between">
                <div>
                  <div className="font-medium text-xs sm:text-sm text-white flex items-center space-x-1.5">
                    <Wifi className="w-4 h-4 text-emerald-400" />
                    <span>Mode Économie de données (3G/4G)</span>
                  </div>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Allège les échanges pour connexions mobiles instables.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.dataSaver}
                  onChange={(e) => onUpdateSettings({ dataSaver: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 bg-neutral-900 border-neutral-700 focus:ring-blue-500 cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* TAB 2: VOICE & LANGUAGES */}
          {activeTab === 'voice' && (
            <div className="space-y-6">
              {/* Language Selection */}
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2.5">
                  Langue principale de l'assistant
                </label>
                <div className="space-y-2">
                  {[
                    { id: 'fr', label: 'Français (Guinée & Afrique de l’Ouest)', badge: 'Principal' },
                    { id: 'en', label: 'English (International)', badge: 'Supporté' },
                    { id: 'sus', label: 'Français avec expressions Soussou', badge: 'Régional' },
                    { id: 'ff', label: 'Français avec expressions Pular / Fulfulde', badge: 'Régional' },
                    { id: 'man', label: 'Français avec expressions Maninka / Malinké', badge: 'Régional' },
                  ].map((lang) => (
                    <div
                      key={lang.id}
                      onClick={() => onUpdateSettings({ language: lang.id as AppLanguage })}
                      className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                        settings.language === lang.id
                          ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                          : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:bg-neutral-850'
                      }`}
                    >
                      <div className="text-xs font-medium">{lang.label}</div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-neutral-800 text-neutral-400">
                        {lang.badge}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Voice Rate Control */}
              <div className="pt-3 border-t border-neutral-800">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                    Vitesse de lecture vocale
                  </label>
                  <span className="text-xs font-mono text-cyan-300">{settings.voiceRate.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.7"
                  max="1.4"
                  step="0.1"
                  value={settings.voiceRate}
                  onChange={(e) => onUpdateSettings({ voiceRate: parseFloat(e.target.value) })}
                  className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <div className="flex justify-between text-[10px] text-neutral-500 mt-1">
                  <span>Plus lent</span>
                  <span>Normal</span>
                  <span>Plus rapide</span>
                </div>

                <div className="mt-4">
                  <button
                    onClick={handleTestVoice}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                      voiceTestSpeaking
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
                    }`}
                  >
                    <Volume2 className="w-4 h-4 text-cyan-400" />
                    <span>{voiceTestSpeaking ? 'Arrêter le test' : 'Tester la voix française'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PRIVACY & DATA (Phase 2 compliance) */}
          {activeTab === 'privacy' && (
            <div className="space-y-6">
              <div className="p-3.5 rounded-xl bg-blue-950/40 border border-blue-800/40 text-xs text-blue-200 leading-relaxed">
                <div className="flex items-center space-x-2 font-semibold mb-1 text-blue-300">
                  <Shield className="w-4 h-4" />
                  <span>Respect de la vie privée & Contrôle total</span>
                </div>
                Vos conversations restent sous votre contrôle exclusif. Vous pouvez exporter vos données ou tout supprimer à tout moment.
              </div>

              {/* Export Data */}
              <div>
                <h4 className="text-xs font-semibold text-neutral-300 mb-1">Sauvegarde & Exportation</h4>
                <p className="text-xs text-neutral-400 mb-2.5">
                  Téléchargez toutes vos discussions et paramètres au format JSON.
                </p>
                <button
                  onClick={onExportData}
                  className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-neutral-950 border border-neutral-800 hover:border-neutral-700 text-xs font-medium text-white transition-colors"
                >
                  <Download className="w-4 h-4 text-blue-400" />
                  <span>Exporter mes données (.json)</span>
                </button>
              </div>

              {/* Clear History */}
              <div className="pt-3 border-t border-neutral-800">
                <h4 className="text-xs font-semibold text-neutral-300 mb-1">Vider l'historique des discussions</h4>
                <p className="text-xs text-neutral-400 mb-2.5">
                  Supprime toutes les conversations enregistrées dans votre navigateur.
                </p>
                {clearHistoryConfirm ? (
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        onClearHistory();
                        setClearHistoryConfirm(false);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold"
                    >
                      Oui, tout effacer
                    </button>
                    <button
                      onClick={() => setClearHistoryConfirm(false)}
                      className="px-3 py-1.5 rounded-lg bg-neutral-800 text-neutral-300 text-xs"
                    >
                      Annuler
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setClearHistoryConfirm(true)}
                    className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-neutral-950 border border-neutral-800 hover:border-red-800/80 text-xs font-medium text-red-300 hover:text-red-200 transition-colors"
                  >
                    <Trash2 className="w-4 h-4 text-red-400" />
                    <span>Vider l'historique</span>
                  </button>
                )}
              </div>

              {/* 2-Click Account & Data Deletion (Phase 2 requirement) */}
              <div className="pt-3 border-t border-neutral-800">
                <h4 className="text-xs font-semibold text-red-400 mb-1">
                  Suppression définitive du compte et de toutes les données (2 clics)
                </h4>
                <p className="text-xs text-neutral-400 mb-2.5">
                  Efface immédiatement toutes vos données locales, identifiants et préférences.
                </p>
                {purgeStep === 0 && (
                  <button
                    onClick={() => setPurgeStep(1)}
                    className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-red-950/40 border border-red-800/50 hover:bg-red-900/60 text-xs font-medium text-red-300 transition-colors"
                  >
                    <AlertTriangle className="w-4 h-4 text-red-400" />
                    <span>Supprimer mon compte et mes données (Clic 1/2)</span>
                  </button>
                )}
                {purgeStep === 1 && (
                  <div className="p-3 rounded-xl bg-red-950/70 border border-red-700 text-xs space-y-2">
                    <p className="text-red-200 font-medium">
                      Êtes-vous sûr ? Cette action est irréversible et supprimera instantanément toutes vos discussions.
                    </p>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={handleExecutePurge}
                        className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs"
                      >
                        Confirmer la suppression définitive (Clic 2/2)
                      </button>
                      <button
                        onClick={() => setPurgeStep(0)}
                        className="px-3 py-1.5 rounded-lg bg-neutral-800 text-neutral-300 text-xs"
                      >
                        Annuler
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: ABOUT */}
          {activeTab === 'about'var KeyEvent : {
 new (type : string, eventInitDict ?: KeyboardEventInit) : KeyboardEvent ;
 prototype : KeyboardEvent ;
 lecture seule DOM_KEY_LOCATION_STANDARD : 0 ;
 DOM_KEY_LOCATION_LEFT en lecture seule : 1 ;
 DOM_KEY_LOCATION_RIGHT en lecture seule : 2 ;
 DOM_KEY_LOCATION_NUMPAD en lecture seule : 3;acceptNode
  );
};

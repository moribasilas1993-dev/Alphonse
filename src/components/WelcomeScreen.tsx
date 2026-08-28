import React from 'react';
import {
  Sparkles,
  BookOpen,
  FileText,
  Lightbulb,
  Globe2,
  Code,
  Layers,
  Image as ImageIcon,
  Compass,
  Zap,
  ShieldCheck,
  Languages,
} from 'lucide-react';
import { QuickSuggestion } from '../types';

interface WelcomeScreenProps {
  onSelectPrompt: (prompt: string) => void;
}

const SUGGESTIONS: QuickSuggestion[] = [
  {
    id: 'redaction',
    icon: 'FileText',
    title: 'Rédaction pro',
    description: 'Rédiger une lettre de motivation pour un poste à Conakry',
    prompt: 'Rédige une lettre de motivation professionnelle et percutante pour un poste de chef de projet dans une entreprise à Conakry, en mettant en valeur le sens de l’organisation et le leadership.',
    category: 'writing',
  },
  {
    id: 'devoirs',
    icon: 'BookOpen',
    title: 'Devoirs & Sciences',
    description: 'Comprendre un théorème ou résoudre un problème étape par étape',
    prompt: 'Explique-moi le théorème de Pythagore avec des exemples concrets de la vie quotidienne et 2 exercices résolus pas à pas.',
    category: 'education',
  },
  {
    id: 'business',
    icon: 'Lightbulb',
    title: 'Idées business en Guinée',
    description: 'Opportunités rentables dans l’agroalimentaire & services',
    prompt: 'Propose-moi 4 idées de projets entrepreneuriaux rentables en Guinée (secteur agroalimentaire ou numérique) avec budget estimé et premiers pas à suivre.',
    category: 'business',
  },
  {
    id: 'recherche',
    icon: 'Compass',
    title: 'Recherche & Info',
    description: 'Explorer les opportunités d’études et concours',
    prompt: 'Quelles sont les meilleures démarches pour postuler à des bourses d’études internationales et régionales pour les étudiants guinéens en 2026 ?',
    category: 'education',
  },
  {
    id: 'code',
    icon: 'Code',
    title: 'Informatique & Programmation',
    description: 'Déboguer, créer des scripts ou apprendre à coder',
    prompt: 'Explique comment concevoir une application web moderne en TypeScript avec une architecture propre et donne un exemple de code commenté.',
    category: 'coding',
  },
  {
    id: 'traduction',
    icon: 'Languages',
    title: 'Traduction & Langues',
    description: 'Traduire en anglais pro ou adapter avec des expressions locales',
    prompt: 'Traduis ce paragraphe en anglais des affaires très soigné et liste 3 expressions courantes équivalentes pour une négociation professionnelle.',
    category: 'translation',
  },
  {
    id: 'resume',
    icon: 'Layers',
    title: 'Résumé & Synthèse',
    description: 'Extraire les points clés d’un long document',
    prompt: 'Donne-moi une méthode en 4 étapes pour résumer efficacement un long rapport ou document administratif sans perdre les informations cruciales.',
    category: 'summary',
  },
  {
    id: 'image',
    icon: 'ImageIcon',
    title: 'Génération d’images',
    description: 'Création visuelle assistée par IA',
    prompt: 'Génération d’images artistiques par IA',
    category: 'future',
    isComingSoon: true,
  },
];

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onSelectPrompt }) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'FileText':
        return <FileText className="w-5 h-5 text-blue-400" />;
      case 'BookOpen':
        return <BookOpen className="w-5 h-5 text-emerald-400" />;
      case 'Lightbulb':
        return <Lightbulb className="w-5 h-5 text-amber-400" />;
      case 'Compass':
        return <Compass className="w-5 h-5 text-cyan-400" />;
      case 'Code':
        return <Code className="w-5 h-5 text-purple-400" />;
      case 'Languages':
        return <Languages className="w-5 h-5 text-indigo-400" />;
      case 'Layers':
        return <Layers className="w-5 h-5 text-rose-400" />;
      case 'ImageIcon':
        return <ImageIcon className="w-5 h-5 text-neutral-500" />;
      default:
        return <Sparkles className="w-5 h-5 text-blue-400" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12 flex flex-col items-center justify-center min-h-full text-center">
      {/* Visual Tech Icon & Branding */}
      <div className="relative mb-6">
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-tr from-blue-700 via-blue-600 to-cyan-400 p-[2px] shadow-xl shadow-blue-600/25 flex items-center justify-center">
          <div className="w-full h-full bg-neutral-950 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden">
            {/* Subtle glow background */}
            <div className="absolute inset-0 bg-blue-600/10 backdrop-blur-xs" />
            <Sparkles className="w-10 h-10 sm:w-12 sm:h-12 text-cyan-400 relative z-10 animate-pulse" />
            <div className="absolute bottom-1.5 flex items-center space-x-1">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
              <span className="w-1.5 h-1.5 rounded-full bg-yellow-500"></span>
              <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Title & Slogan */}
      <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mb-2">
        IA-N'ZEREKORE
      </h1>
      <p className="text-sm sm:text-base text-cyan-300 font-medium max-w-lg mb-6 tracking-wide">
        Votre intelligence artificielle, rapide, intelligente et toujours disponible.
      </p>

      {/* Official Greeting Card */}
      <div className="w-full max-w-2xl bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5 sm:p-6 mb-8 text-left shadow-lg shadow-black/40 relative">
        <div className="flex items-start space-x-3.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <p className="text-neutral-100 text-sm sm:text-base font-medium leading-relaxed">
              Bonjour 👋 Je suis <strong className="text-white font-semibold">IA-N'ZEREKORE</strong>, votre assistant intelligent. Comment puis-je vous aider aujourd'hui ?
            </p>
            <p className="text-xs text-neutral-400 mt-2">
              Conçu pour les étudiants, entrepreneurs et professionnels en Guinée et en Afrique de l'Ouest.
            </p>
          </div>
        </div>
      </div>

      {/* Quick Suggestion Grid */}
      <div className="w-full">
        <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-4 text-left px-1">
          Suggestions rapides pour démarrer :
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SUGGESTIONS.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                if (!item.isComingSoon) {
                  onSelectPrompt(item.prompt);
                }
              }}
              disabled={item.isComingSoon}
              className={`p-3.5 rounded-xl text-left transition-all border relative flex flex-col justify-between ${
                item.isComingSoon
                  ? 'bg-neutral-950/50 border-neutral-900 opacity-60 cursor-not-allowed'
                  : 'bg-neutral-900/90 hover:bg-neutral-850 border-neutral-800 hover:border-blue-500/40 hover:shadow-md hover:shadow-blue-500/10 cursor-pointer group'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="p-2 rounded-lg bg-neutral-950 border border-neutral-800">
                  {getIcon(item.icon)}
                </div>
                {item.isComingSoon && (
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-neutral-800 text-cyan-300 border border-cyan-500/30">
                    Bientôt
                  </span>
                )}
              </div>

              <div>
                <h3 className="font-semibold text-xs sm:text-sm text-white group-hover:text-cyan-300 transition-colors">
                  {item.title}
                </h3>
                <p className="text-[11px] sm:text-xs text-neutral-400 line-clamp-2 mt-1 leading-snug">
                  {item.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Feature Badges Footer */}
      <div className="mt-10 flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-xs text-neutral-400">
        <span className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-neutral-900/60 border border-neutral-800">
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span>Réponses instantanées en streaming</span>
        </span>
        <span className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-neutral-900/60 border border-neutral-800">
          <Globe2 className="w-3.5 h-3.5 text-cyan-400" />
          <span>Recherche Web en temps réel</span>
        </span>
        <span className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-neutral-900/60 border border-neutral-800">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Confidentialité garantie</span>
        </span>
      </div>
    </div>
  );
};

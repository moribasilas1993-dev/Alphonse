// Audio and speech utilities for IA-N'ZEREKORE (Speech-to-Text & Text-to-Speech)

export interface SpeechRecognitionHandlers {
  onStart?: () => void;
  onResult: (transcript: string, isFinal: boolean) => void;
  onError?: (error: string) => void;
  onEnd?: () => void;
}

// Speech to Text (Web Speech API)
export function createSpeechRecognizer(handlers: SpeechRecognitionHandlers) {
  const SpeechRecognition =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  if (!SpeechRecognition) {
    return {
      isSupported: false,
      start: () => handlers.onError?.("La reconnaissance vocale n'est pas supportée sur ce navigateur."),
      stop: () => {},
      abort: () => {},
    };
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'fr-FR';
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    handlers.onStart?.();
  };

  recognition.onresult = (event: any) => {
    let interimTranscript = '';
    let finalTranscript = '';

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcript;
      } else {
        interimTranscript += transcript;
      }
    }

    const currentText = finalTranscript || interimTranscript;
    handlers.onResult(currentText, !!finalTranscript);
  };

  recognition.onerror = (event: any) => {
    let msg = 'Erreur lors de la capture vocale.';
    if (event.error === 'not-allowed') {
      msg = "Accès au microphone refusé. Veuillez l'autoriser dans votre navigateur.";
    } else if (event.error === 'no-speech') {
      msg = 'Aucune voix détectée.';
    }
    handlers.onError?.(msg);
  };

  recognition.onend = () => {
    handlers.onEnd?.();
  };

  return {
    isSupported: true,
    start: () => {
      try {
        recognition.start();
      } catch (e) {
        console.warn('Recognition already started or error:', e);
      }
    },
    stop: () => {
      try {
        recognition.stop();
      } catch {}
    },
    abort: () => {
      try {
        recognition.abort();
      } catch {}
    },
  };
}

// Text to Speech (Web Speech API with clean french voice selection)
export class TextToSpeechManager {
  private static utterance: SpeechSynthesisUtterance | null = null;
  private static activeMessageId: string | null = null;

  public static isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  public static getVoices(): SpeechSynthesisVoice[] {
    if (!this.isSupported()) return [];
    return window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith('fr') || v.lang.startsWith('en'));
  }

  public static speak(
    text: string,
    messageId: string,
    options?: {
      rate?: number;
      pitch?: number;
      onStart?: () => void;
      onEnd?: () => void;
      onError?: () => void;
    }
  ): void {
    if (!this.isSupported()) return;

    this.stop();

    // Clean markdown symbols from spoken text for natural pronunciation
    const cleanText = text
      .replace(/[*#`_~\[\]\(\)>]/g, ' ')
      .replace(/https?:\/\/\S+/g, 'lien web')
      .replace(/\n+/g, '. ')
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'fr-FR';
    utterance.rate = options?.rate || 1.0;
    utterance.pitch = options?.pitch || 1.0;

    // Pick French voice if available
    const voices = window.speechSynthesis.getVoices();
    const frVoice = voices.find((v) => v.lang === 'fr-FR' || v.lang.startsWith('fr'));
    if (frVoice) {
      utterance.voice = frVoice;
    }

    this.activeMessageId = messageId;
    this.utterance = utterance;

    utterance.onstart = () => {
      options?.onStart?.();
    };

    utterance.onend = () => {
      this.activeMessageId = null;
      this.utterance = null;
      options?.onEnd?.();
    };

    utterance.onerror = (e) => {
      console.warn('TTS error:', e);
      this.activeMessageId = null;
      this.utterance = null;
      options?.onError?.();
    };

    window.speechSynthesis.speak(utterance);
  }

  public static pause(): void {
    if (this.isSupported()) {
      window.speechSynthesis.pause();
    }
  }

  public static resume(): void {
    if (this.isSupported()) {
      window.speechSynthesis.resume();
    }
  }

  public static stop(): void {
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
      this.activeMessageId = null;
      this.utterance = null;
    }
  }

  public static getActiveMessageId(): string | null {
    return this.activeMessageId;
  }

  public static isSpeaking(): boolean {
    return this.isSupported() && window.speechSynthesis.speaking;
  }
}

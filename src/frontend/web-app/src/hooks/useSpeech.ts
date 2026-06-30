import { useCallback, useRef } from 'react';

export const useSpeech = () => {
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const speak = useCallback((text: string, options: { rate?: number; pitch?: number; volume?: number } = {}) => {
    return new Promise<void>((resolve) => {
      if (!isSupported || !synth) {
        resolve();
        return;
      }

      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.rate = options.rate ?? 0.85;
      utterance.pitch = options.pitch ?? 1.0;
      utterance.volume = options.volume ?? 1.0;

      const voices = synth.getVoices();
      const jaVoice = voices.find(v => v.lang.startsWith('ja'));
      if (jaVoice) {
        utterance.voice = jaVoice;
      }

      utterance.onend = () => {
        currentUtteranceRef.current = null;
        resolve();
      };
      utterance.onerror = () => {
        currentUtteranceRef.current = null;
        resolve();
      };

      currentUtteranceRef.current = utterance;
      synth.speak(utterance);
    });
  }, [isSupported, synth]);

  const stop = useCallback(() => {
    if (isSupported && synth) {
      synth.cancel();
    }
  }, [isSupported, synth]);

  const speakJapanese = useCallback((text: string) => {
    speak(text, { rate: 0.8 });
  }, [speak]);

  return { speak, stop, speakJapanese };
};


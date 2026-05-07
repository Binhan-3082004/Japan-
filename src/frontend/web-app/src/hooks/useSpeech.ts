import { useCallback } from 'react';

export const useSpeech = () => {
  const speakJapanese = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) return;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ja-JP';
    utter.rate = 0.8;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  }, []);

  return { speakJapanese };
};

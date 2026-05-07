import React from 'react';
import type { KanjiExample } from '../types/kanji';
import styles from '../styles/kanji-card.module.css';

interface KanjiExampleRowProps {
  example: KanjiExample;
}

export const KanjiExampleRow: React.FC<KanjiExampleRowProps> = ({ example }) => {
  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    window.speechSynthesis.speak(utterance);
  };

  const handleSpeak = () => {
    // Read the word or reading if available
    speak(example.reading || example.word);
  };

  return (
    <div className={styles.exampleRow}>
      <div className={styles.exampleContent}>
        <span className={styles.exampleWord}>{example.word}</span>
        <span className={styles.exampleReading}>({example.reading})</span>
        <span className={styles.exampleSeparator}>—</span>
        <span className={styles.exampleMeaning}>{example.meaning}</span>
      </div>
      <button className={styles.miniSpeakBtn} onClick={handleSpeak}>🔊</button>
    </div>
  );
};

export interface KanaItem {
  kana: string;
  romaji: string;
  row?: string;
}

export interface NumberItem {
  num: number;
  kanji: string;
  romaji: string;
  meaning: string;
}

export type QuizMode = 'kana_to_romaji' | 'romaji_to_kana' | 'listening';

export type KanaType = 'hiragana' | 'katakana';

export type KanaTab = 'basic' | 'dakuten' | 'yoon' | 'longvowel' | 'sokuon' | 'foreign' | 'practice';

export type SidebarItem = 'hiragana' | 'katakana' | 'numbers' | 'practice';

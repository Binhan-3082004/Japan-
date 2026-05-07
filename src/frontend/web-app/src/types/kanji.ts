export interface KanjiExample {
  id?: number;
  kanjiId?: number;
  word: string;
  reading: string;
  meaning: string;
  orderIndex?: number;
}

export interface KanjiItem {
  id: number;
  character: string;
  sinoVietnamese?: string;
  meaning: string;
  onyomi: string[];
  kunyomi: string[];
  strokeCount: number;
  strokeOrderSvg?: string;
  hasStrokeOrder: boolean;
  jlptLevel: string;
  imageUrl?: string;
  status: string;
  examples: KanjiExample[];
  lessonIds?: string[];
}

export interface KanjiCreateDto {
  character: string;
  sinoVietnamese?: string;
  meaning: string;
  onyomi: string[];
  kunyomi: string[];
  strokeCount: number;
  jlptLevel: string;
  imageUrl?: string;
  lessonIds: string[];
  examples: KanjiExample[];
}

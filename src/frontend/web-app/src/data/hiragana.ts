import type { KanaItem } from '../types/socap';

export const HIRAGANA_BASIC: KanaItem[] = [
  // Hàng あ
  { kana: 'あ', romaji: 'a',   row: 'a'  },
  { kana: 'い', romaji: 'i',   row: 'a'  },
  { kana: 'う', romaji: 'u',   row: 'a'  },
  { kana: 'え', romaji: 'e',   row: 'a'  },
  { kana: 'お', romaji: 'o',   row: 'a'  },
  // Hàng か
  { kana: 'か', romaji: 'ka',  row: 'ka' },
  { kana: 'き', romaji: 'ki',  row: 'ka' },
  { kana: 'く', romaji: 'ku',  row: 'ka' },
  { kana: 'け', romaji: 'ke',  row: 'ka' },
  { kana: 'こ', romaji: 'ko',  row: 'ka' },
  // Hàng さ
  { kana: 'さ', romaji: 'sa',  row: 'sa' },
  { kana: 'し', romaji: 'shi', row: 'sa' },
  { kana: 'す', romaji: 'su',  row: 'sa' },
  { kana: 'せ', romaji: 'se',  row: 'sa' },
  { kana: 'そ', romaji: 'so',  row: 'sa' },
  // Hàng た
  { kana: 'た', romaji: 'ta',  row: 'ta' },
  { kana: 'ち', romaji: 'chi', row: 'ta' },
  { kana: 'つ', romaji: 'tsu', row: 'ta' },
  { kana: 'て', romaji: 'te',  row: 'ta' },
  { kana: 'と', romaji: 'to',  row: 'ta' },
  // Hàng な
  { kana: 'な', romaji: 'na',  row: 'na' },
  { kana: 'に', romaji: 'ni',  row: 'na' },
  { kana: 'ぬ', romaji: 'nu',  row: 'na' },
  { kana: 'ね', romaji: 'ne',  row: 'na' },
  { kana: 'の', romaji: 'no',  row: 'na' },
  // Hàng は
  { kana: 'は', romaji: 'ha',  row: 'ha' },
  { kana: 'ひ', romaji: 'hi',  row: 'ha' },
  { kana: 'ふ', romaji: 'fu',  row: 'ha' },
  { kana: 'へ', romaji: 'he',  row: 'ha' },
  { kana: 'ほ', romaji: 'ho',  row: 'ha' },
  // Hàng ま
  { kana: 'ま', romaji: 'ma',  row: 'ma' },
  { kana: 'み', romaji: 'mi',  row: 'ma' },
  { kana: 'む', romaji: 'mu',  row: 'ma' },
  { kana: 'め', romaji: 'me',  row: 'ma' },
  { kana: 'も', romaji: 'mo',  row: 'ma' },
  // Hàng や (3 chữ)
  { kana: 'や', romaji: 'ya',  row: 'ya' },
  { kana: 'ゆ', romaji: 'yu',  row: 'ya' },
  { kana: 'よ', romaji: 'yo',  row: 'ya' },
  // Hàng ら
  { kana: 'ら', romaji: 'ra',  row: 'ra' },
  { kana: 'り', romaji: 'ri',  row: 'ra' },
  { kana: 'る', romaji: 'ru',  row: 'ra' },
  { kana: 'れ', romaji: 're',  row: 'ra' },
  { kana: 'ろ', romaji: 'ro',  row: 'ra' },
  // Hàng わ (2 chữ + ん)
  { kana: 'わ', romaji: 'wa',  row: 'wa' },
  { kana: 'を', romaji: 'wo',  row: 'wa' },
  { kana: 'ん', romaji: 'n',   row: 'n'  },
];

export const HIRAGANA_DAKUTEN: KanaItem[] = [
  // が行
  { kana: 'が', romaji: 'ga' }, { kana: 'ぎ', romaji: 'gi' },
  { kana: 'ぐ', romaji: 'gu' }, { kana: 'げ', romaji: 'ge' }, { kana: 'ご', romaji: 'go' },
  // ざ行
  { kana: 'ざ', romaji: 'za' }, { kana: 'じ', romaji: 'ji' },
  { kana: 'ず', romaji: 'zu' }, { kana: 'ぜ', romaji: 'ze' }, { kana: 'ぞ', romaji: 'zo' },
  // だ行
  { kana: 'だ', romaji: 'da' }, { kana: 'ぢ', romaji: 'di' },
  { kana: 'づ', romaji: 'du' }, { kana: 'で', romaji: 'de' }, { kana: 'ど', romaji: 'do' },
  // ば行
  { kana: 'ば', romaji: 'ba' }, { kana: 'び', romaji: 'bi' },
  { kana: 'ぶ', romaji: 'bu' }, { kana: 'べ', romaji: 'be' }, { kana: 'ぼ', romaji: 'bo' },
  // ぱ行 (handakuten)
  { kana: 'ぱ', romaji: 'pa' }, { kana: 'ぴ', romaji: 'pi' },
  { kana: 'ぷ', romaji: 'pu' }, { kana: 'ぺ', romaji: 'pe' }, { kana: 'ぽ', romaji: 'po' },
];

export const HIRAGANA_YOON: KanaItem[] = [
  { kana: 'きゃ', romaji: 'kya' }, { kana: 'きゅ', romaji: 'kyu' }, { kana: 'きょ', romaji: 'kyo' },
  { kana: 'しゃ', romaji: 'sha' }, { kana: 'しゅ', romaji: 'shu' }, { kana: 'しょ', romaji: 'sho' },
  { kana: 'ちゃ', romaji: 'cha' }, { kana: 'ちゅ', romaji: 'chu' }, { kana: 'ちょ', romaji: 'cho' },
  { kana: 'にゃ', romaji: 'nya' }, { kana: 'にゅ', romaji: 'nyu' }, { kana: 'にょ', romaji: 'nyo' },
  { kana: 'ひゃ', romaji: 'hya' }, { kana: 'ひゅ', romaji: 'hyu' }, { kana: 'ひょ', romaji: 'hyo' },
  { kana: 'みゃ', romaji: 'mya' }, { kana: 'みゅ', romaji: 'myu' }, { kana: 'みょ', romaji: 'myo' },
  { kana: 'りゃ', romaji: 'rya' }, { kana: 'りゅ', romaji: 'ryu' }, { kana: 'りょ', romaji: 'ryo' },
  { kana: 'ぎゃ', romaji: 'gya' }, { kana: 'ぎゅ', romaji: 'gyu' }, { kana: 'ぎょ', romaji: 'gyo' },
  { kana: 'じゃ', romaji: 'ja'  }, { kana: 'じゅ', romaji: 'ju'  }, { kana: 'じょ', romaji: 'jo'  },
  { kana: 'びゃ', romaji: 'bya' }, { kana: 'びゅ', romaji: 'byu' }, { kana: 'びょ', romaji: 'byo' },
  { kana: 'ぴゃ', romaji: 'pya' }, { kana: 'ぴゅ', romaji: 'pyu' }, { kana: 'ぴょ', romaji: 'pyo' },
];

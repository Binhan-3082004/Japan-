import { useSpeech } from '../../../../hooks/useSpeech';
import styles from '../../../../styles/socap.module.css';

export const KanaSokuonTab = () => {
  const { speakJapanese } = useSpeech();

  return (
    <div className={styles.tabContent}>
      <h2 style={{ fontSize: '20px', marginBottom: '16px', color: '#333' }}>Âm ngắt (Sokuon)</h2>
      <p style={{ color: '#666', marginBottom: '24px', lineHeight: 1.6 }}>
        Âm ngắt được biểu diễn bằng chữ <strong>っ (Hiragana)</strong> hoặc <strong>ッ (Katakana)</strong> viết nhỏ lại bằng 1/2 chữ bình thường.
        <br />
        Khi gặp âm ngắt, ta nhân đôi phụ âm đứng ngay sau nó (tạo khoảng dừng ngắn bằng 1 nhịp khi phát âm).
      </p>

      <div style={{ background: '#f9f9f9', padding: '24px', borderRadius: '12px', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '16px', marginBottom: '16px', color: 'var(--color-primary)' }}>Ví dụ phát âm</h3>
        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {[
            { word: 'きって', romaji: 'kitte', meaning: 'tem thư' },
            { word: 'ざっし', romaji: 'zasshi', meaning: 'tạp chí' },
            { word: 'きっぷ', romaji: 'kippu', meaning: 'vé' },
            { word: 'いっぽん', romaji: 'ippon', meaning: 'một cái (cây/vật dài)' },
            { word: 'コップ', romaji: 'koppu', meaning: 'cái cốc (Katakana)' },
            { word: 'ベッド', romaji: 'beddo', meaning: 'cái giường (Katakana)' },
          ].map((item, i) => (
            <li key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e5e5e5', paddingBottom: '8px' }}>
              <div style={{ flex: 1 }}>
                <span style={{ fontWeight: 500, fontSize: '18px', marginRight: '16px' }}>{item.word}</span>
                <span style={{ color: '#888', marginRight: '16px' }}>{item.romaji}</span>
                <span style={{ color: '#666' }}>{item.meaning}</span>
              </div>
              <button 
                onClick={() => speakJapanese(item.word)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px' }}
              >
                🔊
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

import { useSpeech } from '../../../../hooks/useSpeech';
import styles from '../../../../styles/socap.module.css';

export const KanaLongVowelTab = () => {
  const { speakJapanese } = useSpeech();

  return (
    <div className={styles.tabContent}>
      <h2 style={{ fontSize: '20px', marginBottom: '16px', color: '#333' }}>Trường âm (Kéo dài âm)</h2>
      <p style={{ color: '#666', marginBottom: '24px', lineHeight: 1.6 }}>
        Trong tiếng Nhật, trường âm là việc kéo dài nguyên âm ra khoảng gấp đôi độ dài bình thường. 
        Tùy vào bảng chữ cái mà quy tắc viết sẽ khác nhau.
      </p>

      <div style={{ background: '#f9f9f9', padding: '24px', borderRadius: '12px', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '16px', marginBottom: '16px', color: 'var(--color-primary)' }}>Quy tắc Hiragana</h3>
        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {[
            { rule: 'Sau âm あ → thêm あ', ex: 'おかあさん (mẹ)', word: 'おかあさん' },
            { rule: 'Sau âm い → thêm い', ex: 'おにいさん (anh trai)', word: 'おにいさん' },
            { rule: 'Sau âm う → thêm う', ex: 'くうき (không khí)', word: 'くうき' },
            { rule: 'Sau âm え → thêm え/い', ex: 'おねえさん (chị gái)', word: 'おねえさん' },
            { rule: 'Sau âm お → thêm お/う', ex: 'おおきい (to lớn)', word: 'おおきい' },
          ].map((item, i) => (
            <li key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e5e5e5', paddingBottom: '8px' }}>
              <span style={{ fontWeight: 500, width: '200px' }}>{item.rule}</span>
              <span style={{ color: '#666', flex: 1 }}>{item.ex}</span>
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

      <div style={{ background: '#f9f9f9', padding: '24px', borderRadius: '12px' }}>
        <h3 style={{ fontSize: '16px', marginBottom: '16px', color: 'var(--color-primary)' }}>Quy tắc Katakana</h3>
        <p style={{ color: '#666', marginBottom: '16px' }}>Đối với Katakana, trường âm luôn được biểu diễn bằng dấu gạch ngang dài 「ー」.</p>
        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {[
            { ex: 'ケーキ (bánh ngọt)', word: 'ケーキ' },
            { ex: 'コーヒー (cà phê)', word: 'コーヒー' },
            { ex: 'スポーツ (thể thao)', word: 'スポーツ' },
          ].map((item, i) => (
            <li key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e5e5e5', paddingBottom: '8px' }}>
              <span style={{ color: '#666', flex: 1 }}>{item.ex}</span>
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

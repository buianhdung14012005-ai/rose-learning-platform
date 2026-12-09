import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { TOPICS } from '../data/topics';
import { FLASHCARDS } from '../data/flashcards';
import { WordAudio } from '../components/audio/WordAudio';
import { useApp } from '../contexts/AppContext';

export const LanguagesPage: React.FC = () => {
  const { updatePreferences } = useApp();

  return (
    <div className="container page-section fade-in">
      <div className="page-header">
        <div>
          <span className="badge" style={{ marginBottom: 8 }}>
            Khu vực chọn ngôn ngữ
          </span>
          <h1 className="page-title">Bé muốn học ngôn ngữ nào hôm nay?</h1>
          <p className="page-subtitle">
            Mỗi chủ đề trong ROSE đều đi kèm cả tiếng Anh và tiếng Trung giản thể (có Pinyin đủ dấu
            thanh và nút nghe phát âm riêng từng ngôn ngữ).
          </p>
        </div>
      </div>

      <div className="grid-2" style={{ gap: 24 }}>
        {/* English Card */}
        <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="badge">English – Tiếng Anh</span>
            <span style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
              {TOPICS.length} chủ đề • {FLASHCARDS.length} thẻ
            </span>
          </div>
          <h2 style={{ fontSize: '1.55rem' }}>English cho học sinh tiểu học</h2>
          <p style={{ color: 'var(--color-text-muted)' }}>
            Tập trung vào từ vựng đời sống, mẫu câu lịch sự và đoạn hội thoại ngắn giúp trẻ dùng được
            ngay ở nhà, ở trường, siêu thị và nhà hàng.
          </p>
          <div
            style={{
              padding: 14,
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div>
              <div style={{ fontWeight: 800 }}>Good morning, teacher!</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                Nghe thử phát âm giọng en-US
              </div>
            </div>
            <WordAudio word="Good morning, teacher!" lang="en" compact />
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 'auto' }}>
            <Link
              to="/topics?lang=en"
              className="btn btn-primary"
              onClick={() => void updatePreferences({ preferredLanguage: 'en' })}
            >
              <BookOpen size={17} />
              <span>Học Tiếng Anh theo chủ đề</span>
              <ArrowRight size={16} />
            </Link>
            <Link to="/practice?lang=en" className="btn btn-outline">
              Luyện tập Tiếng Anh
            </Link>
          </div>
        </article>

        {/* Simplified Chinese Card */}
        <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="badge">中文 – Tiếng Trung giản thể</span>
            <span style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
              {TOPICS.length} chủ đề • {FLASHCARDS.length} thẻ
            </span>
          </div>
          <h2 style={{ fontSize: '1.55rem' }}>Tiếng Trung giản thể &amp; Pinyin</h2>
          <p style={{ color: 'var(--color-text-muted)' }}>
            Làm quen chữ Hán giản thể, dấu thanh Pinyin chính xác và nghe phát âm chuẩn ngôn ngữ
            <code> zh-CN</code> tách biệt — cực kỳ dễ tiếp cận cho cả trẻ mới bắt đầu lẫn phụ huynh.
          </p>
          <div
            style={{
              padding: 14,
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div>
              <div className="zh-text" style={{ fontWeight: 700, fontSize: '1.1rem' }}>
                老师早上好！
              </div>
              <div className="pinyin-text" style={{ fontSize: '0.85rem' }}>
                Lǎoshī zǎoshang hǎo!
              </div>
            </div>
            <WordAudio word="老师早上好！" lang="zh" compact />
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 'auto' }}>
            <Link
              to="/topics?lang=zh"
              className="btn btn-primary"
              onClick={() => void updatePreferences({ preferredLanguage: 'zh' })}
            >
              <BookOpen size={17} />
              <span>Học Tiếng Trung theo chủ đề</span>
              <ArrowRight size={16} />
            </Link>
            <Link to="/practice?lang=zh" className="btn btn-outline">
              Luyện tập Tiếng Trung
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
};

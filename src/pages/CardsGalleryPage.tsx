import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Printer, Volume2, ExternalLink, Layers } from 'lucide-react';
import { FLASHCARDS } from '../data/flashcards';
import { TOPICS, getTopicById } from '../data/topics';
import { CardIllustration } from '../components/common/CardIllustration';
import { QrCodeBox } from '../components/flashcards/QrCodeBox';

type CardSideView = 'front' | 'back' | 'both';

export const CardsGalleryPage: React.FC = () => {
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [sideView, setSideView] = useState<CardSideView>('both');

  const cards = useMemo(() => {
    if (topicFilter === 'all') return FLASHCARDS;
    return FLASHCARDS.filter((c) => c.topic === topicFilter);
  }, [topicFilter]);

  return (
    <div className="container page-section fade-in">
      <div className="page-header no-print">
        <div>
          <span className="badge" style={{ marginBottom: 8 }}>
            ROSE Cards • {FLASHCARDS.length} thẻ vật lý &amp; mã QR riêng
          </span>
          <h1 className="page-title">Bộ thẻ ROSE Cards &amp; Mẫu in kiểm thử QR</h1>
          <p className="page-subtitle">
            Mỗi tấm thẻ có <strong>mã QR duy nhất</strong> dẫn thẳng tới đúng bài học trên website. Ba
            mẹ hoặc nhóm thử nghiệm có thể quét thử trực tiếp trên màn hình hoặc bấm “In thử bộ thẻ”.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => window.print()}
          id="btn-print-cards"
        >
          <Printer size={17} />
          <span>In thử bộ thẻ</span>
        </button>
      </div>

      {/* Filter & Side Toggle */}
      <div
        className="card no-print"
        style={{
          marginBottom: 24,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 14,
          padding: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <label htmlFor="cards-topic-filter" style={{ fontWeight: 700, fontSize: '0.9rem' }}>
            Lọc chủ đề:
          </label>
          <select
            id="cards-topic-filter"
            className="select"
            style={{ width: 'auto', minWidth: 210 }}
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
          >
            <option value="all">Tất cả 10 chủ đề ({FLASHCARDS.length} thẻ)</option>
            {TOPICS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name_vi} ({t.name_en} – {t.name_zh})
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <Layers size={16} />
          {(
            [
              { id: 'both', label: 'Cả 2 mặt' },
              { id: 'front', label: 'Mặt trước' },
              { id: 'back', label: 'Mặt sau' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              className={`btn btn-sm ${sideView === item.id ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setSideView(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Physical Cards Grid */}
      <div className="print-card-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
        {cards.map((card) => {
          const topic = getTopicById(card.topic);
          return (
            <article
              key={card.id}
              className="card rose-physical-card"
              style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 20 }}
            >
              {/* FRONT SIDE */}
              {(sideView === 'front' || sideView === 'both') && (
                <div
                  style={{
                    padding: 16,
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--color-bg)',
                    border: '1.5px solid var(--color-border-strong)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="badge" style={{ fontSize: '0.75rem' }}>
                      Mặt trước • {topic?.name_vi}
                    </span>
                    <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-accent-strong)' }}>
                      ROSE Cards
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <CardIllustration illustrationKey={card.image} size={132} label={card.meaning_vi} />
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <strong style={{ fontSize: '1.25rem' }}>{card.word_en}</strong>
                        <Volume2 size={15} color="var(--color-accent-strong)" aria-label="Biểu tượng loa tiếng Anh" />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                        <strong className="zh-text" style={{ fontSize: '1.3rem' }}>
                          {card.word_zh}
                        </strong>
                        <Volume2 size={15} color="var(--color-accent-strong)" aria-label="Biểu tượng loa tiếng Trung" />
                      </div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)', marginTop: 2 }}>
                        {card.meaning_vi}
                      </div>
                    </div>

                    <QrCodeBox cardId={card.id} size={82} showCaption={false} />
                  </div>

                  <div
                    style={{
                      fontSize: '0.74rem',
                      textAlign: 'center',
                      color: 'var(--color-text-muted)',
                      borderTop: '1px dashed var(--color-border-strong)',
                      paddingTop: 8,
                    }}
                  >
                    “Quét mã QR để nghe phát âm và cùng con luyện tập.”
                  </div>
                </div>
              )}

              {/* BACK SIDE */}
              {(sideView === 'back' || sideView === 'both') && (
                <div
                  style={{
                    padding: 16,
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--color-surface-soft)',
                    border: '1.5px solid var(--color-border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    fontSize: '0.86rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="badge" style={{ fontSize: '0.74rem' }}>
                      Mặt sau • Hướng dẫn chi tiết
                    </span>
                    <span className="pinyin-text">{card.pinyin}</span>
                  </div>

                  <div>
                    <strong>Nghĩa tiếng Việt:</strong> {card.meaning_vi}
                  </div>
                  <div style={{ color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>
                    <strong>Gợi ý đọc cho ba mẹ:</strong> {card.pronunciation_tip_vi}
                  </div>
                  <div
                    style={{
                      padding: 10,
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--color-bg)',
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>{card.example_en}</div>
                    <div className="zh-text" style={{ fontWeight: 600 }}>
                      {card.example_zh}
                    </div>
                    <div className="pinyin-text" style={{ fontSize: '0.8rem' }}>
                      {card.example_pinyin}
                    </div>
                    <div style={{ color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>
                      {card.example_vi}
                    </div>
                  </div>
                  <div style={{ fontSize: '0.82rem' }}>
                    <strong>Ngữ cảnh:</strong> {card.context_vi}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                    <strong>Ba mẹ thực hành cùng con:</strong> {card.parentGuide.practiceTogether[0]}
                  </div>
                </div>
              )}

              <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>
                  URL: <code>/lesson/{card.id}</code>
                </span>
                <Link to={`/lesson/${card.id}`} className="btn btn-secondary btn-sm">
                  <span>Mở bài học khớp QR</span>
                  <ExternalLink size={14} />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

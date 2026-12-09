import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, Gamepad2 } from 'lucide-react';
import { TOPICS } from '../data/topics';
import { FLASHCARDS, getCardsByTopic } from '../data/flashcards';
import { CardIllustration } from '../components/common/CardIllustration';
import { HelpTip } from '../components/common/HelpTip';
import { useApp } from '../contexts/AppContext';
import { getCardStatusLabelVi } from '../utils/spacedRepetition';
import type { CardLevel, LearningLanguage } from '../types';

const LEVEL_LABELS: Record<CardLevel, string> = {
  starter: 'Khởi đầu',
  beginner: 'Cơ bản',
  elementary: 'Tình huống thực tế',
};

export const TopicsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { progressMap, preferences, updatePreferences } = useApp();

  const initialLang = (searchParams.get('lang') as LearningLanguage) || preferences.preferredLanguage;
  const selectedTopicParam = searchParams.get('topic') || '';

  const [activeLang, setActiveLang] = useState<LearningLanguage>(initialLang);
  const [selectedTopicId, setSelectedTopicId] = useState<string>(selectedTopicParam);

  const selectedTopic = useMemo(
    () => TOPICS.find((t) => t.id === selectedTopicId) || null,
    [selectedTopicId],
  );

  const handleLangChange = (lang: LearningLanguage) => {
    setActiveLang(lang);
    void updatePreferences({ preferredLanguage: lang });
  };

  return (
    <div className="container page-section fade-in">
      <div className="page-header">
        <div>
          <span className="badge" style={{ marginBottom: 8 }}>
            10 chủ đề • {FLASHCARDS.length} thẻ học song ngữ
          </span>
          <h1 className="page-title">Chọn chủ đề học hôm nay</h1>
          <p className="page-subtitle">
            Mỗi chủ đề gồm 3 thẻ tình huống thực tế. Ba mẹ hãy để con tự chọn chủ đề con thích để tạo
            hứng thú học tự nhiên nhé.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`btn btn-sm ${activeLang === 'en' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => handleLangChange('en')}
          >
            Ưu tiên English
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeLang === 'zh' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => handleLangChange('zh')}
          >
            Ưu tiên 中文
          </button>
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <HelpTip title="Gợi ý cho ba mẹ khi chọn chủ đề cho con">
          Với bé 6–7 tuổi mới làm quen, ba mẹ nên bắt đầu từ các chủ đề <strong>Khởi đầu</strong> như{' '}
          <em>Gia đình, Trái cây, Động vật</em>. Với bé 8–11 tuổi, các chủ đề <em>Ở siêu thị</em> và{' '}
          <em>Ở nhà hàng</em> có nhiều câu giao tiếp rất vui để đóng vai cùng ba mẹ.
        </HelpTip>
      </div>

      {/* Topic Cards Grid */}
      <div className="grid-3" style={{ marginBottom: 30 }}>
        {TOPICS.map((topic) => {
          const cards = getCardsByTopic(topic.id);
          const learnedCount = cards.filter(
            (c) => progressMap[c.id] && progressMap[c.id].status !== 'new',
          ).length;
          const pct = Math.round((learnedCount / cards.length) * 100);
          const isSelected = selectedTopicId === topic.id;

          return (
            <article
              key={topic.id}
              className="card card-interactive"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                borderColor: isSelected ? 'var(--color-accent-strong)' : undefined,
                borderWidth: isSelected ? 2 : 1.5,
              }}
            >
              <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                <CardIllustration
                  illustrationKey={topic.illustrationKey}
                  size={74}
                  label={topic.name_vi}
                />
                <div style={{ flex: 1 }}>
                  <span className="badge" style={{ marginBottom: 6, fontSize: '0.72rem' }}>
                    {LEVEL_LABELS[topic.level]}
                  </span>
                  <h2 style={{ fontSize: '1.15rem' }}>{topic.name_vi}</h2>
                  <div style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', marginTop: 2 }}>
                    {activeLang === 'en' ? (
                      <>
                        <strong>{topic.name_en}</strong> •{' '}
                        <span className="zh-text">{topic.name_zh}</span>
                      </>
                    ) : (
                      <>
                        <strong className="zh-text">{topic.name_zh}</strong> ({topic.pinyin}) •{' '}
                        {topic.name_en}
                      </>
                    )}
                  </div>
                </div>
              </div>

              <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', flex: 1 }}>
                {topic.description_vi}
              </p>

              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.8rem',
                    marginBottom: 4,
                  }}
                >
                  <span>Tiến độ chủ đề</span>
                  <strong>
                    {learnedCount}/{cards.length} thẻ
                  </strong>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Link
                  to={`/lesson/${cards[0].id}?lang=${activeLang}`}
                  className="btn btn-primary btn-sm"
                  style={{ flex: 1 }}
                >
                  <BookOpen size={15} />
                  <span>Học thẻ</span>
                </Link>
                <Link
                  to={`/practice?topic=${topic.id}&lang=${activeLang}`}
                  className="btn btn-secondary btn-sm"
                >
                  <Gamepad2 size={15} />
                  <span>Luyện tập</span>
                </Link>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    const next = isSelected ? '' : topic.id;
                    setSelectedTopicId(next);
                    if (next) setSearchParams({ topic: next, lang: activeLang });
                    else setSearchParams({ lang: activeLang });
                  }}
                >
                  {isSelected ? 'Thu gọn' : 'Xem 3 thẻ'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Expanded Topic Cards Preview */}
      {selectedTopic && (
        <section className="card fade-in" style={{ borderColor: 'var(--color-accent-strong)' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
              marginBottom: 16,
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.3rem' }}>
                Danh sách thẻ trong chủ đề: {selectedTopic.name_vi} ({selectedTopic.name_en} •{' '}
                <span className="zh-text">{selectedTopic.name_zh}</span>)
              </h2>
            </div>
            <Link
              to={`/practice?topic=${selectedTopic.id}&lang=${activeLang}`}
              className="btn btn-primary btn-sm"
            >
              Luyện tập cả chủ đề này
            </Link>
          </div>
          <div className="grid-3">
            {getCardsByTopic(selectedTopic.id).map((card) => {
              const prog = progressMap[card.id];
              const status = prog?.status || 'new';
              return (
                <Link
                  key={card.id}
                  to={`/lesson/${card.id}?lang=${activeLang}`}
                  className="card card-interactive"
                  style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 16 }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <CardIllustration illustrationKey={card.image} size={64} label={card.meaning_vi} />
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>{card.word_en}</div>
                      <div className="zh-text" style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                        {card.word_zh}{' '}
                        <span className="pinyin-text" style={{ fontSize: '0.84rem' }}>
                          ({card.pinyin})
                        </span>
                      </div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                        {card.meaning_vi}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="badge" style={{ fontSize: '0.75rem' }}>
                      {getCardStatusLabelVi(status)}
                    </span>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-accent-strong)' }}>
                      Mở bài học →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

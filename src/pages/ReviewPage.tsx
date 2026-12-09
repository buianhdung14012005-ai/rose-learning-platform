import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, RotateCcw, Sparkles } from 'lucide-react';
import { FLASHCARDS } from '../data/flashcards';
import { TOPICS } from '../data/topics';
import { useApp } from '../contexts/AppContext';
import { buildChildLearningSummary } from '../utils/analytics';
import {
  formatNextReviewRelativeVi,
  getCardStatusLabelVi,
  getRatingPreviews,
} from '../utils/spacedRepetition';
import { CardIllustration } from '../components/common/CardIllustration';
import { WordAudio } from '../components/audio/WordAudio';
import { HelpTip } from '../components/common/HelpTip';
import type { DifficultyRating, Flashcard } from '../types';

export const ReviewPage: React.FC = () => {
  const { progressMap, activities, recordCardReview } = useApp();

  const summary = useMemo(
    () => buildChildLearningSummary(FLASHCARDS, TOPICS, progressMap, activities),
    [progressMap, activities],
  );

  const [sessionQueue, setSessionQueue] = useState<Flashcard[]>([]);
  const [sessionIdx, setSessionIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [completedInSession, setCompletedInSession] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);
  const [lastMsgVi, setLastMsgVi] = useState<string | null>(null);

  const learningCards = useMemo(
    () => FLASHCARDS.filter((c) => progressMap[c.id]?.status === 'learning'),
    [progressMap],
  );

  const masteredCards = useMemo(
    () => FLASHCARDS.filter((c) => progressMap[c.id]?.status === 'mastered'),
    [progressMap],
  );

  const startSession = (cards: Flashcard[]) => {
    if (cards.length === 0) return;
    setSessionQueue(cards);
    setSessionIdx(0);
    setRevealed(false);
    setCompletedInSession(0);
    setSessionDone(false);
    setLastMsgVi(null);
  };

  const currentCard = sessionQueue[sessionIdx] || null;
  const currentPreviews = useMemo(
    () => (currentCard ? getRatingPreviews(progressMap[currentCard.id], currentCard.id) : []),
    [currentCard, progressMap],
  );

  const handleRate = async (rating: DifficultyRating) => {
    if (!currentCard) return;
    const res = await recordCardReview(currentCard.id, rating);
    const nextText = formatNextReviewRelativeVi(res.progress.nextReviewAt);
    setLastMsgVi(
      `Thẻ “${currentCard.word_en} / ${currentCard.word_zh}” đã cập nhật lịch ôn: ${nextText}.`,
    );
    setCompletedInSession((n) => n + 1);

    if (sessionIdx + 1 < sessionQueue.length) {
      setSessionIdx((i) => i + 1);
      setRevealed(false);
    } else {
      setSessionDone(true);
    }
  };

  return (
    <div className="container page-section fade-in" style={{ maxWidth: 960 }}>
      <div className="page-header">
        <div>
          <span className="badge" style={{ marginBottom: 8 }}>
            Spaced Repetition – Ôn tập ngắt quãng
          </span>
          <h1 className="page-title">Khu vực ôn tập hôm nay</h1>
          <p className="page-subtitle">
            Lịch ôn tập dựa hoàn toàn trên kết quả học thật của hồ sơ hiện tại. Trẻ tự nhớ lại trước
            khi lật đáp án (Active Recall), rồi chọn mức ghi nhớ để hệ thống hẹn lần ôn tiếp theo.
          </p>
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <HelpTip title="Lịch ôn tập trong ROSE hoạt động thế nào?">
          Thẻ mới có khoảng ôn thử nghiệm 1 phút – 6 phút – 10 phút – 4 ngày tùy nút bé chọn. Khi bé
          nhớ tốt qua nhiều ngày khác nhau (1 → 3 → 7 → 15 → 30 ngày), thẻ mới chuyển sang{' '}
          <strong>Đã ghi nhớ ổn định</strong> — ROSE không đánh dấu “đã thuộc” chỉ sau một lần trả lời
          đúng.
        </HelpTip>
      </div>

      {/* Active Review Session View */}
      {sessionQueue.length > 0 && !sessionDone && currentCard ? (
        <section className="card fade-in" style={{ marginBottom: 24 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 14,
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <span className="badge">
              Thẻ ôn {sessionIdx + 1} / {sessionQueue.length}
            </span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setSessionQueue([])}
            >
              Thoát phiên ôn
            </button>
          </div>

          <div className="progress-track" style={{ marginBottom: 22 }}>
            <div
              className="progress-fill"
              style={{ width: `${Math.round(((sessionIdx + 1) / sessionQueue.length) * 100)}%` }}
            />
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 16,
              padding: '10px 0 18px',
            }}
          >
            <CardIllustration illustrationKey={currentCard.image} size={164} label={currentCard.meaning_vi} />

            {!revealed ? (
              <>
                <h2 style={{ fontSize: '1.35rem' }}>
                  Nhìn hình và tự nhớ lại từ tiếng Anh &amp; tiếng Trung nhé!
                </h2>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.94rem' }}>
                  Gợi ý nghĩa tiếng Việt: <strong>{currentCard.meaning_vi}</strong>
                </p>
                <p style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
                  Ba mẹ cho con 5–10 giây tự suy nghĩ trước khi bấm xem đáp án.
                </p>
                <button
                  id="review-reveal-btn"
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={() => setRevealed(true)}
                >
                  <Eye size={18} />
                  <span>Xem đáp án &amp; nghe phát âm</span>
                </button>
              </>
            ) : (
              <div className="fade-in" style={{ width: '100%', maxWidth: 640 }}>
                <div
                  style={{
                    padding: 18,
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--color-bg)',
                    border: '1.5px solid var(--color-border)',
                    marginBottom: 18,
                  }}
                >
                  <div style={{ fontSize: '1.65rem', fontWeight: 900 }}>{currentCard.word_en}</div>
                  <div className="zh-text" style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: 4 }}>
                    {currentCard.word_zh}{' '}
                    <span className="pinyin-text" style={{ fontSize: '1.05rem' }}>
                      ({currentCard.pinyin})
                    </span>
                  </div>
                  <div style={{ marginTop: 6, color: 'var(--color-text-muted)' }}>
                    Nghĩa: <strong>{currentCard.meaning_vi}</strong>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      gap: 10,
                      flexWrap: 'wrap',
                      marginTop: 12,
                    }}
                  >
                    <WordAudio word={currentCard.word_en} lang="en" compact />
                    <WordAudio word={currentCard.word_zh} lang="zh" compact />
                  </div>
                  <div
                    style={{
                      marginTop: 12,
                      paddingTop: 10,
                      borderTop: '1px solid var(--color-border)',
                      fontSize: '0.9rem',
                    }}
                  >
                    <div>{currentCard.example_en}</div>
                    <div className="zh-text">
                      {currentCard.example_zh} ({currentCard.example_pinyin})
                    </div>
                  </div>
                </div>

                <p style={{ fontWeight: 700, marginBottom: 10 }}>
                  Lần này bé nhớ thẻ này thế nào?
                </p>
                <div className="srs-grid">
                  {currentPreviews.map((item) => (
                    <button
                      key={item.rating}
                      type="button"
                      className={`srs-btn srs-btn-${item.rating}`}
                      onClick={() => void handleRate(item.rating)}
                    >
                      <strong>{item.labelVi}</strong>
                      <span style={{ fontSize: '0.76rem' }}>Ôn lại: {item.nextIntervalTextVi}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {lastMsgVi && (
            <div className="alert alert-info" style={{ marginTop: 12 }}>
              {lastMsgVi}
            </div>
          )}
        </section>
      ) : sessionDone ? (
        <section className="card fade-in" style={{ textAlign: 'center', marginBottom: 24, padding: 32 }}>
          <Sparkles size={36} style={{ margin: '0 auto 10px', color: 'var(--color-accent-strong)' }} />
          <h2 style={{ fontSize: '1.5rem', marginBottom: 8 }}>
            Tuyệt vời! Con đã ôn xong {completedInSession} thẻ rồi!
          </h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: 18 }}>
            {lastMsgVi || 'Lịch ôn tiếp theo của từng thẻ đã được lưu lại.'}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={() => setSessionQueue([])}>
              Xem tổng quan ôn tập
            </button>
            <Link to="/practice" className="btn btn-secondary">
              Làm thêm bài luyện tập
            </Link>
          </div>
        </section>
      ) : null}

      {/* Review Buckets Overview */}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>Đến hạn ôn tập</div>
          <div style={{ fontSize: '1.9rem', fontWeight: 900, marginTop: 4 }}>{summary.dueCount}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>Đang học / cần luyện</div>
          <div style={{ fontSize: '1.9rem', fontWeight: 900, marginTop: 4 }}>{learningCards.length}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>Cần luyện thêm (hay nhầm)</div>
          <div style={{ fontSize: '1.9rem', fontWeight: 900, marginTop: 4 }}>{summary.weakCards.length}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>Đã ghi nhớ ổn định</div>
          <div style={{ fontSize: '1.9rem', fontWeight: 900, marginTop: 4 }}>{masteredCards.length}</div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 14,
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.25rem' }}>
              {summary.dueCount > 0
                ? `Có ${summary.dueCount} thẻ đang chờ con ôn tập hôm nay`
                : summary.learnedCount > 0
                  ? 'Hôm nay chưa có thẻ nào trễ hạn!'
                  : 'Con chưa học thẻ nào để đưa vào lịch ôn tập'}
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginTop: 4 }}>
              {summary.dueCount > 0
                ? 'Hãy ôn ngay các thẻ đến hạn để củng cố trí nhớ dài hạn.'
                : summary.learnedCount > 0
                  ? 'Con có thể ôn sớm các thẻ đang học hoặc khám phá thêm thẻ mới ở mục Chủ đề.'
                  : 'Hãy mở một thẻ bất kỳ và tự đánh giá Again / Hard / Good / Easy để bắt đầu tạo lịch ôn tập.'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {summary.dueCount > 0 && (
              <button
                id="btn-start-due-review"
                type="button"
                className="btn btn-primary"
                onClick={() => startSession(summary.dueCards.map((d) => d.card))}
              >
                <RotateCcw size={17} />
                <span>Bắt đầu ôn {summary.dueCount} thẻ đến hạn</span>
              </button>
            )}
            {learningCards.length > 0 && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => startSession(learningCards)}
              >
                Ôn {learningCards.length} thẻ đang học
              </button>
            )}
            <Link to="/topics" className="btn btn-outline">
              Học thêm thẻ mới
            </Link>
          </div>
        </div>
      </div>

      {/* Card Lists */}
      {summary.learnedCount > 0 && (
        <section className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>Chi tiết lịch ôn tập các thẻ đã học</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {FLASHCARDS.filter((c) => progressMap[c.id] && progressMap[c.id].status !== 'new')
              .sort(
                (a, b) =>
                  (progressMap[a.id]?.nextReviewAt ?? 0) - (progressMap[b.id]?.nextReviewAt ?? 0),
              )
              .map((card) => {
                const p = progressMap[card.id];
                const isDueNow = summary.dueCards.some((d) => d.card.id === card.id);
                return (
                  <div
                    key={card.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      flexWrap: 'wrap',
                      padding: 12,
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--color-border)',
                      backgroundColor: 'var(--color-surface-soft)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <CardIllustration illustrationKey={card.image} size={48} label={card.meaning_vi} />
                      <div>
                        <div style={{ fontWeight: 800 }}>
                          {card.word_en} • <span className="zh-text">{card.word_zh}</span>{' '}
                          <span style={{ fontWeight: 500, color: 'var(--color-text-muted)' }}>
                            ({card.meaning_vi})
                          </span>
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                          Đã ôn {p.reviewCount} lần • Đúng {p.correctCount} / Nhầm {p.incorrectCount}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span className={`badge ${p.status === 'mastered' ? 'badge-success' : ''}`}>
                        {p.status === 'mastered' && <CheckCircle2 size={13} />}
                        {getCardStatusLabelVi(p.status)}
                      </span>
                      <span className={`badge ${isDueNow ? 'badge-warning' : 'badge-info'}`}>
                        {formatNextReviewRelativeVi(p.nextReviewAt)}
                      </span>
                      <Link to={`/lesson/${card.id}`} className="btn btn-outline btn-sm">
                        Mở thẻ
                      </Link>
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      )}
    </div>
  );
};

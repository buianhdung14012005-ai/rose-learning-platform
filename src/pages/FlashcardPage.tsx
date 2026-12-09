import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Eye,
  Gamepad2,
  QrCode,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { FLASHCARDS, getCardById, getCardsByTopic } from '../data/flashcards';
import { getTopicById } from '../data/topics';
import { CardIllustration } from '../components/common/CardIllustration';
import { WordAudio } from '../components/audio/WordAudio';
import { SentenceAudio } from '../components/audio/SentenceAudio';
import { DialogueAudio } from '../components/audio/DialogueAudio';
import { ParentGuidePanel } from '../components/flashcards/ParentGuidePanel';
import { QrCodeBox } from '../components/flashcards/QrCodeBox';
import { HelpTip } from '../components/common/HelpTip';
import { useApp } from '../contexts/AppContext';
import {
  formatNextReviewRelativeVi,
  getCardStatusLabelVi,
  getRatingPreviews,
} from '../utils/spacedRepetition';
import type { DifficultyRating, LearningLanguage } from '../types';

export const FlashcardPage: React.FC = () => {
  const { cardId } = useParams<{ cardId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const { progressMap, recordCardReview, preferences, user, firebaseConfigured } = useApp();

  const card = useMemo(() => {
    if (cardId) {
      const found = getCardById(cardId);
      if (found) return found;
    }
    return FLASHCARDS[0];
  }, [cardId]);

  const isNotFound = Boolean(cardId && !getCardById(cardId));
  const topic = getTopicById(card.topic);
  const topicCards = useMemo(() => getCardsByTopic(card.topic), [card.topic]);
  const cardIndexInTopic = topicCards.findIndex((c) => c.id === card.id);
  const prevCard = cardIndexInTopic > 0 ? topicCards[cardIndexInTopic - 1] : null;
  const nextCard =
    cardIndexInTopic >= 0 && cardIndexInTopic < topicCards.length - 1
      ? topicCards[cardIndexInTopic + 1]
      : null;

  const initialLang =
    (searchParams.get('lang') as LearningLanguage) || preferences.preferredLanguage || 'en';
  const [activeLang, setActiveLang] = useState<LearningLanguage>(initialLang);
  const [detailsCardId, setDetailsCardId] = useState<string | null>(null);
  const [showQr, setShowQr] = useState(false);
  const [savingRating, setSavingRating] = useState(false);
  const [ratingFeedback, setRatingFeedback] = useState<{ cardId: string; msg: string } | null>(null);
  const [ratingError, setRatingError] = useState<{ cardId: string; msg: string } | null>(null);

  const showDetails = detailsCardId === card.id;
  const setShowDetails = (updater: (v: boolean) => boolean) => {
    setDetailsCardId(updater(showDetails) ? card.id : null);
  };
  const ratingFeedbackVi = ratingFeedback?.cardId === card.id ? ratingFeedback.msg : null;
  const ratingErrorVi = ratingError?.cardId === card.id ? ratingError.msg : null;

  const progress = progressMap[card.id];
  const ratingPreviews = useMemo(
    () => getRatingPreviews(progress, card.id),
    [progress, card.id],
  );

  const handleRate = async (rating: DifficultyRating) => {
    setSavingRating(true);
    setRatingFeedback(null);
    setRatingError(null);
    const result = await recordCardReview(card.id, rating);
    setSavingRating(false);

    const nextText = formatNextReviewRelativeVi(result.progress.nextReviewAt);
    if (result.errorVi) {
      setRatingError({ cardId: card.id, msg: result.errorVi });
    } else if (result.savedToCloud) {
      setRatingFeedback({
        cardId: card.id,
        msg: `Đã lưu lên Cloud Firestore! Lịch ôn tiếp theo của thẻ này: ${nextText}.`,
      });
    } else {
      setRatingFeedback({
        cardId: card.id,
        msg: `Đã lưu trên thiết bị này! Lịch ôn tiếp theo của thẻ này: ${nextText}.${
          !firebaseConfigured || !user ? ' (Đăng nhập Firebase để đồng bộ đám mây.)' : ''
        }`,
      });
    }
  };

  if (isNotFound) {
    return (
      <div className="container page-section">
        <div className="card" style={{ maxWidth: 560, margin: '0 auto', textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.45rem', marginBottom: 8 }}>Không tìm thấy thẻ học này</h1>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: 18 }}>
            Mã QR hoặc đường dẫn <code>/lesson/{cardId}</code> không khớp với thẻ nào trong bộ 30 thẻ
            hiện có.
          </p>
          <Link to="/topics" className="btn btn-primary">
            Quay lại danh sách chủ đề
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-section fade-in" style={{ maxWidth: 920 }}>
      {/* Top Navigation & Topic Breadcrumb */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/topics" className="btn btn-outline btn-sm">
            <ArrowLeft size={15} />
            <span>Chủ đề</span>
          </Link>
          {topic && (
            <span className="badge">
              {topic.name_vi} ({cardIndexInTopic + 1}/{topicCards.length})
            </span>
          )}
          <span className="badge badge-info">
            {getCardStatusLabelVi(progress?.status || 'new')}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setShowQr((v) => !v)}
          >
            <QrCode size={15} />
            <span>{showQr ? 'Ẩn mã QR' : 'Mã QR thẻ này'}</span>
          </button>
          <Link to={`/practice?topic=${card.topic}&lang=${activeLang}`} className="btn btn-secondary btn-sm">
            <Gamepad2 size={15} />
            <span>Luyện tập chủ đề</span>
          </Link>
        </div>
      </div>

      {/* Optional QR Box for physical card verification */}
      {showQr && (
        <div
          className="card fade-in"
          style={{
            marginBottom: 18,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            flexWrap: 'wrap',
            backgroundColor: 'var(--color-surface-soft)',
          }}
        >
          <QrCodeBox cardId={card.id} size={108} showCaption={false} />
          <div style={{ flex: 1, minWidth: 220 }}>
            <h2 style={{ fontSize: '1.05rem', marginBottom: 4 }}>
              Mã QR riêng của thẻ: {card.word_en} • {card.word_zh}
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', marginBottom: 6 }}>
              Quét mã QR này bằng điện thoại sẽ mở thẳng bài học này (<code>/lesson/{card.id}</code>).
            </p>
            <Link to="/cards" style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--color-accent-strong)' }}>
              Xem toàn bộ 30 thẻ ROSE Cards bản in →
            </Link>
          </div>
        </div>
      )}

      {/* Main Flashcard Stage — clean, uncluttered focus */}
      <article className="card" style={{ marginBottom: 20, padding: 26 }}>
        <div
          style={{
            display: 'flex',
            gap: 28,
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <CardIllustration illustrationKey={card.image} size={172} label={card.meaning_vi} />
            <span
              style={{
                fontSize: '0.86rem',
                fontWeight: 700,
                padding: '4px 12px',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'var(--color-secondary)',
              }}
            >
              Nghĩa: {card.meaning_vi}
            </span>
          </div>

          <div style={{ flex: 1, minWidth: 250, display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* English Block */}
            <div
              style={{
                padding: 16,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-bg)',
                border: '1.5px solid var(--color-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--color-text-muted)' }}>
                  ENGLISH – TIẾNG ANH
                </div>
                <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: 900, marginTop: 2 }}>
                  {card.word_en}
                </h1>
              </div>
              <WordAudio word={card.word_en} lang="en" showSlowOption />
            </div>

            {/* Simplified Chinese Block */}
            <div
              style={{
                padding: 16,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-bg)',
                border: '1.5px solid var(--color-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--color-text-muted)' }}>
                  中文 – TIẾNG TRUNG GIẢN THỂ
                </div>
                <div
                  className="zh-text"
                  style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.3rem)', fontWeight: 700, lineHeight: 1.2, marginTop: 2 }}
                >
                  {card.word_zh}
                </div>
                <div className="pinyin-text" style={{ fontSize: '1.05rem', marginTop: 2 }}>
                  {card.pinyin}
                </div>
              </div>
              <WordAudio word={card.word_zh} lang="zh" showSlowOption />
            </div>

            {/* Primary Example Preview */}
            <div
              style={{
                padding: '12px 16px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-secondary)',
              }}
            >
              <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: 4 }}>
                Câu mẫu giao tiếp nhanh:
              </div>
              <div style={{ fontWeight: 700 }}>{card.example_en}</div>
              <div className="zh-text" style={{ fontWeight: 600, marginTop: 2 }}>
                {card.example_zh}{' '}
                <span className="pinyin-text" style={{ fontSize: '0.86rem' }}>
                  ({card.example_pinyin})
                </span>
              </div>
              <div style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)', marginTop: 2 }}>
                → {card.example_vi}
              </div>
            </div>
          </div>
        </div>

        {/* Toggle Details Button (prevents cognitive overload for kids!) */}
        <div
          style={{
            marginTop: 20,
            paddingTop: 18,
            borderTop: '1.5px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <button
            id="btn-toggle-card-details"
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowDetails((v) => !v)}
            aria-expanded={showDetails}
          >
            <Eye size={17} />
            <span>
              {showDetails
                ? 'Thu gọn câu ví dụ & hội thoại'
                : 'Xem chi tiết: Nghe câu mẫu, ngữ cảnh & hội thoại'}
            </span>
            {showDetails ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
          </button>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={!prevCard}
              onClick={() => prevCard && navigate(`/lesson/${prevCard.id}?lang=${activeLang}`)}
            >
              <ArrowLeft size={15} />
              <span>Thẻ trước</span>
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={!nextCard}
              onClick={() => nextCard && navigate(`/lesson/${nextCard.id}?lang=${activeLang}`)}
            >
              <span>Thẻ tiếp theo</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

        {/* Expandable Details: Sentence Audio, Context, Dialogue Audio */}
        {showDetails && (
          <div
            className="fade-in"
            style={{
              marginTop: 20,
              paddingTop: 20,
              borderTop: '1.5px dashed var(--color-border-strong)',
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.1rem', marginBottom: 8 }}>Ngữ cảnh sử dụng</h2>
              <p style={{ fontSize: '0.94rem', color: 'var(--color-text-muted)' }}>
                {card.context_vi}
              </p>
            </div>

            <div className="grid-2">
              <div
                style={{
                  padding: 16,
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--color-bg)',
                  border: '1px solid var(--color-border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <span className="badge" style={{ alignSelf: 'flex-start' }}>
                  Câu ví dụ Tiếng Anh
                </span>
                <p style={{ fontWeight: 800, fontSize: '1.05rem' }}>{card.example_en}</p>
                <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                  Nghĩa: {card.example_vi}
                </p>
                <SentenceAudio sentence={card.example_en} lang="en" />
              </div>

              <div
                style={{
                  padding: 16,
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--color-bg)',
                  border: '1px solid var(--color-border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <span className="badge" style={{ alignSelf: 'flex-start' }}>
                  Câu ví dụ Tiếng Trung giản thể
                </span>
                <p className="zh-text" style={{ fontWeight: 700, fontSize: '1.18rem' }}>
                  {card.example_zh}
                </p>
                <p className="pinyin-text" style={{ fontSize: '0.92rem' }}>
                  {card.example_pinyin}
                </p>
                <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                  Nghĩa: {card.example_vi}
                </p>
                <SentenceAudio sentence={card.example_zh} lang="zh" allowPhraseBreakdown={false} />
              </div>
            </div>

            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 10,
                  marginBottom: 12,
                }}
              >
                <h2 style={{ fontSize: '1.15rem' }}>Hội thoại tình huống ngắn</h2>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${activeLang === 'en' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setActiveLang('en')}
                  >
                    Nghe cả bài bằng EN
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${activeLang === 'zh' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setActiveLang('zh')}
                  >
                    Nghe cả bài bằng 中文
                  </button>
                </div>
              </div>
              <DialogueAudio dialogue={card.dialogue} activeLang={activeLang} />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: '0.82rem',
                color: 'var(--color-text-muted)',
              }}
            >
              <Info size={15} />
              <span>{card.audio.note_vi}</span>
            </div>
          </div>
        )}
      </article>

      {/* Spaced Repetition Self-Rating Section */}
      <section className="card" style={{ marginBottom: 20 }}>
        <div style={{ marginBottom: 12 }}>
          <h2 style={{ fontSize: '1.2rem' }}>Bé nhớ thẻ này ở mức nào? (Lịch ôn Spaced Repetition)</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginTop: 4 }}>
            Sau khi nghe và tự đọc lại, bé chọn một nút bên dưới để ROSE tự sắp lịch ôn tập phù hợp
            (tham số thử nghiệm MVP).
          </p>
        </div>

        <div className="srs-grid">
          {ratingPreviews.map((item) => (
            <button
              key={item.rating}
              id={`srs-btn-${item.rating}`}
              type="button"
              disabled={savingRating}
              onClick={() => void handleRate(item.rating)}
              className={`srs-btn srs-btn-${item.rating}`}
            >
              <strong style={{ fontSize: '0.95rem' }}>{item.labelVi}</strong>
              <span style={{ fontSize: '0.78rem', opacity: 0.9 }}>{item.descriptionVi}</span>
              <span
                style={{
                  marginTop: 4,
                  fontSize: '0.76rem',
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: 'rgba(255,255,255,0.75)',
                }}
              >
                Ôn lại: {item.nextIntervalTextVi}
              </span>
            </button>
          ))}
        </div>

        {ratingFeedbackVi && (
          <div className="alert alert-success" role="status" style={{ marginTop: 14 }}>
            <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{ratingFeedbackVi}</span>
          </div>
        )}
        {ratingErrorVi && (
          <div className="alert alert-warning" role="alert" style={{ marginTop: 14 }}>
            {ratingErrorVi}
          </div>
        )}
      </section>

      {/* Inline quick tip */}
      <div style={{ marginBottom: 20 }}>
        <HelpTip title="Mẹo dùng nút loa hiệu quả cho ba mẹ">
          Nút <strong>Nghe EN</strong> chỉ phát tiếng Anh, nút <strong>Nghe 中文</strong> chỉ phát tiếng
          Trung (không đọc lẫn Pinyin hay tiếng Việt). Nếu từ hơi nhanh với bé, hãy bấm nút{' '}
          <strong>Đọc chậm</strong> ngay bên cạnh.
        </HelpTip>
      </div>

      {/* Mandatory Parent Guide Panel directly in every lesson */}
      <ParentGuidePanel card={card} defaultOpen />
    </div>
  );
};

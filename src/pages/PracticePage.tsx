import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Award, Play, RotateCcw } from 'lucide-react';
import { FLASHCARDS, getCardsByTopic } from '../data/flashcards';
import { TOPICS } from '../data/topics';
import { PracticeEngine, type ExerciseMode } from '../components/practice/PracticeEngine';
import { HelpTip } from '../components/common/HelpTip';
import { useApp } from '../contexts/AppContext';
import type { LearningLanguage } from '../types';

const EXERCISE_MODES: { id: ExerciseMode; name: string; desc: string }[] = [
  { id: 'mixed-practice', name: 'Tổng hợp Active Recall', desc: 'Kết hợp nhiều dạng bài ngắn thú vị' },
  { id: 'image-recall', name: 'Nhìn hình – Nhớ từ', desc: 'Tự nhớ từ trước khi lật đáp án' },
  { id: 'multiple-choice', name: 'Chọn đáp án đúng', desc: 'Trắc nghiệm 4 lựa chọn trực quan' },
  { id: 'match-image', name: 'Ghép từ với hình ảnh', desc: 'Nối 3 cặp từ và hình minh họa' },
  { id: 'listen-choose', name: 'Nghe và chọn từ', desc: 'Nghe phát âm rồi chọn hình đúng' },
  { id: 'fill-blank', name: 'Điền từ còn thiếu', desc: 'Hoàn thành câu giao tiếp có gợi ý' },
  { id: 'sentence-order', name: 'Sắp xếp từ thành câu', desc: 'Ghép các mảnh từ đúng thứ tự' },
  { id: 'situation-choice', name: 'Chọn câu theo tình huống', desc: 'Ứng dụng ngôn ngữ vào ngữ cảnh thật' },
  { id: 'dialogue-practice', name: 'Luyện hội thoại đơn giản', desc: 'Nghe lời mở đầu và chọn câu đáp' },
];

export const PracticePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { preferences, recordActivity, recordCardReview } = useApp();

  const [topicId, setTopicId] = useState<string>(searchParams.get('topic') || 'all');
  const [language, setLanguage] = useState<LearningLanguage>(
    (searchParams.get('lang') as LearningLanguage) || preferences.preferredLanguage || 'en',
  );
  const [mode, setMode] = useState<ExerciseMode>('mixed-practice');
  const [started, setStarted] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [summaryResult, setSummaryResult] = useState<{
    correctAnswers: number;
    totalQuestions: number;
    savedToCloud: boolean;
  } | null>(null);

  const selectedCards = useMemo(() => {
    if (topicId === 'all') return FLASHCARDS.slice(0, 6);
    const list = getCardsByTopic(topicId);
    return list.length > 0 ? list : FLASHCARDS.slice(0, 3);
  }, [topicId]);

  const handleStart = () => {
    setSummaryResult(null);
    setRunKey((k) => k + 1);
    setStarted(true);
  };

  const handleComplete = async (res: {
    correctAnswers: number;
    totalQuestions: number;
    cardResults: { cardId: string; correct: boolean }[];
  }) => {
    const score =
      res.totalQuestions > 0 ? Math.round((res.correctAnswers / res.totalQuestions) * 100) : 0;

    // Update SRS progress honestly for practiced cards
    for (const item of res.cardResults) {
      await recordCardReview(item.cardId, item.correct ? 'good' : 'again');
    }

    const actRes = await recordActivity({
      activityType: mode,
      topicId,
      language,
      score,
      correctAnswers: res.correctAnswers,
      totalQuestions: res.totalQuestions,
    });

    setStarted(false);
    setSummaryResult({
      correctAnswers: res.correctAnswers,
      totalQuestions: res.totalQuestions,
      savedToCloud: actRes.savedToCloud,
    });
  };

  return (
    <div className="container page-section fade-in">
      <div className="page-header">
        <div>
          <span className="badge" style={{ marginBottom: 8 }}>
            Active Recall – Luyện tập chủ động
          </span>
          <h1 className="page-title">Khu vực luyện tập</h1>
          <p className="page-subtitle">
            8 dạng bài tập ngắn giúp bé tự nhớ lại từ vựng, câu mẫu và hội thoại. Luôn có gợi ý và giải
            thích tiếng Việt nhẹ nhàng sau mỗi câu trả lời.
          </p>
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <HelpTip title="Ba mẹ hỗ trợ con làm bài luyện tập thế nào?">
          Hãy để con tự suy nghĩ và bấm đáp án trước. Nếu con chọn chưa đúng, ROSE sẽ giải thích bằng
          tiếng Việt và cho con nghe lại phát âm — ba mẹ chỉ cần động viên con thử lại nhé!
        </HelpTip>
      </div>

      {/* Completion Result Card */}
      {summaryResult && !started && (
        <section className="card fade-in" style={{ maxWidth: 660, margin: '0 auto 24px', textAlign: 'center', padding: 30 }}>
          <Award size={44} style={{ margin: '0 auto 10px', color: 'var(--color-accent-strong)' }} />
          <h2 style={{ fontSize: '1.5rem', marginBottom: 8 }}>
            Hoàn thành bài luyện tập!
          </h2>
          <p style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 6 }}>
            Con trả lời đúng {summaryResult.correctAnswers} / {summaryResult.totalQuestions} câu
          </p>
          <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: 18 }}>
            {summaryResult.savedToCloud
              ? 'Kết quả và lịch ôn tập đã được lưu lên Cloud Firestore.'
              : 'Kết quả và lịch ôn tập đã được lưu trên thiết bị này.'}{' '}
            Mỗi lần luyện tập là một bước giúp trí nhớ vững hơn!
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={handleStart}>
              <RotateCcw size={16} />
              <span>Luyện lại lượt nữa</span>
            </button>
            <Link to="/review" className="btn btn-secondary">
              Xem lịch ôn tập
            </Link>
            <Link to="/dashboard" className="btn btn-outline">
              Về Dashboard
            </Link>
          </div>
        </section>
      )}

      {started ? (
        <div>
          <div style={{ maxWidth: 780, margin: '0 auto 14px', display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setStarted(false)}>
              Đổi dạng bài / chủ đề
            </button>
          </div>
          <PracticeEngine
            key={runKey}
            cards={selectedCards}
            language={language}
            mode={mode}
            onComplete={(res) => void handleComplete(res)}
          />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Topic & Language Controls */}
          <section className="card">
            <h2 style={{ fontSize: '1.18rem', marginBottom: 14 }}>1. Chọn chủ đề và ngôn ngữ luyện tập</h2>
            <div className="grid-2">
              <div className="field">
                <label htmlFor="practice-topic" className="field-label">
                  Chủ đề
                </label>
                <select
                  id="practice-topic"
                  className="select"
                  value={topicId}
                  onChange={(e) => setTopicId(e.target.value)}
                >
                  <option value="all">Tổng hợp nhiều chủ đề</option>
                  {TOPICS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name_vi} ({t.name_en} – {t.name_zh})
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <span className="field-label">Ngôn ngữ bài tập</span>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className={`btn ${language === 'en' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setLanguage('en')}
                  >
                    English – Tiếng Anh
                  </button>
                  <button
                    type="button"
                    className={`btn ${language === 'zh' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setLanguage('zh')}
                  >
                    中文 – Tiếng Trung
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Mode Selection */}
          <section className="card">
            <h2 style={{ fontSize: '1.18rem', marginBottom: 14 }}>2. Chọn dạng bài tập Active Recall</h2>
            <div className="grid-3" style={{ gap: 12 }}>
              {EXERCISE_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className="card"
                  style={{
                    padding: 16,
                    textAlign: 'left',
                    borderColor: mode === m.id ? 'var(--color-accent-strong)' : undefined,
                    borderWidth: mode === m.id ? 2 : 1.5,
                    backgroundColor: mode === m.id ? 'var(--color-secondary)' : 'var(--color-surface-soft)',
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: '0.98rem' }}>{m.name}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', marginTop: 4 }}>
                    {m.desc}
                  </div>
                </button>
              ))}
            </div>

            <div style={{ marginTop: 20 }}>
              <button
                id="btn-start-practice"
                type="button"
                className="btn btn-primary btn-lg"
                onClick={handleStart}
              >
                <Play size={18} />
                <span>Bắt đầu luyện tập ngay</span>
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

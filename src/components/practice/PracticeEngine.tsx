import React, { useMemo, useState } from 'react';
import { CheckCircle2, Eye, HelpCircle, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import type { Flashcard, LearningLanguage, PracticeActivityType } from '../../types';
import { FLASHCARDS } from '../../data/flashcards';
import { CardIllustration } from '../common/CardIllustration';
import { AudioButton } from '../audio/AudioButton';

export type ExerciseMode = Exclude<PracticeActivityType, 'flashcard-review'>;

interface PracticeEngineProps {
  cards: Flashcard[];
  language: LearningLanguage;
  mode: ExerciseMode;
  onComplete: (result: {
    correctAnswers: number;
    totalQuestions: number;
    cardResults: { cardId: string; correct: boolean }[];
  }) => void;
}

interface BuiltQuestion {
  id: string;
  kind: Exclude<ExerciseMode, 'mixed-practice'>;
  card: Flashcard;
  options?: Flashcard[];
  sentenceOptions?: { text: string; subtext?: string; correct: boolean; explanationVi: string }[];
  orderedTokens?: string[];
  shuffledTokens?: string[];
  matchCards?: Flashcard[];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickDistractors(target: Flashcard, count: number): Flashcard[] {
  const pool = FLASHCARDS.filter((c) => c.id !== target.id);
  return shuffle(pool).slice(0, count);
}

function tokenizeSentence(card: Flashcard, lang: LearningLanguage): string[] {
  if (lang === 'en') {
    return card.example_en
      .replace(/[.!?]+$/, '')
      .split(/\s+/)
      .filter(Boolean);
  }
  // For Simplified Chinese, chunk into readable 1–2 char tokens (keep main word intact!)
  const sentence = card.example_zh.replace(/[。！？，、]+/g, '');
  const word = card.word_zh;
  const idx = sentence.indexOf(word);
  if (idx >= 0) {
    const before = sentence.slice(0, idx);
    const after = sentence.slice(idx + word.length);
    const chunkStr = (s: string): string[] => {
      const out: string[] = [];
      for (let i = 0; i < s.length; i += 2) {
        out.push(s.slice(i, i + 2));
      }
      return out;
    };
    return [...chunkStr(before), word, ...chunkStr(after)].filter(Boolean);
  }
  const chunks: string[] = [];
  for (let i = 0; i < sentence.length; i += 2) {
    chunks.push(sentence.slice(i, i + 2));
  }
  return chunks;
}

function buildQuestions(cards: Flashcard[], language: LearningLanguage, mode: ExerciseMode): BuiltQuestion[] {
  const selected = cards.slice(0, 6);
  const allSingleKinds: Exclude<ExerciseMode, 'mixed-practice'>[] = [
    'image-recall',
    'multiple-choice',
    'listen-choose',
    'fill-blank',
    'sentence-order',
    'situation-choice',
    'dialogue-practice',
  ];

  if (mode === 'match-image') {
    const group = selected.length >= 3 ? selected.slice(0, 3) : FLASHCARDS.slice(0, 3);
    return [
      {
        id: 'match-round-1',
        kind: 'match-image',
        card: group[0],
        matchCards: group,
      },
    ];
  }

  return selected.map((card, idx) => {
    const kind: Exclude<ExerciseMode, 'mixed-practice'> =
      mode === 'mixed-practice' ? allSingleKinds[idx % allSingleKinds.length] : mode;

    if (kind === 'multiple-choice' || kind === 'listen-choose') {
      const options = shuffle([card, ...pickDistractors(card, 3)]);
      return { id: `${card.id}-${idx}`, kind, card, options };
    }

    if (kind === 'sentence-order') {
      const orderedTokens = tokenizeSentence(card, language);
      let shuffledTokens = shuffle(orderedTokens);
      if (shuffledTokens.join('|') === orderedTokens.join('|') && orderedTokens.length > 1) {
        shuffledTokens = [...orderedTokens.slice(1), orderedTokens[0]];
      }
      return {
        id: `${card.id}-${idx}`,
        kind,
        card,
        orderedTokens,
        shuffledTokens,
      };
    }

    if (kind === 'situation-choice') {
      const opts =
        language === 'en'
          ? shuffle([
              {
                text: card.example_en,
                subtext: card.example_vi,
                correct: true,
                explanationVi: `Câu đúng là “${card.example_en}” (${card.example_vi}) vì khớp đúng tình huống.`,
              },
              ...card.practice.situationDistractorsEn.map((d) => ({
                text: d,
                correct: false,
                explanationVi: `Câu “${d}” thuộc tình huống khác. Hãy chọn câu nói đúng ngữ cảnh nhé.`,
              })),
            ])
          : shuffle([
              {
                text: card.example_zh,
                subtext: card.example_pinyin,
                correct: true,
                explanationVi: `Câu đúng là “${card.example_zh}” (${card.example_pinyin}) – ${card.example_vi}.`,
              },
              ...card.practice.situationDistractorsZh.map((d) => ({
                text: d.zh,
                subtext: d.pinyin,
                correct: false,
                explanationVi: `Câu “${d.zh}” nghĩa là “${d.vi}”, chưa khớp tình huống này.`,
              })),
            ]);
      return { id: `${card.id}-${idx}`, kind, card, sentenceOptions: opts };
    }

    if (kind === 'dialogue-practice') {
      const replyTurn = card.dialogue[1] || card.dialogue[0];
      const otherCards = pickDistractors(card, 2);
      const opts = shuffle([
        {
          text: language === 'en' ? replyTurn.en : replyTurn.zh,
          subtext: language === 'en' ? undefined : replyTurn.pinyin,
          correct: true,
          explanationVi: `Câu đáp tự nhiên là “${language === 'en' ? replyTurn.en : replyTurn.zh}” (${replyTurn.vi}).`,
        },
        ...otherCards.map((other) => {
          const otherReply = other.dialogue[1] || other.dialogue[0];
          return {
            text: language === 'en' ? otherReply.en : otherReply.zh,
            subtext: language === 'en' ? undefined : otherReply.pinyin,
            correct: false,
            explanationVi: `Câu này nghĩa là “${otherReply.vi}”, thuộc một cuộc trò chuyện khác.`,
          };
        }),
      ]);
      return { id: `${card.id}-${idx}`, kind, card, sentenceOptions: opts };
    }

    return { id: `${card.id}-${idx}`, kind, card };
  });
}

export const PracticeEngine: React.FC<PracticeEngineProps> = ({
  cards,
  language,
  mode,
  onComplete,
}) => {
  const questions = useMemo(() => buildQuestions(cards, language, mode), [cards, language, mode]);

  const [qIdx, setQIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [explanationVi, setExplanationVi] = useState('');
  const [results, setResults] = useState<{ cardId: string; correct: boolean }[]>([]);

  // Per-mode interactive states
  const [recallRevealed, setRecallRevealed] = useState(false);
  const [fillInput, setFillInput] = useState('');
  const [pickedTokenIndices, setPickedTokenIndices] = useState<number[]>([]);

  // Match-image state
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchWrongAttempts, setMatchWrongAttempts] = useState(0);

  const q = questions[qIdx];

  const resetQuestionState = () => {
    setShowHint(false);
    setAnswered(false);
    setIsCorrect(false);
    setExplanationVi('');
    setRecallRevealed(false);
    setFillInput('');
    setPickedTokenIndices([]);
    setSelectedWordId(null);
    setMatchedIds([]);
    setMatchWrongAttempts(0);
  };

  const finishQuestion = (correct: boolean, explanation: string, cardId: string) => {
    setAnswered(true);
    setIsCorrect(correct);
    setExplanationVi(explanation);
    setResults((prev) => [...prev, { cardId, correct }]);
  };

  const handleNext = () => {
    if (qIdx + 1 < questions.length) {
      setQIdx((i) => i + 1);
      resetQuestionState();
    } else {
      const correctCount = results.filter((r) => r.correct).length;
      onComplete({
        correctAnswers: correctCount,
        totalQuestions: results.length,
        cardResults: results,
      });
    }
  };

  const matchWordList = useMemo(
    () => (q?.matchCards ? shuffle(q.matchCards) : []),
    [q],
  );
  const matchImgList = useMemo(
    () => (q?.matchCards ? shuffle(q.matchCards) : []),
    [q],
  );
  const fillBlankChips = useMemo(() => {
    if (!q || q.kind !== 'fill-blank') return [];
    const correct =
      language === 'en' ? q.card.practice.fillBlankEn.answer : q.card.practice.fillBlankZh.answer;
    const distractors = pickDistractors(q.card, 2).map((d) =>
      language === 'en' ? d.practice.fillBlankEn.answer : d.practice.fillBlankZh.answer,
    );
    return shuffle([correct, ...distractors]);
  }, [q, language]);

  if (!q) return null;

  const targetWord = language === 'en' ? q.card.word_en : q.card.word_zh;
  const targetSentence = language === 'en' ? q.card.example_en : q.card.example_zh;

  const kindLabelMap: Record<Exclude<ExerciseMode, 'mixed-practice'>, string> = {
    'image-recall': 'Nhìn hình – Nhớ từ (Active Recall)',
    'multiple-choice': 'Chọn đáp án đúng',
    'match-image': 'Ghép từ với hình ảnh',
    'listen-choose': 'Nghe và chọn từ',
    'fill-blank': 'Điền từ còn thiếu',
    'sentence-order': 'Sắp xếp từ thành câu',
    'situation-choice': 'Chọn câu phù hợp với tình huống',
    'dialogue-practice': 'Luyện hội thoại đơn giản',
  };

  const handleMatchImageClick = (imgCardId: string) => {
    if (!selectedWordId || matchedIds.includes(imgCardId) || answered) return;
    if (selectedWordId === imgCardId) {
      const nextMatched = [...matchedIds, imgCardId];
      setMatchedIds(nextMatched);
      setSelectedWordId(null);
      if (q.matchCards && nextMatched.length === q.matchCards.length) {
        const perfect = matchWrongAttempts === 0;
        const allResults = q.matchCards.map((c) => ({ cardId: c.id, correct: perfect }));
        setAnswered(true);
        setIsCorrect(true);
        setExplanationVi(
          perfect
            ? 'Xuất sắc! Con đã ghép đúng cả 3 cặp từ và hình ngay từ lần đầu!'
            : `Con đã ghép xong cả 3 cặp (có ${matchWrongAttempts} lần thử lại). Làm tốt lắm!`,
        );
        setResults((prev) => [...prev, ...allResults]);
      }
    } else {
      setMatchWrongAttempts((n) => n + 1);
      setExplanationVi('Chưa khớp cặp này rồi! Con thử nhìn kỹ hình hoặc bấm nút gợi ý nhé.');
    }
  };

  const handleCheckFillBlank = (e: React.FormEvent) => {
    e.preventDefault();
    if (answered) return;
    const expected =
      language === 'en'
        ? q.card.practice.fillBlankEn.answer.trim().toLowerCase()
        : q.card.practice.fillBlankZh.answer.trim();
    const userVal = fillInput.trim().toLowerCase();
    const ok =
      language === 'en'
        ? userVal === expected
        : fillInput.trim() === expected ||
          userVal === q.card.practice.fillBlankZh.answerPinyin.toLowerCase();

    finishQuestion(
      ok,
      ok
        ? `Chính xác! Câu đầy đủ là: “${targetSentence}” (${q.card.example_vi}).`
        : `Đáp án đúng là “${
            language === 'en'
              ? q.card.practice.fillBlankEn.answer
              : `${q.card.practice.fillBlankZh.answer} (${q.card.practice.fillBlankZh.answerPinyin})`
          }”. Câu hoàn chỉnh: “${targetSentence}” – ${q.card.example_vi}.`,
      q.card.id,
    );
  };

  const handleCheckSentenceOrder = () => {
    if (!q.orderedTokens || !q.shuffledTokens || answered) return;
    const built = pickedTokenIndices.map((idx) => q.shuffledTokens![idx]);
    const ok = built.join('') === q.orderedTokens.join('');
    finishQuestion(
      ok,
      ok
        ? `Tuyệt vời! Con đã xếp đúng câu “${targetSentence}” (${q.card.example_vi}).`
        : `Thứ tự đúng là: “${targetSentence}” (${q.card.example_vi}). Con nghe lại loa và thử đọc theo nhé!`,
      q.card.id,
    );
  };

  return (
    <div className="card fade-in" style={{ maxWidth: 780, margin: '0 auto' }}>
      {/* Progress Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap',
          marginBottom: 12,
        }}
      >
        <span className="badge">{kindLabelMap[q.kind]}</span>
        <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-text-muted)' }}>
          Câu {qIdx + 1} / {questions.length}
        </span>
      </div>
      <div className="progress-track" style={{ marginBottom: 22 }}>
        <div
          className="progress-fill"
          style={{ width: `${Math.round(((qIdx + 1) / questions.length) * 100)}%` }}
        />
      </div>

      {/* 1. IMAGE RECALL (Pure Active Recall) */}
      {q.kind === 'image-recall' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, textAlign: 'center' }}>
          <CardIllustration illustrationKey={q.card.image} size={160} label={q.card.meaning_vi} />
          <h2 style={{ fontSize: '1.25rem' }}>
            Nhìn hình và tự nhớ từ {language === 'en' ? 'tiếng Anh' : 'tiếng Trung'} nhé!
          </h2>
          {showHint && (
            <div className="alert alert-info">
              <strong>Gợi ý:</strong> Nghĩa tiếng Việt là <strong>{q.card.meaning_vi}</strong>
              {language === 'en'
                ? `, bắt đầu bằng chữ “${q.card.word_en[0]}”.`
                : `, phiên âm Pinyin: ${q.card.pinyin}.`}
            </div>
          )}

          {!recallRevealed ? (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setShowHint(true)}
                disabled={showHint}
              >
                <HelpCircle size={16} />
                <span>Gợi ý</span>
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setRecallRevealed(true)}
              >
                <Eye size={16} />
                <span>Xem đáp án</span>
              </button>
            </div>
          ) : (
            <div className="fade-in" style={{ width: '100%' }}>
              <div
                style={{
                  padding: 16,
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--color-bg)',
                  border: '1.5px solid var(--color-border)',
                  marginBottom: 14,
                }}
              >
                <div className={language === 'zh' ? 'zh-text' : ''} style={{ fontSize: '1.65rem', fontWeight: 900 }}>
                  {targetWord}
                </div>
                {language === 'zh' && <div className="pinyin-text">{q.card.pinyin}</div>}
                <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginTop: 4 }}>
                  Nghĩa: {q.card.meaning_vi}
                </div>
                <div style={{ marginTop: 10 }}>
                  <AudioButton text={targetWord} lang={language} compact />
                </div>
              </div>
              {!answered && (
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() =>
                      finishQuestion(
                        true,
                        `Giỏi lắm! Con đã tự nhớ được “${targetWord}” (${q.card.meaning_vi}).`,
                        q.card.id,
                      )
                    }
                  >
                    <CheckCircle2 size={17} />
                    <span>Con đã nhớ đúng!</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() =>
                      finishQuestion(
                        false,
                        `Không sao đâu! ROSE đã ghi nhớ để nhắc con ôn lại từ “${targetWord}” (${q.card.meaning_vi}) sớm nhé.`,
                        q.card.id,
                      )
                    }
                  >
                    <RotateCcw size={17} />
                    <span>Con chưa nhớ, ôn lại nhé</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 2. MULTIPLE CHOICE */}
      {q.kind === 'multiple-choice' && q.options && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
            <CardIllustration illustrationKey={q.card.image} size={120} label={q.card.meaning_vi} />
            <div>
              <h2 style={{ fontSize: '1.25rem' }}>
                Từ {language === 'en' ? 'tiếng Anh' : 'tiếng Trung'} nào có nghĩa là “{q.card.meaning_vi}”?
              </h2>
              {showHint && (
                <p style={{ fontSize: '0.88rem', color: 'var(--color-accent-strong)', marginTop: 6 }}>
                  Gợi ý: {language === 'en' ? `Bắt đầu bằng chữ “${q.card.word_en[0]}”` : `Pinyin: ${q.card.pinyin}`}
                </p>
              )}
            </div>
          </div>

          <div className="grid-2">
            {q.options.map((opt) => {
              const isTarget = opt.id === q.card.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={answered}
                  className="card card-interactive"
                  style={{
                    padding: 16,
                    textAlign: 'left',
                    borderColor:
                      answered && isTarget ? 'var(--status-success-border)' : undefined,
                    backgroundColor:
                      answered && isTarget ? 'var(--status-success-bg)' : undefined,
                  }}
                  onClick={() =>
                    finishQuestion(
                      isTarget,
                      isTarget
                        ? `Đúng rồi! “${targetWord}” có nghĩa là “${q.card.meaning_vi}”.`
                        : `Chưa đúng lắm! Đáp án đúng là “${targetWord}”${
                            language === 'zh' ? ` (${q.card.pinyin})` : ''
                          } — nghĩa là “${q.card.meaning_vi}”.`,
                      q.card.id,
                    )
                  }
                >
                  <div className={language === 'zh' ? 'zh-text' : ''} style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                    {language === 'en' ? opt.word_en : opt.word_zh}
                  </div>
                  {language === 'zh' && (
                    <div className="pinyin-text" style={{ fontSize: '0.86rem' }}>
                      {opt.pinyin}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
          {!answered && !showHint && (
            <button type="button" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setShowHint(true)}>
              <HelpCircle size={15} />
              <span>Xem gợi ý</span>
            </button>
          )}
        </div>
      )}

      {/* 3. LISTEN & CHOOSE */}
      {q.kind === 'listen-choose' && q.options && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <h2 style={{ fontSize: '1.25rem' }}>Bấm loa nghe phát âm rồi chọn đúng hình nhé!</h2>
            <AudioButton
              text={targetWord}
              lang={language}
              label={`Nghe từ ${language === 'en' ? 'Tiếng Anh' : 'Tiếng Trung'}`}
            />
            {showHint && (
              <p style={{ fontSize: '0.88rem', color: 'var(--color-accent-strong)' }}>
                Gợi ý: Nghĩa tiếng Việt là “{q.card.meaning_vi}”.
              </p>
            )}
          </div>

          <div className="grid-2">
            {q.options.map((opt) => {
              const isTarget = opt.id === q.card.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={answered}
                  className="card card-interactive"
                  style={{
                    padding: 14,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    textAlign: 'left',
                    backgroundColor:
                      answered && isTarget ? 'var(--status-success-bg)' : undefined,
                  }}
                  onClick={() =>
                    finishQuestion(
                      isTarget,
                      isTarget
                        ? `Chính xác! Con vừa nghe từ “${targetWord}” (${q.card.meaning_vi}).`
                        : `Âm thanh vừa phát là “${targetWord}” (${q.card.meaning_vi}). Con bấm loa nghe lại để nhớ nhé!`,
                      q.card.id,
                    )
                  }
                >
                  <CardIllustration illustrationKey={opt.image} size={64} label={opt.meaning_vi} />
                  <div>
                    <div style={{ fontWeight: 800 }}>{opt.meaning_vi}</div>
                    {answered && (
                      <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                        {language === 'en' ? opt.word_en : `${opt.word_zh} (${opt.pinyin})`}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
          {!answered && !showHint && (
            <button type="button" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setShowHint(true)}>
              <HelpCircle size={15} />
              <span>Xem gợi ý</span>
            </button>
          )}
        </div>
      )}

      {/* 4. MATCH WORD WITH IMAGE */}
      {q.kind === 'match-image' && q.matchCards && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h2 style={{ fontSize: '1.2rem' }}>
            Bấm chọn 1 từ bên trái, rồi bấm vào hình tương ứng bên phải ({matchedIds.length}/
            {q.matchCards.length} cặp)
          </h2>
          <div className="grid-2">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {matchWordList.map((c) => {
                const done = matchedIds.includes(c.id);
                const selected = selectedWordId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={done}
                    onClick={() => {
                      setSelectedWordId(c.id);
                      setExplanationVi('');
                    }}
                    className="card"
                    style={{
                      padding: 16,
                      textAlign: 'left',
                      opacity: done ? 0.5 : 1,
                      borderColor: selected
                        ? 'var(--color-accent-strong)'
                        : done
                          ? 'var(--status-success-border)'
                          : undefined,
                      backgroundColor: done
                        ? 'var(--status-success-bg)'
                        : selected
                          ? 'var(--color-secondary)'
                          : undefined,
                    }}
                  >
                    <div className={language === 'zh' ? 'zh-text' : ''} style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                      {language === 'en' ? c.word_en : c.word_zh}
                    </div>
                    {language === 'zh' && <div className="pinyin-text" style={{ fontSize: '0.84rem' }}>{c.pinyin}</div>}
                  </button>
                );
              })}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {matchImgList.map((c) => {
                const done = matchedIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={done}
                    onClick={() => handleMatchImageClick(c.id)}
                    className="card card-interactive"
                    style={{
                      padding: 10,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      opacity: done ? 0.5 : 1,
                      backgroundColor: done ? 'var(--status-success-bg)' : undefined,
                    }}
                  >
                    <CardIllustration illustrationKey={c.image} size={58} label={c.meaning_vi} />
                    <span style={{ fontWeight: 700 }}>{c.meaning_vi}</span>
                  </button>
                );
              })}
            </div>
          </div>
          {!answered && explanationVi && (
            <div className="alert alert-warning">{explanationVi}</div>
          )}
        </div>
      )}

      {/* 5. FILL IN THE BLANK */}
      {q.kind === 'fill-blank' && (
        <form onSubmit={handleCheckFillBlank} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <CardIllustration illustrationKey={q.card.image} size={104} label={q.card.meaning_vi} />
            <div>
              <h2 style={{ fontSize: '1.2rem' }}>Điền từ còn thiếu vào chỗ trống</h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginTop: 4 }}>
                Nghĩa tiếng Việt: <strong>{q.card.example_vi}</strong>
              </p>
            </div>
          </div>

          <div
            style={{
              padding: 18,
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-bg)',
              border: '1.5px solid var(--color-border)',
              fontSize: '1.25rem',
              fontWeight: 800,
            }}
          >
            <span className={language === 'zh' ? 'zh-text' : ''}>
              {language === 'en'
                ? q.card.practice.fillBlankEn.sentenceWithBlank
                : q.card.practice.fillBlankZh.sentenceWithBlank}
            </span>
            {language === 'zh' && (
              <div className="pinyin-text" style={{ fontSize: '0.95rem', marginTop: 4 }}>
                {q.card.practice.fillBlankZh.pinyinWithBlank}
              </div>
            )}
          </div>

          {showHint && (
            <div className="alert alert-info">
              <strong>Gợi ý:</strong>{' '}
              {language === 'en'
                ? q.card.practice.fillBlankEn.hintVi
                : q.card.practice.fillBlankZh.hintVi}
            </div>
          )}

          {/* Quick clickable word chips (helpful for young kids on mobile keyboards, especially Chinese!) */}
          <div>
            <span style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: 8 }}>
              Bé có thể tự gõ hoặc bấm chọn nhanh từ gợi ý bên dưới:
            </span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
              {fillBlankChips.map((chip, idx) => (
                <button
                  key={`${chip}-${idx}`}
                  type="button"
                  disabled={answered}
                  className="btn btn-secondary btn-sm"
                  onClick={() => setFillInput(chip)}
                >
                  <span className={language === 'zh' ? 'zh-text' : ''}>{chip}</span>
                </button>
              ))}
            </div>
            <input
              type="text"
              className="input"
              value={fillInput}
              onChange={(e) => setFillInput(e.target.value)}
              placeholder={language === 'en' ? 'Nhập từ tiếng Anh...' : 'Nhập chữ Hán hoặc Pinyin...'}
              disabled={answered}
              required
            />
          </div>

          {!answered && (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="submit" className="btn btn-primary">
                Kiểm tra đáp án
              </button>
              {!showHint && (
                <button type="button" className="btn btn-outline" onClick={() => setShowHint(true)}>
                  <HelpCircle size={16} />
                  <span>Gợi ý</span>
                </button>
              )}
            </div>
          )}
        </form>
      )}

      {/* 6. SENTENCE ORDER */}
      {q.kind === 'sentence-order' && q.shuffledTokens && q.orderedTokens && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h2 style={{ fontSize: '1.2rem' }}>Sắp xếp các mảnh từ thành câu hoàn chỉnh nhé!</h2>
          <p style={{ fontSize: '0.92rem', color: 'var(--color-text-muted)' }}>
            Nghĩa tiếng Việt: <strong>{q.card.example_vi}</strong>
          </p>

          {/* Answer drop zone */}
          <div
            style={{
              minHeight: 62,
              padding: 12,
              borderRadius: 'var(--radius-md)',
              border: '2px dashed var(--color-border-strong)',
              backgroundColor: 'var(--color-bg)',
              display: 'flex',
              gap: 8,
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            {pickedTokenIndices.length === 0 ? (
              <span style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                Bấm từng từ bên dưới theo đúng thứ tự...
              </span>
            ) : (
              pickedTokenIndices.map((tokenIdx, pos) => (
                <button
                  key={`${tokenIdx}-${pos}`}
                  type="button"
                  disabled={answered}
                  className="btn btn-primary btn-sm"
                  onClick={() =>
                    setPickedTokenIndices((prev) => prev.filter((_, i) => i !== pos))
                  }
                >
                  <span className={language === 'zh' ? 'zh-text' : ''}>
                    {q.shuffledTokens![tokenIdx]}
                  </span>
                </button>
              ))
            )}
          </div>

          {/* Shuffled token bank */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {q.shuffledTokens.map((tok, idx) => {
              const used = pickedTokenIndices.includes(idx);
              return (
                <button
                  key={`${tok}-${idx}`}
                  type="button"
                  disabled={used || answered}
                  className="btn btn-outline btn-sm"
                  style={{ opacity: used ? 0.35 : 1 }}
                  onClick={() => setPickedTokenIndices((prev) => [...prev, idx])}
                >
                  <span className={language === 'zh' ? 'zh-text' : ''}>{tok}</span>
                </button>
              );
            })}
          </div>

          {showHint && (
            <div className="alert alert-info">
              <strong>Gợi ý:</strong> Mảnh đầu tiên của câu là “<strong>{q.orderedTokens[0]}</strong>”.
            </div>
          )}

          {!answered && (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                disabled={pickedTokenIndices.length !== q.orderedTokens.length}
                onClick={handleCheckSentenceOrder}
              >
                Kiểm tra câu
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setPickedTokenIndices([])}
              >
                Xếp lại từ đầu
              </button>
              {!showHint && (
                <button type="button" className="btn btn-ghost" onClick={() => setShowHint(true)}>
                  <HelpCircle size={16} />
                  <span>Gợi ý</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* 7. SITUATION CHOICE & 8. DIALOGUE PRACTICE */}
      {(q.kind === 'situation-choice' || q.kind === 'dialogue-practice') && q.sentenceOptions && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {q.kind === 'situation-choice' ? (
            <div
              style={{
                padding: 16,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-secondary)',
              }}
            >
              <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
                Tình huống thực tế:
              </div>
              <h2 style={{ fontSize: '1.18rem' }}>{q.card.practice.situationVi}</h2>
            </div>
          ) : (
            <div
              style={{
                padding: 16,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-secondary)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <span className="badge" style={{ alignSelf: 'flex-start', backgroundColor: 'var(--color-surface)' }}>
                {q.card.dialogue[0].speaker} nói:
              </span>
              <div className={language === 'zh' ? 'zh-text' : ''} style={{ fontSize: '1.18rem', fontWeight: 800 }}>
                {language === 'en' ? q.card.dialogue[0].en : q.card.dialogue[0].zh}
              </div>
              {language === 'zh' && (
                <div className="pinyin-text" style={{ fontSize: '0.9rem' }}>
                  {q.card.dialogue[0].pinyin}
                </div>
              )}
              <div style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                Nghĩa: {q.card.dialogue[0].vi}
              </div>
              <div>
                <AudioButton
                  text={language === 'en' ? q.card.dialogue[0].en : q.card.dialogue[0].zh}
                  lang={language}
                  compact
                  label="Nghe câu mở đầu"
                />
              </div>
            </div>
          )}

          <p style={{ fontWeight: 700 }}>
            {q.kind === 'situation-choice'
              ? 'Con nên nói câu nào phù hợp nhất?'
              : 'Con hãy chọn câu đáp lại tự nhiên nhất:'}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {q.sentenceOptions.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                disabled={answered}
                className="card card-interactive"
                style={{
                  padding: 16,
                  textAlign: 'left',
                  backgroundColor:
                    answered && opt.correct ? 'var(--status-success-bg)' : undefined,
                  borderColor:
                    answered && opt.correct ? 'var(--status-success-border)' : undefined,
                }}
                onClick={() => finishQuestion(opt.correct, opt.explanationVi, q.card.id)}
              >
                <div className={language === 'zh' ? 'zh-text' : ''} style={{ fontWeight: 800, fontSize: '1.05rem' }}>
                  {opt.text}
                </div>
                {opt.subtext && (
                  <div className="pinyin-text" style={{ fontSize: '0.86rem', marginTop: 2 }}>
                    {opt.subtext}
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Clear Positive Feedback + Simple Vietnamese Explanation + Next Button */}
      {answered && (
        <div
          className={`alert ${isCorrect ? 'alert-success' : 'alert-warning'} fade-in`}
          style={{ marginTop: 20, flexDirection: 'column', gap: 10 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: '1rem' }}>
            {isCorrect ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
            <span>{isCorrect ? 'Đúng rồi! Con làm tốt lắm!' : 'Chưa đúng lắm, mình cùng xem lại nhé!'}</span>
          </div>
          <p style={{ fontSize: '0.92rem' }}>{explanationVi}</p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, width: '100%' }}>
            <AudioButton
              text={q.kind === 'sentence-order' || q.kind === 'situation-choice' || q.kind === 'fill-blank' ? targetSentence : targetWord}
              lang={language}
              compact
              label="Nghe lại phát âm chuẩn"
            />
            <button id="practice-next-btn" type="button" className="btn btn-primary" onClick={handleNext}>
              <Sparkles size={16} />
              <span>{qIdx + 1 < questions.length ? 'Câu tiếp theo' : 'Xem kết quả bài luyện'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

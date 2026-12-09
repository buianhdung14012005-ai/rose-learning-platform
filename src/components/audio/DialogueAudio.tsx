import React, { useEffect, useState } from 'react';
import { Play, Square, AlertCircle } from 'lucide-react';
import { SpeechService } from '../../services/speechService';
import { AudioButton } from './AudioButton';
import type { DialogueTurn, LearningLanguage } from '../../types';
import { useApp } from '../../contexts/AppContext';

interface DialogueAudioProps {
  dialogue: DialogueTurn[];
  activeLang: LearningLanguage;
}

export const DialogueAudio: React.FC<DialogueAudioProps> = ({ dialogue, activeLang }) => {
  const { preferences } = useApp();
  const [playingAll, setPlayingAll] = useState(false);
  const [activeTurnIdx, setActiveTurnIdx] = useState<number | null>(null);
  const [errorVi, setErrorVi] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      SpeechService.stop();
    };
  }, []);

  const handleTogglePlayAll = () => {
    setErrorVi(null);
    if (playingAll) {
      SpeechService.stop();
      setPlayingAll(false);
      setActiveTurnIdx(null);
      return;
    }
    if (!preferences.soundEnabled) {
      setErrorVi('Âm thanh đang tắt trong Cài đặt.');
      return;
    }

    setPlayingAll(true);
    SpeechService.speakSequence(
      dialogue.map((turn) => ({
        text: activeLang === 'en' ? turn.en : turn.zh,
        lang: activeLang,
      })),
      {
        rate: preferences.speechRate,
        onTurnStart: (idx) => setActiveTurnIdx(idx),
        onComplete: () => {
          setPlayingAll(false);
          setActiveTurnIdx(null);
        },
        onError: (msg) => {
          setPlayingAll(false);
          setActiveTurnIdx(null);
          setErrorVi(msg);
        },
      },
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <button
          type="button"
          onClick={handleTogglePlayAll}
          className={`btn btn-sm ${playingAll ? 'btn-primary' : 'btn-secondary'}`}
        >
          {playingAll ? <Square size={15} fill="currentColor" /> : <Play size={15} />}
          <span>
            {playingAll
              ? 'Dừng hội thoại'
              : `Nghe toàn bộ hội thoại (${activeLang === 'en' ? 'English' : '中文'})`}
          </span>
        </button>
        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
          Ba mẹ có thể bấm từng lượt nói để con nghe và đóng vai theo.
        </span>
      </div>

      {errorVi && (
        <div className="alert alert-danger" role="alert">
          <AlertCircle size={18} />
          <span>{errorVi}</span>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {dialogue.map((turn, idx) => {
          const isCurrent = activeTurnIdx === idx;
          return (
            <div
              key={`${turn.speaker}-${idx}`}
              style={{
                padding: '14px 16px',
                borderRadius: 'var(--radius-md)',
                border: isCurrent
                  ? '2px solid var(--color-accent-strong)'
                  : '1.5px solid var(--color-border)',
                backgroundColor: isCurrent ? 'var(--color-secondary)' : 'var(--color-surface-soft)',
                transition: 'all var(--transition-fast)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                  marginBottom: 8,
                }}
              >
                <span className="badge">{turn.speaker}</span>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <AudioButton text={turn.en} lang="en" compact label="EN" />
                  <AudioButton text={turn.zh} lang="zh" compact label="中文" />
                </div>
              </div>
              <p style={{ fontWeight: 700, fontSize: '0.98rem', marginBottom: 4 }}>{turn.en}</p>
              <p className="zh-text" style={{ fontWeight: 600, fontSize: '1.05rem', marginBottom: 2 }}>
                {turn.zh}
              </p>
              <p className="pinyin-text" style={{ fontSize: '0.88rem', marginBottom: 4 }}>
                {turn.pinyin}
              </p>
              <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                Nghĩa: {turn.vi}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

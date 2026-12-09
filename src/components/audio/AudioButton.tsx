import React, { useEffect, useState } from 'react';
import { Volume2, Square, AlertCircle } from 'lucide-react';
import { SpeechService } from '../../services/speechService';
import type { LearningLanguage } from '../../types';
import { useApp } from '../../contexts/AppContext';

interface AudioButtonProps {
  text: string;
  lang: LearningLanguage;
  label?: string;
  compact?: boolean;
  rateOverride?: number;
  ariaLabel?: string;
  id?: string;
}

export const AudioButton: React.FC<AudioButtonProps> = ({
  text,
  lang,
  label,
  compact = false,
  rateOverride,
  ariaLabel,
  id,
}) => {
  const { preferences } = useApp();
  const [playing, setPlaying] = useState(false);
  const [errorVi, setErrorVi] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (playing) SpeechService.stop();
    };
  }, [playing]);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setErrorVi(null);

    if (playing) {
      SpeechService.stop();
      setPlaying(false);
      return;
    }

    if (!preferences.soundEnabled) {
      setErrorVi('Âm thanh đang tắt trong Cài đặt. Ba mẹ hãy bật lại loa để nghe phát âm nhé.');
      return;
    }

    SpeechService.speak(text, lang, {
      rate: rateOverride ?? preferences.speechRate,
      onStart: () => setPlaying(true),
      onEnd: () => setPlaying(false),
      onError: (msg) => {
        setPlaying(false);
        setErrorVi(msg);
      },
    });
  };

  const defaultLabel = lang === 'en' ? 'Nghe tiếng Anh' : 'Nghe tiếng Trung';

  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', gap: 4 }}>
      <button
        id={id}
        type="button"
        onClick={handleClick}
        className={`audio-btn ${compact ? 'audio-btn-compact' : ''} ${playing ? 'is-playing' : ''}`}
        aria-label={ariaLabel || `${defaultLabel}: ${text}`}
        title={playing ? 'Bấm để dừng' : `${defaultLabel} (Web Speech API)`}
      >
        {playing ? <Square size={15} fill="currentColor" /> : <Volume2 size={17} />}
        <span>{playing ? 'Đang phát...' : label || defaultLabel}</span>
      </button>
      {errorVi && (
        <span
          role="alert"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.78rem',
            color: 'var(--status-danger-text)',
          }}
        >
          <AlertCircle size={14} />
          {errorVi}
        </span>
      )}
    </span>
  );
};

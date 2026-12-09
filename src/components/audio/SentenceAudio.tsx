import React from 'react';
import { AudioButton } from './AudioButton';
import type { LearningLanguage } from '../../types';

interface SentenceAudioProps {
  sentence: string;
  lang: LearningLanguage;
  allowPhraseBreakdown?: boolean;
}

/**
 * Plays a full example sentence and optionally offers clickable short phrases for English
 * or slow playback for Simplified Chinese so children can repeat easily.
 */
export const SentenceAudio: React.FC<SentenceAudioProps> = ({
  sentence,
  lang,
  allowPhraseBreakdown = true,
}) => {
  const phrases =
    allowPhraseBreakdown && lang === 'en'
      ? sentence
          .split(/[,;!?]+/)
          .map((s) => s.trim())
          .filter((s) => s.length > 0)
      : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <AudioButton
          text={sentence}
          lang={lang}
          compact
          label={lang === 'en' ? 'Nghe câu tiếng Anh' : 'Nghe câu tiếng Trung'}
        />
        <AudioButton
          text={sentence}
          lang={lang}
          compact
          rateOverride={0.68}
          label="Nghe chậm"
        />
      </div>
      {phrases.length > 1 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
            Nghe từng cụm:
          </span>
          {phrases.map((phrase, idx) => (
            <AudioButton
              key={`${phrase}-${idx}`}
              text={phrase}
              lang={lang}
              compact
              label={`“${phrase}”`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

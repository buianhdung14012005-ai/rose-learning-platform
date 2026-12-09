import React from 'react';
import { AudioButton } from './AudioButton';
import type { LearningLanguage } from '../../types';

interface WordAudioProps {
  word: string;
  lang: LearningLanguage;
  compact?: boolean;
  showSlowOption?: boolean;
}

/**
 * Plays ONLY the target word in its exact language (never pinyin or Vietnamese).
 */
export const WordAudio: React.FC<WordAudioProps> = ({
  word,
  lang,
  compact = false,
  showSlowOption = false,
}) => {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
      <AudioButton
        text={word}
        lang={lang}
        compact={compact}
        label={lang === 'en' ? 'Nghe EN' : 'Nghe 中文'}
        ariaLabel={`Nghe từ ${lang === 'en' ? 'tiếng Anh' : 'tiếng Trung'}: ${word}`}
      />
      {showSlowOption && (
        <AudioButton
          text={word}
          lang={lang}
          compact
          rateOverride={0.65}
          label="Đọc chậm"
          ariaLabel={`Nghe chậm: ${word}`}
        />
      )}
    </div>
  );
};

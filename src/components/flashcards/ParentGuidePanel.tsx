import React, { useState } from 'react';
import {
  HeartHandshake,
  ChevronDown,
  ChevronUp,
  BookOpen,
  ListChecks,
  Sparkles,
  CheckCircle2,
  Heart,
} from 'lucide-react';
import type { Flashcard } from '../../types';

interface ParentGuidePanelProps {
  card: Flashcard;
  defaultOpen?: boolean;
}

/**
 * Mandatory Parent Guide embedded directly in every lesson (Master Prompt Section IX).
 * Written 100% in simple Vietnamese so parents with zero English/Chinese knowledge can guide their child.
 */
export const ParentGuidePanel: React.FC<ParentGuidePanelProps> = ({
  card,
  defaultOpen = true,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const { parentGuide } = card;

  return (
    <section className="parent-guide-card" aria-label="Dành cho ba mẹ – Parent Guide">
      <button
        type="button"
        className="parent-guide-header"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <HeartHandshake size={22} />
          <span>
            DÀNH CHO BA MẸ – PARENT GUIDE
            <span
              style={{
                display: 'block',
                fontSize: '0.8rem',
                fontWeight: 500,
                color: 'var(--color-text-muted)',
                marginTop: 2,
              }}
            >
              Ba mẹ không cần biết tiếng Anh hay tiếng Trung — chỉ cần làm theo từng bước bên dưới
            </span>
          </span>
        </span>
        {open ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </button>

      {open && (
        <div className="parent-guide-body fade-in">
          <div className="parent-guide-section">
            <h4>
              <BookOpen size={18} /> Hôm nay con học gì?
            </h4>
            <p style={{ fontSize: '0.94rem', marginBottom: 6 }}>{parentGuide.whatChildLearns}</p>
            <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
              <strong>Mục tiêu:</strong> {parentGuide.goal}
            </p>
            <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', marginTop: 4 }}>
              <strong>Gợi ý âm đọc gần đúng cho ba mẹ tham khảo:</strong> {card.pronunciation_tip_vi}{' '}
              (Ba mẹ cứ bấm nút loa để con nghe mẫu chuẩn nhé!)
            </p>
          </div>

          <div className="parent-guide-section">
            <h4>
              <ListChecks size={18} /> Ba mẹ hướng dẫn con như thế nào?
            </h4>
            <ol className="parent-guide-list">
              {parentGuide.steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="parent-guide-section">
            <h4>
              <Sparkles size={18} /> Cùng con thực hành (kết hợp ROSE Cards & website)
            </h4>
            <ul className="parent-guide-list">
              {parentGuide.practiceTogether.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="parent-guide-section">
            <h4>
              <CheckCircle2 size={18} /> Kiểm tra con đã nhớ chưa
            </h4>
            <ul className="parent-guide-list">
              {parentGuide.checkMemory.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <div
            className="parent-guide-section"
            style={{
              backgroundColor: 'var(--color-bg)',
              padding: '14px 16px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
            }}
          >
            <h4>
              <Heart size={18} /> Lưu ý dành cho ba mẹ
            </h4>
            <ul className="parent-guide-list">
              {parentGuide.parentTips.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
};

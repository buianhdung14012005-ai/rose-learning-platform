import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';

interface HelpTipProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export const HelpTip: React.FC<HelpTipProps> = ({ title, children, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      style={{
        borderRadius: 'var(--radius-md)',
        border: '1.5px solid var(--color-border)',
        backgroundColor: 'var(--color-surface)',
        overflow: 'hidden',
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          padding: '12px 16px',
          background: 'var(--color-secondary)',
          border: 'none',
          fontWeight: 700,
          fontSize: '0.9rem',
          textAlign: 'left',
        }}
        aria-expanded={open}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <HelpCircle size={17} />
          <span>{title}</span>
        </span>
        {open ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
      </button>
      {open && (
        <div
          style={{
            padding: '14px 16px',
            fontSize: '0.9rem',
            lineHeight: 1.6,
            color: 'var(--color-text)',
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
};

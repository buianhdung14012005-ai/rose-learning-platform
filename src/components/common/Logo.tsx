import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = 'md', showTagline = false }) => {
  const iconSize = size === 'sm' ? 32 : size === 'lg' ? 48 : 38;
  const titleSize = size === 'sm' ? '1.15rem' : size === 'lg' ? '1.75rem' : '1.35rem';

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <rect width="64" height="64" rx="18" fill="var(--color-secondary)" />
        <path d="M32 52V32" stroke="#5A9A78" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M32 42C24 42 19 37 19 31C25 31 30 35 32 42Z" fill="#82C09A" />
        <path d="M32 39C40 39 45 34 45 28C39 28 34 32 32 39Z" fill="#6BB088" />
        <circle cx="32" cy="22" r="12" fill="var(--color-primary)" />
        <path
          d="M24 22C24 16.8 27.6 13 32 13C36.4 13 40 16.8 40 22C40 27.2 36.4 31 32 31C27.6 31 24 27.2 24 22Z"
          fill="var(--color-accent)"
        />
        <path
          d="M28 21.5C28 18.8 29.8 17 32 17C34.2 17 36 18.8 36 21.5C36 23.8 34.2 25.5 32 25.5C30.2 25.5 29 24.3 29 22.8C29 21.5 30.2 20.6 31.6 20.6"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
      <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 900,
            fontSize: titleSize,
            letterSpacing: '0.04em',
            color: 'var(--color-text)',
          }}
        >
          ROSE
        </span>
        {showTagline && (
          <span
            style={{
              fontSize: size === 'lg' ? '0.84rem' : '0.7rem',
              fontWeight: 700,
              color: 'var(--color-text-muted)',
              letterSpacing: '0.02em',
              whiteSpace: 'nowrap',
            }}
          >
            Learn, Grow, Bloom.
          </span>
        )}
      </span>
    </span>
  );
};

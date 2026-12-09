import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { useApp } from '../../contexts/AppContext';
import type { ThemeId } from '../../types';

export const ThemeSwitcher: React.FC = () => {
  const { theme } = useTheme();
  const { updatePreferences } = useApp();

  const handleSelect = (next: ThemeId) => {
    void updatePreferences({ theme: next });
  };

  return (
    <div className="theme-switcher" role="group" aria-label="Chọn giao diện màu pastel">
      <button
        id="theme-btn-pink"
        type="button"
        onClick={() => handleSelect('pastel-pink')}
        className={`theme-pill ${theme === 'pastel-pink' ? 'active' : ''}`}
        aria-pressed={theme === 'pastel-pink'}
        title="Giao diện Pastel Pink"
      >
        <span className="swatch-dot" style={{ backgroundColor: '#F4B8CC' }} />
        <span className="theme-label">Pastel Pink</span>
      </button>
      <button
        id="theme-btn-blue"
        type="button"
        onClick={() => handleSelect('pastel-sky-blue')}
        className={`theme-pill ${theme === 'pastel-sky-blue' ? 'active' : ''}`}
        aria-pressed={theme === 'pastel-sky-blue'}
        title="Giao diện Pastel Sky Blue"
      >
        <span className="swatch-dot" style={{ backgroundColor: '#A9D5F2' }} />
        <span className="theme-label">Sky Blue</span>
      </button>
    </div>
  );
};

import React from 'react';
import { Volume2, VolumeX, RefreshCw, Palette, ShieldCheck, Trash2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { useTheme } from '../contexts/ThemeContext';
import { SpeechService } from '../services/speechService';
import { WordAudio } from '../components/audio/WordAudio';
import { SyncStatusBadge } from '../components/common/SyncStatusBadge';

export const SettingsPage: React.FC = () => {
  const { theme } = useTheme();
  const {
    preferences,
    updatePreferences,
    user,
    firebaseConfigured,
    retrySync,
    pendingSyncCount,
  } = useApp();

  const capability = SpeechService.getCapability();

  const handleResetLocalData = () => {
    const ok = window.confirm(
      'Xóa toàn bộ hồ sơ và tiến độ lưu cục bộ trên trình duyệt này? (Không ảnh hưởng dữ liệu Cloud Firestore nếu đã đăng nhập.)',
    );
    if (!ok) return;
    Object.keys(localStorage)
      .filter((k) => k.startsWith('rose_local_'))
      .forEach((k) => localStorage.removeItem(k));
    window.location.reload();
  };

  return (
    <div className="container page-section fade-in" style={{ maxWidth: 820 }}>
      <div className="page-header">
        <div>
          <span className="badge" style={{ marginBottom: 8 }}>
            Cài đặt ứng dụng
          </span>
          <h1 className="page-title">Giao diện, âm thanh &amp; dữ liệu</h1>
          <p className="page-subtitle">
            Thay đổi bảng màu pastel, tốc độ phát âm và kiểm tra trạng thái đồng bộ bất cứ lúc nào.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Theme Selector */}
        <section className="card">
          <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Palette size={19} />
            <span>Bảng màu giao diện</span>
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: 14 }}>
            Hai lựa chọn thẩm mỹ ngang nhau, giữ nguyên bố cục và đầy đủ tính năng — không gắn với giới
            tính. Lựa chọn được lưu tự động và đồng bộ khi đăng nhập Firebase.
          </p>

          <div className="grid-2">
            <button
              type="button"
              onClick={() => void updatePreferences({ theme: 'pastel-pink' })}
              className="card"
              style={{
                textAlign: 'left',
                backgroundColor: '#FFF7FA',
                color: '#51434A',
                borderColor: theme === 'pastel-pink' ? '#D46B90' : '#F1D4DF',
                borderWidth: theme === 'pastel-pink' ? 2.5 : 1.5,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800 }}>
                <span className="swatch-dot" style={{ backgroundColor: '#F4B8CC', width: 20, height: 20 }} />
                <span>Pastel Pink</span>
              </div>
              <div style={{ fontSize: '0.82rem', marginTop: 8, opacity: 0.85 }}>
                Primary #F4B8CC • Secondary #F9DCE6 • Background #FFF7FA • Accent #E88EAE
              </div>
            </button>

            <button
              type="button"
              onClick={() => void updatePreferences({ theme: 'pastel-sky-blue' })}
              className="card"
              style={{
                textAlign: 'left',
                backgroundColor: '#F5FAFF',
                color: '#34495A',
                borderColor: theme === 'pastel-sky-blue' ? '#4E98CA' : '#CDE3F2',
                borderWidth: theme === 'pastel-sky-blue' ? 2.5 : 1.5,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800 }}>
                <span className="swatch-dot" style={{ backgroundColor: '#A9D5F2', width: 20, height: 20 }} />
                <span>Pastel Sky Blue</span>
              </div>
              <div style={{ fontSize: '0.82rem', marginTop: 8, opacity: 0.85 }}>
                Primary #A9D5F2 • Secondary #D8EDFA • Background #F5FAFF • Accent #77B9E4
              </div>
            </button>
          </div>
        </section>

        {/* Audio Settings */}
        <section className="card">
          <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            {preferences.soundEnabled ? <Volume2 size={19} /> : <VolumeX size={19} />}
            <span>Âm thanh &amp; Phát âm (Web Speech API)</span>
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <strong>Bật phát âm mẫu</strong>
                <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                  Sử dụng giọng tổng hợp trên trình duyệt (chưa phải bản thu âm người bản ngữ).
                </div>
              </div>
              <button
                type="button"
                className={`btn btn-sm ${preferences.soundEnabled ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => void updatePreferences({ soundEnabled: !preferences.soundEnabled })}
              >
                {preferences.soundEnabled ? 'Đang bật' : 'Đang tắt'}
              </button>
            </div>

            <div>
              <strong style={{ display: 'block', marginBottom: 8 }}>Tốc độ đọc mặc định</strong>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[
                  { rate: 0.72, label: 'Chậm cho bé (0.72x)' },
                  { rate: 0.9, label: 'Vừa phải (0.9x)' },
                  { rate: 1.0, label: 'Tự nhiên (1.0x)' },
                ].map((opt) => (
                  <button
                    key={opt.rate}
                    type="button"
                    className={`btn btn-sm ${preferences.speechRate === opt.rate ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => void updatePreferences({ speechRate: opt.rate })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              style={{
                padding: 14,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 8 }}>
                Kiểm tra khả năng phát âm trên thiết bị hiện tại:
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 10 }}>
                Web Speech API: <strong>{capability.supported ? 'Có hỗ trợ' : 'Không hỗ trợ'}</strong> •
                Giọng EN: <strong>{capability.hasEnglishVoice ? 'Sẵn sàng' : 'Chưa phát hiện'}</strong> •
                Giọng 中文 (zh-CN):{' '}
                <strong>{capability.hasChineseVoice ? 'Sẵn sàng' : 'Chưa phát hiện (trình duyệt có thể cần gói giọng)'}</strong>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <WordAudio word="Apple" lang="en" compact />
                <WordAudio word="苹果" lang="zh" compact />
              </div>
            </div>
          </div>
        </section>

        {/* Sync & Data */}
        <section className="card">
          <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <ShieldCheck size={19} />
            <span>Trạng thái đồng bộ &amp; Dữ liệu</span>
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
            <SyncStatusBadge />
            {user && firebaseConfigured && (
              <button type="button" className="btn btn-outline btn-sm" onClick={() => void retrySync()}>
                <RefreshCw size={14} />
                <span>Đồng bộ lại ngay {pendingSyncCount > 0 ? `(${pendingSyncCount})` : ''}</span>
              </button>
            )}
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', marginBottom: 14 }}>
            Cloud Firestore là nguồn dữ liệu chính sau khi phụ huynh đăng nhập. LocalStorage chỉ dùng để
            lưu tùy chọn tạm thời, cache và hàng đợi đồng bộ khi mất mạng.
          </p>
          {!user && (
            <button type="button" className="btn btn-outline btn-sm" onClick={handleResetLocalData}>
              <Trash2 size={14} />
              <span>Đặt lại dữ liệu trải nghiệm cục bộ trên trình duyệt này</span>
            </button>
          )}
        </section>
      </div>
    </div>
  );
};

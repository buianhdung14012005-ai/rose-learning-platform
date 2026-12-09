import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { AgeGroup, ChildProfile, LearningLanguage, ThemeId } from '../../types';

interface ChildProfileModalProps {
  initial?: ChildProfile | null;
  onClose: () => void;
  onSave: (data: {
    nickname: string;
    ageGroup: AgeGroup;
    preferredTheme: ThemeId;
    learningLanguages: LearningLanguage[];
  }) => Promise<void>;
}

export const ChildProfileModal: React.FC<ChildProfileModalProps> = ({
  initial,
  onClose,
  onSave,
}) => {
  const [nickname, setNickname] = useState(initial?.nickname ?? '');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(initial?.ageGroup ?? '6-7');
  const [preferredTheme, setPreferredTheme] = useState<ThemeId>(
    initial?.preferredTheme ?? 'pastel-pink',
  );
  const [langs, setLangs] = useState<LearningLanguage[]>(
    initial?.learningLanguages ?? ['en', 'zh'],
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const toggleLang = (lang: LearningLanguage) => {
    setLangs((prev) => {
      if (prev.includes(lang)) {
        return prev.length > 1 ? prev.filter((l) => l !== lang) : prev;
      }
      return [...prev, lang];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) {
      setError('Ba mẹ hãy nhập biệt danh dễ thương cho con nhé (không cần tên thật).');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onSave({
        nickname: nickname.trim(),
        ageGroup,
        preferredTheme,
        learningLanguages: langs,
      });
      onClose();
    } catch {
      setError('Không thể lưu hồ sơ lúc này. Vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Hồ sơ học tập của trẻ">
      <div className="modal-panel fade-in">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 16,
          }}
        >
          <h3 style={{ fontSize: '1.25rem' }}>
            {initial ? 'Cập nhật hồ sơ của con' : 'Tạo hồ sơ học tập mới cho con'}
          </h3>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Đóng">
            <X size={18} />
          </button>
        </div>

        <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', marginBottom: 18 }}>
          ROSE chỉ thu thập thông tin tối thiểu: biệt danh, nhóm tuổi và sở thích giao diện. Không cần
          họ tên thật, email hay số điện thoại riêng của trẻ.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="field">
            <label htmlFor="child-nickname" className="field-label">
              Biệt danh của con (ví dụ: Bé Bông, Bin, Mít)
            </label>
            <input
              id="child-nickname"
              className="input"
              maxLength={32}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Nhập biệt danh..."
              required
            />
          </div>

          <div className="field">
            <label htmlFor="child-age" className="field-label">
              Nhóm tuổi / Cấp độ
            </label>
            <select
              id="child-age"
              className="select"
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}
            >
              <option value="6-7">6–7 tuổi (Lớp 1–2 – Làm quen)</option>
              <option value="8-9">8–9 tuổi (Lớp 3–4 – Cơ bản)</option>
              <option value="10-11">10–11 tuổi (Lớp 5 – Giao tiếp tình huống)</option>
            </select>
          </div>

          <div className="field">
            <span className="field-label">Ngôn ngữ con muốn học</span>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn btn-sm ${langs.includes('en') ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => toggleLang('en')}
              >
                English – Tiếng Anh
              </button>
              <button
                type="button"
                className={`btn btn-sm ${langs.includes('zh') ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => toggleLang('zh')}
              >
                中文 – Tiếng Trung giản thể
              </button>
            </div>
          </div>

          <div className="field">
            <span className="field-label">
              Giao diện con yêu thích (chỉ là lựa chọn thẩm mỹ, cùng bố cục & chức năng)
            </span>
            <div className="grid-2" style={{ gap: 10 }}>
              <button
                type="button"
                onClick={() => setPreferredTheme('pastel-pink')}
                className="card"
                style={{
                  padding: 14,
                  textAlign: 'left',
                  backgroundColor: '#FFF7FA',
                  borderColor: preferredTheme === 'pastel-pink' ? '#D46B90' : '#F1D4DF',
                  borderWidth: preferredTheme === 'pastel-pink' ? 2.5 : 1.5,
                  color: '#51434A',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800 }}>
                  <span className="swatch-dot" style={{ backgroundColor: '#F4B8CC' }} />
                  Pastel Pink
                </div>
                <div style={{ fontSize: '0.8rem', marginTop: 4, opacity: 0.8 }}>
                  Nhẹ nhàng, ấm áp
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPreferredTheme('pastel-sky-blue')}
                className="card"
                style={{
                  padding: 14,
                  textAlign: 'left',
                  backgroundColor: '#F5FAFF',
                  borderColor: preferredTheme === 'pastel-sky-blue' ? '#4E98CA' : '#CDE3F2',
                  borderWidth: preferredTheme === 'pastel-sky-blue' ? 2.5 : 1.5,
                  color: '#34495A',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800 }}>
                  <span className="swatch-dot" style={{ backgroundColor: '#A9D5F2' }} />
                  Pastel Sky Blue
                </div>
                <div style={{ fontSize: '0.8rem', marginTop: 4, opacity: 0.8 }}>
                  Tươi mát, dịu mắt
                </div>
              </button>
            </div>
          </div>

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Hủy
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Đang lưu...' : initial ? 'Lưu thay đổi' : 'Tạo hồ sơ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

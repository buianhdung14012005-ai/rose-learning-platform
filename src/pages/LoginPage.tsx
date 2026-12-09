import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  LogOut,
  Phone,
  ShieldCheck,
  UserPlus,
  ArrowRight,
  Info,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { getMissingFirebaseEnvKeys } from '../services/firebase';
import {
  clearRecaptcha,
  mapAuthErrorToVi,
  normalizePhoneToE164,
  sendPhoneOtpReal,
  signInWithGoogleReal,
  verifyPhoneOtpReal,
} from '../services/authService';
import { ChildProfileModal } from '../components/parent/ChildProfileModal';

const COUNTRY_CODES = [
  { code: '+84', label: 'Việt Nam (+84)' },
  { code: '+1', label: 'Hoa Kỳ / Canada (+1)' },
  { code: '+44', label: 'Anh (+44)' },
  { code: '+61', label: 'Úc (+61)' },
  { code: '+65', label: 'Singapore (+65)' },
  { code: '+86', label: 'Trung Quốc (+86)' },
];

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    firebaseConfigured,
    user,
    profiles,
    activeChild,
    selectChild,
    createChild,
    signOut,
  } = useApp();

  const missingKeys = getMissingFirebaseEnvKeys();

  const [countryCode, setCountryCode] = useState('+84');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpSentTo, setOtpSentTo] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [busy, setBusy] = useState(false);
  const [errorVi, setErrorVi] = useState<string | null>(null);
  const [infoVi, setInfoVi] = useState<string | null>(null);
  const [showCreateChild, setShowCreateChild] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  useEffect(() => {
    return () => clearRecaptcha();
  }, []);

  const handleGoogleLogin = async () => {
    setErrorVi(null);
    setInfoVi(null);
    setBusy(true);
    try {
      await signInWithGoogleReal();
      setInfoVi('Đăng nhập Google thành công! Đang đồng bộ dữ liệu tài khoản...');
    } catch (err) {
      setErrorVi(mapAuthErrorToVi(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cooldown > 0) return;
    setErrorVi(null);
    setInfoVi(null);

    const digits = phoneInput.replace(/[^\d]/g, '');
    if (digits.length < 8 || digits.length > 15) {
      setErrorVi('Số điện thoại cần có từ 8 đến 15 chữ số.');
      return;
    }

    const fullPhone = normalizePhoneToE164(countryCode, phoneInput);
    setBusy(true);
    try {
      await sendPhoneOtpReal(fullPhone, 'rose-recaptcha-container');
      setOtpSentTo(fullPhone);
      setCooldown(60);
      setInfoVi(`Đã gửi mã OTP qua SMS tới số ${fullPhone}. Vui lòng nhập mã 6 chữ số.`);
    } catch (err) {
      setErrorVi(mapAuthErrorToVi(err));
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.trim().length < 6) {
      setErrorVi('Mã OTP gồm 6 chữ số. Vui lòng kiểm tra tin nhắn SMS.');
      return;
    }
    setErrorVi(null);
    setBusy(true);
    try {
      await verifyPhoneOtpReal(otpCode);
      setOtpSentTo(null);
      setOtpCode('');
      setInfoVi('Xác thực số điện thoại thành công! Đang tải hồ sơ từ Cloud Firestore...');
    } catch (err) {
      setErrorVi(mapAuthErrorToVi(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container page-section fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Tài khoản phụ huynh &amp; Đồng bộ dữ liệu</h1>
          <p className="page-subtitle">
            Một tài khoản phụ huynh có thể quản lý nhiều hồ sơ trẻ em riêng biệt và đồng bộ tiến độ học
            tập qua Cloud Firestore. Trẻ không cần email hay số điện thoại riêng.
          </p>
        </div>
      </div>

      {/* Honest Firebase configuration notice */}
      {!firebaseConfigured && (
        <div className="alert alert-warning" style={{ marginBottom: 24 }}>
          <AlertTriangle size={22} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Chưa có cấu hình Firebase (.env) trong môi trường chạy hiện tại</strong>
            <p style={{ marginTop: 4 }}>
              ROSE đã tích hợp sẵn mã nguồn xác thực thật (Google Sign-In, Phone OTP + reCAPTCHA) và
              Cloud Firestore, nhưng các biến môi trường sau chưa được điền:{' '}
              <code>{missingKeys.join(', ')}</code>.
            </p>
            <p style={{ marginTop: 6 }}>
              Theo nguyên tắc trung thực, hệ thống <strong>không giả lập đăng nhập</strong> khi chưa có
              cấu hình Firebase thật. Ba mẹ có thể:
            </p>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
              <li>
                Điền file <code>.env</code> từ <code>.env.example</code> theo hướng dẫn trong{' '}
                <code>README.md</code> để kích hoạt đăng nhập Google / SMS OTP và đồng bộ đám mây.
              </li>
              <li>
                Hoặc tiếp tục trải nghiệm đầy đủ tính năng học tập (30 thẻ, âm thanh, Parent Guide, 8
                dạng bài tập Active Recall, Spaced Repetition, QR) ở{' '}
                <strong>chế độ lưu cục bộ trên trình duyệt này</strong>.
              </li>
            </ul>
            <div style={{ marginTop: 12 }}>
              <Link to="/dashboard" className="btn btn-primary btn-sm">
                <span>Tiếp tục trải nghiệm học cục bộ</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      )}

      {user ? (
        <div className="grid-2">
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <CheckCircle2 size={22} color="var(--status-success-text)" />
              <h2 style={{ fontSize: '1.25rem' }}>Đã đăng nhập tài khoản phụ huynh</h2>
            </div>
            <div style={{ fontSize: '0.94rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div>
                <strong>Phương thức:</strong>{' '}
                {user.provider === 'google' ? 'Tài khoản Google' : 'Số điện thoại (OTP)'}
              </div>
              {user.displayName && (
                <div>
                  <strong>Tên hiển thị:</strong> {user.displayName}
                </div>
              )}
              {user.email && (
                <div>
                  <strong>Email:</strong> {user.email}
                </div>
              )}
              {user.phoneNumber && (
                <div>
                  <strong>Số điện thoại:</strong> {user.phoneNumber}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate('/dashboard')}
              >
                Vào Dashboard học tập
              </button>
              <button type="button" className="btn btn-outline" onClick={() => void signOut()}>
                <LogOut size={16} />
                <span>Đăng xuất</span>
              </button>
            </div>
          </section>

          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <h2 style={{ fontSize: '1.25rem' }}>Hồ sơ của các bé ({profiles.length})</h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowCreateChild(true)}
              >
                <UserPlus size={15} />
                <span>Thêm bé</span>
              </button>
            </div>
            {profiles.length === 0 ? (
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem' }}>
                Ba mẹ chưa tạo hồ sơ cho bé. Bấm “Thêm bé” để đặt biệt danh và giao diện màu pastel yêu
                thích nhé.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {profiles.map((child) => (
                  <div
                    key={child.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: 12,
                      borderRadius: 'var(--radius-md)',
                      border:
                        activeChild?.id === child.id
                          ? '2px solid var(--color-accent-strong)'
                          : '1.5px solid var(--color-border)',
                      backgroundColor:
                        activeChild?.id === child.id
                          ? 'var(--color-secondary)'
                          : 'var(--color-surface-soft)',
                    }}
                  >
                    <div>
                      <strong>{child.nickname}</strong>
                      <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                        Nhóm {child.ageGroup} tuổi •{' '}
                        {child.preferredTheme === 'pastel-pink' ? 'Pastel Pink' : 'Pastel Sky Blue'}
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`btn btn-sm ${activeChild?.id === child.id ? 'btn-primary' : 'btn-outline'}`}
                      onClick={() => void selectChild(child.id)}
                    >
                      {activeChild?.id === child.id ? 'Đang chọn' : 'Chuyển sang bé này'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          {/* Google Login Card */}
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 style={{ fontSize: '1.3rem' }}>1. Đăng nhập nhanh bằng Google</h2>
            <p style={{ fontSize: '0.92rem', color: 'var(--color-text-muted)' }}>
              Sử dụng Firebase Authentication với tài khoản Google của phụ huynh để lưu hồ sơ con, tiến
              độ học và lịch ôn tập lên đám mây.
            </p>
            <button
              id="btn-google-signin"
              type="button"
              className="btn btn-primary btn-lg"
              disabled={!firebaseConfigured || busy}
              onClick={() => void handleGoogleLogin()}
            >
              <span>{busy ? 'Đang kết nối...' : 'Đăng nhập bằng Google'}</span>
            </button>

            <div className="alert alert-info" style={{ fontSize: '0.84rem' }}>
              <ShieldCheck size={18} style={{ flexShrink: 0 }} />
              <span>
                ROSE không tự động gộp tài khoản Google và tài khoản số điện thoại nếu chưa xác minh
                chúng thuộc cùng một phụ huynh.
              </span>
            </div>
          </section>

          {/* Phone OTP Card */}
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 style={{ fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Phone size={20} />
              <span>2. Đăng nhập bằng số điện thoại (OTP)</span>
            </h2>
            <p style={{ fontSize: '0.92rem', color: 'var(--color-text-muted)' }}>
              Sử dụng Firebase Phone Authentication kèm xác minh reCAPTCHA. Mặc định mã quốc gia Việt
              Nam (+84), có thể đổi nếu cần.
            </p>

            {!otpSentTo ? (
              <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="field">
                    <label htmlFor="country-code" className="field-label">
                      Mã quốc gia
                    </label>
                    <select
                      id="country-code"
                      className="select"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      disabled={!firebaseConfigured || busy}
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="phone-number" className="field-label">
                      Số điện thoại
                    </label>
                    <input
                      id="phone-number"
                      type="tel"
                      className="input"
                      placeholder="0912 345 678"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      disabled={!firebaseConfigured || busy}
                      required
                    />
                  </div>
                </div>

                {/* Firebase RecaptchaVerifier mount container */}
                <div id="rose-recaptcha-container" />

                <button
                  id="btn-send-otp"
                  type="submit"
                  className="btn btn-secondary"
                  disabled={!firebaseConfigured || busy || cooldown > 0}
                >
                  {cooldown > 0
                    ? `Chờ ${cooldown}s để gửi lại mã`
                    : busy
                      ? 'Đang gửi mã OTP...'
                      : 'Gửi mã OTP qua SMS'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="field">
                  <label htmlFor="otp-code" className="field-label">
                    Nhập mã OTP 6 chữ số đã gửi tới {otpSentTo}
                  </label>
                  <input
                    id="otp-code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    className="input"
                    placeholder="123456"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    required
                  />
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button type="submit" className="btn btn-primary" disabled={busy}>
                    {busy ? 'Đang kiểm tra...' : 'Xác nhận mã OTP'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    disabled={cooldown > 0 || busy}
                    onClick={() => setOtpSentTo(null)}
                  >
                    {cooldown > 0 ? `Gửi lại sau ${cooldown}s` : 'Đổi số / Gửi lại mã'}
                  </button>
                </div>
              </form>
            )}

            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', gap: 6 }}>
              <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                Lưu ý kỹ thuật: Firebase Phone Authentication có thể phát sinh chi phí SMS tùy gói
                Firebase và cần bật vùng gửi SMS phù hợp trong Firebase Console.
              </span>
            </div>
          </section>
        </div>
      )}

      {errorVi && (
        <div className="alert alert-danger" role="alert" style={{ marginTop: 20 }}>
          {errorVi}
        </div>
      )}
      {infoVi && (
        <div className="alert alert-success" role="status" style={{ marginTop: 20 }}>
          {infoVi}
        </div>
      )}

      {showCreateChild && (
        <ChildProfileModal
          onClose={() => setShowCreateChild(false)}
          onSave={async (data) => {
            await createChild(data);
          }}
        />
      )}
    </div>
  );
};

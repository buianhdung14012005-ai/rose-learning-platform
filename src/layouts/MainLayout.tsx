import React from 'react';
import { NavLink, Link, Outlet } from 'react-router-dom';
import {
  Home,
  LayoutDashboard,
  BookOpen,
  Gamepad2,
  RotateCcw,
  Users,
  QrCode,
  Settings,
  LogIn,
} from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { ThemeSwitcher } from '../components/common/ThemeSwitcher';
import { SyncStatusBadge } from '../components/common/SyncStatusBadge';
import { useApp } from '../contexts/AppContext';

export const MainLayout: React.FC = () => {
  const { user, activeChild, syncErrorVi } = useApp();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="navbar no-print">
        <div className="container navbar-inner">
          <Link to="/" aria-label="ROSE – Trang chủ">
            <Logo size="md" showTagline />
          </Link>

          <nav className="nav-links" aria-label="Điều hướng chính">
            <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <LayoutDashboard size={16} />
              <span>Học tập</span>
            </NavLink>
            <NavLink to="/topics" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <BookOpen size={16} />
              <span>Chủ đề</span>
            </NavLink>
            <NavLink to="/practice" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Gamepad2 size={16} />
              <span>Luyện tập</span>
            </NavLink>
            <NavLink to="/review" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <RotateCcw size={16} />
              <span>Ôn tập</span>
            </NavLink>
            <NavLink to="/cards" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <QrCode size={16} />
              <span>ROSE Cards</span>
            </NavLink>
            <NavLink to="/parent" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Users size={16} />
              <span>Phụ huynh</span>
            </NavLink>
          </nav>

          <div className="nav-actions">
            <ThemeSwitcher />
            <Link to="/settings" className="btn btn-ghost btn-sm" aria-label="Cài đặt" title="Cài đặt">
              <Settings size={17} />
            </Link>
            <Link
              to="/login"
              className={`btn btn-sm ${user ? 'btn-secondary' : 'btn-primary'}`}
              id="nav-auth-btn"
            >
              <LogIn size={15} />
              <span>{user ? activeChild?.nickname || 'Tài khoản' : 'Đăng nhập'}</span>
            </Link>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-surface-soft)',
            padding: '6px 0',
          }}
        >
          <div
            className="container"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
              fontSize: '0.8rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <SyncStatusBadge />
              {activeChild && (
                <span style={{ color: 'var(--color-text-muted)' }}>
                  Hồ sơ đang học: <strong style={{ color: 'var(--color-text)' }}>{activeChild.nickname}</strong> (
                  {activeChild.ageGroup} tuổi)
                </span>
              )}
            </div>
            {syncErrorVi && (
              <span style={{ color: 'var(--status-danger-text)', fontWeight: 600 }}>
                {syncErrorVi}
              </span>
            )}
          </div>
        </div>
      </header>

      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      <footer
        className="no-print"
        style={{
          borderTop: '1.5px solid var(--color-border)',
          backgroundColor: 'var(--color-surface)',
          padding: '28px 0',
          marginTop: 40,
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: 20,
          }}
        >
          <div style={{ maxWidth: 420 }}>
            <Logo size="sm" showTagline />
            <p style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)', marginTop: 10 }}>
              Học hỏi, trưởng thành, nở hoa. Dự án khởi nghiệp giáo dục của <strong>Nhóm Hoa Hồng</strong>{' '}
              — kết hợp bộ thẻ ROSE Cards và ROSE App giúp trẻ 6–11 tuổi học tiếng Anh và tiếng Trung
              giản thể qua tình huống thực tế.
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.84rem' }}>
            <strong>Liên kết nhanh</strong>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', color: 'var(--color-text-muted)' }}>
              <Link to="/languages">Chọn ngôn ngữ</Link>
              <Link to="/topics">10 chủ đề</Link>
              <Link to="/cards">Bộ thẻ & QR</Link>
              <Link to="/parent">Khu vực phụ huynh</Link>
              <Link to="/settings">Cài đặt & Quyền riêng tư</Link>
            </div>
            <span style={{ color: 'var(--color-text-muted)', marginTop: 6 }}>
              Phiên bản MVP đang kiểm chứng • Phát âm sử dụng Web Speech API trên trình duyệt.
            </span>
          </div>
        </div>
      </footer>

      {/* Mobile bottom navigation */}
      <nav className="mobile-nav no-print" aria-label="Điều hướng di động">
        <NavLink to="/" end className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <Home size={19} />
          <span>Trang chủ</span>
        </NavLink>
        <NavLink to="/topics" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <BookOpen size={19} />
          <span>Chủ đề</span>
        </NavLink>
        <NavLink to="/practice" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <Gamepad2 size={19} />
          <span>Luyện tập</span>
        </NavLink>
        <NavLink to="/review" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <RotateCcw size={19} />
          <span>Ôn tập</span>
        </NavLink>
        <NavLink to="/parent" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <Users size={19} />
          <span>Phụ huynh</span>
        </NavLink>
      </nav>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Gamepad2,
  RotateCcw,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { FLASHCARDS } from '../data/flashcards';
import { TOPICS } from '../data/topics';
import { buildChildLearningSummary } from '../utils/analytics';
import { ChildProfileModal } from '../components/parent/ChildProfileModal';

export const DashboardPage: React.FC = () => {
  const {
    profiles,
    activeChild,
    selectChild,
    createChild,
    progressMap,
    activities,
    preferences,
    updatePreferences,
  } = useApp();

  const [showCreateModal, setShowCreateModal] = useState(false);

  const summary = useMemo(
    () => buildChildLearningSummary(FLASHCARDS, TOPICS, progressMap, activities),
    [progressMap, activities],
  );

  // Pick next recommended card honestly (due card first, otherwise first unlearned card)
  const nextCard = useMemo(() => {
    if (summary.dueCards.length > 0) return summary.dueCards[0].card;
    const unlearned = FLASHCARDS.find((c) => !progressMap[c.id] || progressMap[c.id].status === 'new');
    return unlearned || FLASHCARDS[0];
  }, [summary.dueCards, progressMap]);

  return (
    <div className="container page-section fade-in">
      {/* Greeting & Profile Switcher */}
      <div className="page-header">
        <div>
          <span className="badge" style={{ marginBottom: 8 }}>
            Dashboard học tập
          </span>
          <h1 className="page-title">
            {activeChild
              ? `Xin chào ${activeChild.nickname}! Hôm nay mình cùng học nhé`
              : 'Chào mừng ba mẹ và bé đến với ROSE!'}
          </h1>
          <p className="page-subtitle">
            Mỗi ngày chỉ cần 5–7 phút cùng thẻ ROSE Cards và vài câu luyện tập nhẹ nhàng để hạt mầm
            ngôn ngữ lớn lên từng chút một.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          {profiles.length > 1 && (
            <select
              aria-label="Chuyển hồ sơ trẻ"
              className="select"
              style={{ width: 'auto', minWidth: 160 }}
              value={activeChild?.id || ''}
              onChange={(e) => void selectChild(e.target.value)}
            >
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  Hồ sơ: {p.nickname}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowCreateModal(true)}
            id="btn-new-child-profile"
          >
            <UserPlus size={17} />
            <span>{activeChild ? 'Thêm hồ sơ bé' : 'Tạo hồ sơ cho bé'}</span>
          </button>
        </div>
      </div>

      {/* Empty Profile Onboarding Callout */}
      {!activeChild && (
        <div className="alert alert-info" style={{ marginBottom: 24 }}>
          <Sparkles size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Chưa có hồ sơ trẻ nào được tạo</strong>
            <p style={{ marginTop: 4 }}>
              Ba mẹ có thể tạo hồ sơ riêng cho từng bé (chỉ cần biệt danh, nhóm tuổi và màu giao diện
              yêu thích) hoặc bắt đầu học ngay — ROSE sẽ tự lưu lại tiến độ thật khi bé hoàn thành bài
              đầu tiên.
            </p>
          </div>
        </div>
      )}

      {/* Primary Action Strip + Language Selector */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div
          className="card"
          style={{
            backgroundColor: 'var(--color-secondary)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          <div>
            <span className="badge" style={{ backgroundColor: 'var(--color-surface)' }}>
              {summary.dueCount > 0 ? `Có ${summary.dueCount} thẻ đến hạn ôn hôm nay` : 'Gợi ý tiếp theo'}
            </span>
            <h2 style={{ fontSize: '1.35rem', marginTop: 10 }}>
              {summary.dueCount > 0
                ? 'Bắt đầu phiên ôn tập hôm nay'
                : `Khám phá thẻ: ${nextCard.word_en} • ${nextCard.word_zh} (${nextCard.meaning_vi})`}
            </h2>
            <p style={{ fontSize: '0.92rem', color: 'var(--color-text-muted)', marginTop: 6 }}>
              {summary.ruleBasedSuggestionVi}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link
              to={summary.dueCount > 0 ? '/review' : `/lesson/${nextCard.id}`}
              className="btn btn-primary"
              id="dashboard-continue-btn"
            >
              <span>{summary.dueCount > 0 ? 'Ôn tập ngay' : 'Tiếp tục học'}</span>
              <ArrowRight size={17} />
            </Link>
            <Link to="/practice" className="btn btn-outline">
              <Gamepad2 size={17} />
              <span>Luyện tập Active Recall</span>
            </Link>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', marginBottom: 6 }}>Chọn ngôn ngữ ưu tiên hôm nay</h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
              Tất cả thẻ học đều có đầy đủ cả hai ngôn ngữ, ba mẹ có thể chọn ưu tiên hiển thị tiếng Anh
              hoặc tiếng Trung giản thể trước.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn ${preferences.preferredLanguage === 'en' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => void updatePreferences({ preferredLanguage: 'en' })}
            >
              English – Tiếng Anh
            </button>
            <button
              type="button"
              className={`btn ${preferences.preferredLanguage === 'zh' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => void updatePreferences({ preferredLanguage: 'zh' })}
            >
              中文 – Tiếng Trung giản thể
            </button>
          </div>
          <Link to="/languages" style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-accent-strong)' }}>
            Xem chi tiết lộ trình 2 ngôn ngữ →
          </Link>
        </div>
      </div>

      {/* 4 Honest Stat Cards (never fabricated!) */}
      <div className="grid-4" style={{ marginBottom: 28 }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-text-muted)', fontSize: '0.86rem' }}>
            <BookOpen size={16} />
            <span>Thẻ đã học</span>
          </div>
          <div style={{ fontSize: '1.9rem', fontWeight: 900, marginTop: 6 }}>
            {summary.learnedCount}
            <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
              /{summary.totalCards}
            </span>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-text-muted)', fontSize: '0.86rem' }}>
            <RotateCcw size={16} />
            <span>Cần ôn hôm nay</span>
          </div>
          <div style={{ fontSize: '1.9rem', fontWeight: 900, marginTop: 6 }}>{summary.dueCount}</div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-text-muted)', fontSize: '0.86rem' }}>
            <CheckCircle2 size={16} />
            <span>Đã ghi nhớ ổn định</span>
          </div>
          <div style={{ fontSize: '1.9rem', fontWeight: 900, marginTop: 6 }}>{summary.masteredCount}</div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-text-muted)', fontSize: '0.86rem' }}>
            <Clock size={16} />
            <span>Hoạt động đã hoàn thành</span>
          </div>
          <div style={{ fontSize: '1.9rem', fontWeight: 900, marginTop: 6 }}>
            {summary.totalActivities}
          </div>
        </div>
      </div>

      {/* Topic Progress + Recent Activities */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: '1.2rem' }}>Tiến độ theo từng chủ đề</h2>
            <Link to="/topics" style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-accent-strong)' }}>
              Tất cả 10 chủ đề →
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {summary.topicProgress.map(({ topic, learned, total, percent }) => (
              <Link
                key={topic.id}
                to={`/topics?topic=${topic.id}`}
                style={{ display: 'flex', flexDirection: 'column', gap: 6 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span>
                    <strong>{topic.name_vi}</strong>{' '}
                    <span style={{ color: 'var(--color-text-muted)' }}>
                      ({topic.name_en} • <span className="zh-text">{topic.name_zh}</span>)
                    </span>
                  </span>
                  <span style={{ fontWeight: 700 }}>
                    {learned}/{total} thẻ
                  </span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${percent}%` }} />
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>Hoạt động học gần đây</h2>
          {activities.length === 0 ? (
            <div
              style={{
                padding: 20,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-bg)',
                border: '1.5px dashed var(--color-border-strong)',
                textAlign: 'center',
              }}
            >
              <p style={{ fontWeight: 700, marginBottom: 6 }}>Chưa có lịch sử hoạt động nào</p>
              <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', marginBottom: 14 }}>
                ROSE chỉ hiển thị dữ liệu học thật của bé (không tạo số liệu mẫu giả). Hãy mở một thẻ
                đầu tiên hoặc làm bài luyện tập ngắn nhé!
              </p>
              <Link to="/topics" className="btn btn-primary btn-sm">
                Chọn chủ đề đầu tiên
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {activities.slice(0, 8).map((act) => {
                const topic = TOPICS.find((t) => t.id === act.topicId);
                return (
                  <div
                    key={act.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                      padding: 12,
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--color-surface-soft)',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                        {topic ? topic.name_vi : 'Tổng hợp'} —{' '}
                        {act.language === 'en'
                          ? 'Tiếng Anh'
                          : act.language === 'zh'
                            ? 'Tiếng Trung'
                            : 'Song ngữ'}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                        {new Date(act.completedAt).toLocaleString('vi-VN')}
                      </div>
                    </div>
                    <span className="badge badge-success">
                      {act.correctAnswers}/{act.totalQuestions} đúng
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {showCreateModal && (
        <ChildProfileModal
          onClose={() => setShowCreateModal(false)}
          onSave={async (data) => {
            await createChild(data);
          }}
        />
      )}
    </div>
  );
};

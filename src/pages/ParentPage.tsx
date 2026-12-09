import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Edit3,
  HeartHandshake,
  ShieldCheck,
  Trash2,
  UserPlus,
  BookOpen,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { FLASHCARDS } from '../data/flashcards';
import { TOPICS } from '../data/topics';
import { buildChildLearningSummary } from '../utils/analytics';
import { ChildProfileModal } from '../components/parent/ChildProfileModal';
import { formatNextReviewRelativeVi } from '../utils/spacedRepetition';
import type { ChildProfile } from '../types';

export const ParentPage: React.FC = () => {
  const {
    profiles,
    activeChild,
    selectChild,
    createChild,
    updateChild,
    removeChild,
    progressMap,
    activities,
  } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingChild, setEditingChild] = useState<ChildProfile | null>(null);

  const summary = useMemo(
    () => buildChildLearningSummary(FLASHCARDS, TOPICS, progressMap, activities),
    [progressMap, activities],
  );

  const handleOpenCreate = () => {
    setEditingChild(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (child: ChildProfile) => {
    setEditingChild(child);
    setModalOpen(true);
  };

  const handleDelete = async (child: ChildProfile) => {
    const confirmed = window.confirm(
      `Ba mẹ có chắc muốn xóa hồ sơ “${child.nickname}” không? Thao tác này không thể hoàn tác.`,
    );
    if (confirmed) {
      await removeChild(child.id);
    }
  };

  return (
    <div className="container page-section fade-in">
      <div className="page-header">
        <div>
          <span className="badge" style={{ marginBottom: 8 }}>
            Khu vực dành cho phụ huynh
          </span>
          <h1 className="page-title">Theo dõi tiến độ &amp; Đồng hành cùng con</h1>
          <p className="page-subtitle">
            Mọi số liệu dưới đây phản ánh đúng tiến độ học thực tế của từng bé — không so sánh, không
            xếp hạng gây áp lực và không tạo số liệu mẫu giả.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
          <UserPlus size={17} />
          <span>Tạo hồ sơ bé mới</span>
        </button>
      </div>

      {/* Child Profile Switcher Cards */}
      <section className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>
          Hồ sơ trẻ em ({profiles.length})
        </h2>

        {profiles.length === 0 ? (
          <div className="alert alert-info">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              Chưa có hồ sơ trẻ nào. Ba mẹ hãy bấm <strong>“Tạo hồ sơ bé mới”</strong> để đặt biệt danh
              và chọn giao diện Pastel Pink hoặc Pastel Sky Blue cho con.
            </div>
          </div>
        ) : (
          <div className="grid-3">
            {profiles.map((child) => {
              const isActive = activeChild?.id === child.id;
              return (
                <div
                  key={child.id}
                  className="card"
                  style={{
                    padding: 16,
                    borderColor: isActive ? 'var(--color-accent-strong)' : 'var(--color-border)',
                    borderWidth: isActive ? 2 : 1.5,
                    backgroundColor: isActive ? 'var(--color-secondary)' : 'var(--color-surface-soft)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <strong style={{ fontSize: '1.1rem' }}>{child.nickname}</strong>
                      <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', marginTop: 2 }}>
                        Nhóm {child.ageGroup} tuổi
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                        Theme: {child.preferredTheme === 'pastel-pink' ? 'Pastel Pink' : 'Pastel Sky Blue'}
                      </div>
                    </div>
                    {isActive && <span className="badge badge-success">Đang xem</span>}
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}>
                    {!isActive && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => void selectChild(child.id)}
                      >
                        Xem tiến độ
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => handleOpenEdit(child)}
                    >
                      <Edit3 size={14} />
                      <span>Sửa</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => void handleDelete(child)}
                      aria-label={`Xóa hồ sơ ${child.nickname}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Active Child Progress Overview */}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>Thẻ đã học</div>
          <div style={{ fontSize: '1.85rem', fontWeight: 900, marginTop: 4 }}>
            {summary.learnedCount}/{summary.totalCards}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>Chủ đề hoàn thành</div>
          <div style={{ fontSize: '1.85rem', fontWeight: 900, marginTop: 4 }}>
            {summary.completedTopics.length}/{TOPICS.length}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>Hoạt động luyện tập</div>
          <div style={{ fontSize: '1.85rem', fontWeight: 900, marginTop: 4 }}>
            {summary.totalActivities}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>Lần học gần nhất</div>
          <div style={{ fontSize: '1rem', fontWeight: 800, marginTop: 10 }}>
            {summary.lastActiveAt
              ? new Date(summary.lastActiveAt).toLocaleString('vi-VN')
              : 'Chưa bắt đầu'}
          </div>
        </div>
      </div>

      {/* Rule-based Recommendation Banner (honestly labeled as MVP rule-based, NOT AI) */}
      <div className="alert alert-info" style={{ marginBottom: 24 }}>
        <HeartHandshake size={20} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Gợi ý đồng hành hôm nay (dựa trên quy tắc dữ liệu học tập – MVP)</strong>
          <p style={{ marginTop: 4 }}>{summary.ruleBasedSuggestionVi}</p>
        </div>
      </div>

      {/* Weak Words & Due Cards */}
      <div className="grid-2" style={{ marginBottom: 24, alignItems: 'start' }}>
        <section className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: 12 }}>
            Từ vựng con thường nhầm hoặc cần luyện thêm ({summary.weakCards.length})
          </h2>
          {summary.weakCards.length === 0 ? (
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
              {summary.learnedCount === 0
                ? 'Chưa có dữ liệu. Khi con bắt đầu ôn tập và luyện tập, các từ con dễ quên sẽ tự động hiện tại đây để ba mẹ cùng con ôn lại nhẹ nhàng.'
                : 'Tuyệt vời! Hiện chưa có từ nào bị nhầm nhiều.'}
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {summary.weakCards.map(({ card, progress }) => (
                <div
                  key={card.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    padding: 12,
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-surface-soft)',
                  }}
                >
                  <div>
                    <strong>
                      {card.word_en} • <span className="zh-text">{card.word_zh}</span>
                    </strong>{' '}
                    ({card.meaning_vi})
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                      Nhầm {progress.incorrectCount} lần • Đúng {progress.correctCount} lần
                    </div>
                  </div>
                  <Link to={`/lesson/${card.id}`} className="btn btn-secondary btn-sm">
                    Ôn lại
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: 12 }}>
            Từ vựng đến hạn ôn tập ({summary.dueCount})
          </h2>
          {summary.dueCards.length === 0 ? (
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
              Hiện không có thẻ nào quá hạn ôn tập. Ba mẹ có thể cùng con mở một thẻ mới ở mục Chủ đề.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {summary.dueCards.slice(0, 6).map(({ card, progress }) => (
                <div
                  key={card.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    padding: 12,
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <div>
                    <strong>
                      {card.word_en} • <span className="zh-text">{card.word_zh}</span>
                    </strong>{' '}
                    ({card.meaning_vi})
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                      {formatNextReviewRelativeVi(progress.nextReviewAt)}
                    </div>
                  </div>
                  <Link to="/review" className="btn btn-primary btn-sm">
                    Vào ôn
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Parent Support Guide & Privacy Notice */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <section className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
            <BookOpen size={19} />
            <span>Hướng dẫn ba mẹ đồng hành 5–7 phút mỗi tối</span>
          </h2>
          <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.92rem' }}>
            <li>
              <strong>Không cần tự phát âm:</strong> Ba mẹ chỉ cần quét mã QR trên thẻ ROSE Cards và bấm
              nút loa tiếng Anh / tiếng Trung cho con nghe mẫu.
            </li>
            <li>
              <strong>Biến thành trò chơi nhỏ:</strong> Trải 3 thẻ lên bàn, bấm loa để con nhặt đúng thẻ,
              hoặc che chữ để con nhìn hình nhớ lại từ.
            </li>
            <li>
              <strong>Khen sự cố gắng, không chê khi con quên:</strong> Quên từ là điều bình thường; nút{' '}
              <em>Again</em> giúp hệ thống nhắc lại đúng lúc để con nhớ chắc hơn.
            </li>
          </ol>
        </section>

        <section className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={19} />
            <span>Quyền riêng tư &amp; Bảo vệ dữ liệu trẻ em</span>
          </h2>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
            <li>Chỉ thu thập biệt danh, nhóm tuổi, ngôn ngữ học và tiến độ bài học của bé.</li>
            <li>Không công khai hồ sơ trẻ, không có bảng xếp hạng, không có quảng cáo bên thứ ba.</li>
            <li>
              Khi kết nối Firebase, Firestore Security Rules chỉ cho phép đúng tài khoản phụ huynh đọc và
              ghi dữ liệu của gia đình mình.
            </li>
            <li>
              Lưu ý trung thực: Đây là thiết kế bảo vệ dữ liệu giai đoạn MVP; nhóm dự kiến rà soát pháp lý
              chuyên môn trước khi triển khai thương mại rộng rãi.
            </li>
          </ul>
        </section>
      </div>

      {modalOpen && (
        <ChildProfileModal
          initial={editingChild}
          onClose={() => setModalOpen(false)}
          onSave={async (data) => {
            if (editingChild) {
              await updateChild({ ...editingChild, ...data });
            } else {
              await createChild(data);
            }
          }}
        />
      )}
    </div>
  );
};

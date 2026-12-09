import React from 'react';
import { Cloud, CloudOff, HardDrive, Loader2, RefreshCw, AlertTriangle } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export const SyncStatusBadge: React.FC = () => {
  const { syncState, pendingSyncCount, retrySync, user, firebaseConfigured } = useApp();

  if (!firebaseConfigured || !user) {
    return (
      <span
        className="badge badge-info"
        title="Dữ liệu hiện đang lưu tạm trên trình duyệt này. Đăng nhập với Firebase để đồng bộ đám mây giữa nhiều thiết bị."
      >
        <HardDrive size={13} />
        <span>Lưu cục bộ (chưa đồng bộ đám mây)</span>
      </span>
    );
  }

  if (syncState === 'loading' || syncState === 'syncing') {
    return (
      <span className="badge badge-info">
        <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} />
        <span>{syncState === 'loading' ? 'Đang tải dữ liệu...' : 'Đang đồng bộ...'}</span>
      </span>
    );
  }

  if (syncState === 'synced') {
    return (
      <span className="badge badge-success">
        <Cloud size={13} />
        <span>Đã đồng bộ Cloud Firestore</span>
      </span>
    );
  }

  if (syncState === 'offline-queued') {
    return (
      <span className="badge badge-warning">
        <CloudOff size={13} />
        <span>
          Ngoại tuyến ({pendingSyncCount > 0 ? `${pendingSyncCount} mục chờ đồng bộ` : 'chờ mạng'})
        </span>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => void retrySync()}
      className="badge badge-danger"
      style={{ cursor: 'pointer' }}
      title="Bấm để thử đồng bộ lại lên Firestore"
    >
      <AlertTriangle size={13} />
      <span>Lỗi đồng bộ — Thử lại</span>
      <RefreshCw size={12} />
    </button>
  );
};

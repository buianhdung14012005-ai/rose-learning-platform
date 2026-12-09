import type { CardProgress, ChildProfile, LearningActivity, UserPreferences } from '../types';
import {
  saveCardProgress,
  saveChildActivity,
  saveChildProfile,
  saveUserPreferences,
} from './firestoreService';

const QUEUE_KEY = 'rose_offline_sync_queue_v1';

export type PendingSyncOp =
  | {
      id: string;
      uid: string;
      type: 'progress';
      childId: string;
      payload: CardProgress;
      queuedAt: number;
    }
  | {
      id: string;
      uid: string;
      type: 'activity';
      childId: string;
      payload: LearningActivity;
      queuedAt: number;
    }
  | {
      id: string;
      uid: string;
      type: 'profile';
      payload: ChildProfile;
      queuedAt: number;
    }
  | {
      id: string;
      uid: string;
      type: 'preferences';
      payload: UserPreferences;
      queuedAt: number;
    };

export function readSyncQueue(): PendingSyncOp[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PendingSyncOp[]) : [];
  } catch {
    return [];
  }
}

function writeSyncQueue(ops: PendingSyncOp[]): void {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(ops));
  } catch {
    // ignore storage quota errors
  }
}

export function enqueueSyncOp(op: PendingSyncOp): void {
  const current = readSyncQueue();
  // Deduplicate same-target updates so latest wins
  const filtered = current.filter((item) => {
    if (item.uid !== op.uid || item.type !== op.type) return true;
    if (item.type === 'progress' && op.type === 'progress') {
      return !(item.childId === op.childId && item.payload.cardId === op.payload.cardId);
    }
    if (item.type === 'profile' && op.type === 'profile') {
      return item.payload.id !== op.payload.id;
    }
    if (item.type === 'preferences' && op.type === 'preferences') {
      return false;
    }
    return true;
  });
  filtered.push(op);
  writeSyncQueue(filtered);
}

export function getPendingCountForUser(uid: string): number {
  return readSyncQueue().filter((op) => op.uid === uid).length;
}

export async function flushSyncQueue(uid: string): Promise<{ synced: number; remaining: number }> {
  const all = readSyncQueue();
  const mine = all.filter((op) => op.uid === uid);
  const others = all.filter((op) => op.uid !== uid);
  if (mine.length === 0) return { synced: 0, remaining: 0 };

  const failed: PendingSyncOp[] = [];
  let synced = 0;

  for (const op of mine) {
    try {
      if (op.type === 'progress') {
        await saveCardProgress(uid, op.childId, op.payload);
      } else if (op.type === 'activity') {
        await saveChildActivity(uid, op.childId, op.payload);
      } else if (op.type === 'profile') {
        await saveChildProfile(uid, op.payload);
      } else if (op.type === 'preferences') {
        await saveUserPreferences(uid, op.payload);
      }
      synced += 1;
    } catch {
      failed.push(op);
    }
  }

  writeSyncQueue([...others, ...failed]);
  return { synced, remaining: failed.length };
}

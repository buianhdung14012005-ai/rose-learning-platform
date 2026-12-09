import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { firebaseAuth, isFirebaseConfigured } from '../services/firebase';
import {
  deleteChildProfile as deleteChildProfileCloud,
  loadChildActivities,
  loadChildProfiles,
  loadChildProgress,
  loadUserPreferences,
  saveCardProgress as saveCardProgressCloud,
  saveChildActivity as saveChildActivityCloud,
  saveChildProfile as saveChildProfileCloud,
  saveUserPreferences as saveUserPreferencesCloud,
  upsertParentUser,
} from '../services/firestoreService';
import { signOutReal } from '../services/authService';
import {
  enqueueSyncOp,
  flushSyncQueue,
  getPendingCountForUser,
} from '../services/syncQueue';
import { calculateNextReview } from '../utils/spacedRepetition';
import { useTheme } from './ThemeContext';
import type {
  AgeGroup,
  CardProgress,
  ChildProfile,
  DifficultyRating,
  LearningActivity,
  LearningLanguage,
  ParentUser,
  SyncState,
  ThemeId,
  UserPreferences,
} from '../types';

const LOCAL_PROFILES_KEY = 'rose_local_profiles_v1';
const LOCAL_ACTIVE_CHILD_KEY = 'rose_local_active_child_v1';
const LOCAL_PROGRESS_PREFIX = 'rose_local_progress_v1_';
const LOCAL_ACTIVITIES_PREFIX = 'rose_local_activities_v1_';
const LOCAL_PREFS_KEY = 'rose_local_prefs_v1';

interface AppContextValue {
  firebaseConfigured: boolean;
  authLoading: boolean;
  user: ParentUser | null;
  profiles: ChildProfile[];
  activeChild: ChildProfile | null;
  progressMap: Record<string, CardProgress>;
  activities: LearningActivity[];
  preferences: UserPreferences;
  syncState: SyncState;
  syncErrorVi: string | null;
  pendingSyncCount: number;
  isOnline: boolean;
  selectChild: (childId: string) => Promise<void>;
  createChild: (input: {
    nickname: string;
    ageGroup: AgeGroup;
    preferredTheme: ThemeId;
    learningLanguages: LearningLanguage[];
  }) => Promise<ChildProfile>;
  updateChild: (profile: ChildProfile) => Promise<void>;
  removeChild: (childId: string) => Promise<void>;
  updatePreferences: (patch: Partial<UserPreferences>) => Promise<void>;
  recordCardReview: (
    cardId: string,
    rating: DifficultyRating,
  ) => Promise<{ progress: CardProgress; savedToCloud: boolean; errorVi?: string }>;
  recordActivity: (
    input: Omit<LearningActivity, 'id' | 'completedAt'>,
  ) => Promise<{ activity: LearningActivity; savedToCloud: boolean; errorVi?: string }>;
  retrySync: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

const DEFAULT_PREFS: UserPreferences = {
  theme: 'pastel-pink',
  soundEnabled: true,
  preferredLanguage: 'en',
  speechRate: 0.9,
  updatedAt: 0,
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { theme, setTheme } = useTheme();
  const firebaseConfigured = isFirebaseConfigured();

  const [authLoading, setAuthLoading] = useState<boolean>(firebaseConfigured);
  const [user, setUser] = useState<ParentUser | null>(null);
  const [profiles, setProfiles] = useState<ChildProfile[]>([]);
  const [activeChildId, setActiveChildId] = useState<string | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, CardProgress>>({});
  const [activities, setActivities] = useState<LearningActivity[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences>(() => ({
    ...DEFAULT_PREFS,
    ...safeReadJson<Partial<UserPreferences>>(LOCAL_PREFS_KEY, {}),
    theme,
  }));
  const [syncState, setSyncState] = useState<SyncState>(
    firebaseConfigured ? 'loading' : 'local-only',
  );
  const [syncErrorVi, setSyncErrorVi] = useState<string | null>(null);
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(0);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  const activeChild = useMemo(
    () => profiles.find((p) => p.id === activeChildId) || profiles[0] || null,
    [profiles, activeChildId],
  );

  // Load local-mode data (for unauthenticated or unconfigured exploration)
  const loadLocalState = useCallback(() => {
    const localProfiles = safeReadJson<ChildProfile[]>(LOCAL_PROFILES_KEY, []);
    setProfiles(localProfiles);
    const savedActiveId = localStorage.getItem(LOCAL_ACTIVE_CHILD_KEY);
    const chosen =
      localProfiles.find((p) => p.id === savedActiveId) || localProfiles[0] || null;
    setActiveChildId(chosen?.id ?? null);

    if (chosen) {
      setProgressMap(
        safeReadJson<Record<string, CardProgress>>(`${LOCAL_PROGRESS_PREFIX}${chosen.id}`, {}),
      );
      setActivities(
        safeReadJson<LearningActivity[]>(`${LOCAL_ACTIVITIES_PREFIX}${chosen.id}`, []),
      );
      setTheme(chosen.preferredTheme);
    } else {
      setProgressMap({});
      setActivities([]);
    }
    setSyncState('local-only');
    setSyncErrorVi(null);
    setPendingSyncCount(0);
  }, [setTheme]);

  // Load child-specific cloud progress & activities
  const loadCloudChildData = useCallback(async (uid: string, childId: string) => {
    setSyncState('loading');
    setSyncErrorVi(null);
    try {
      const [cloudProgress, cloudActivities] = await Promise.all([
        loadChildProgress(uid, childId),
        loadChildActivities(uid, childId),
      ]);
      setProgressMap(cloudProgress);
      setActivities(cloudActivities);
      // Cache locally for faster reload/offline viewing
      safeWriteJson(`${LOCAL_PROGRESS_PREFIX}${childId}`, cloudProgress);
      safeWriteJson(`${LOCAL_ACTIVITIES_PREFIX}${childId}`, cloudActivities);
      const pending = getPendingCountForUser(uid);
      setPendingSyncCount(pending);
      setSyncState(pending > 0 ? 'offline-queued' : 'synced');
    } catch {
      setSyncErrorVi(
        'Không thể tải dữ liệu học tập từ Cloud Firestore. Đang hiển thị bản lưu tạm gần nhất trên thiết bị.',
      );
      setProgressMap(
        safeReadJson<Record<string, CardProgress>>(`${LOCAL_PROGRESS_PREFIX}${childId}`, {}),
      );
      setActivities(
        safeReadJson<LearningActivity[]>(`${LOCAL_ACTIVITIES_PREFIX}${childId}`, []),
      );
      setSyncState('error');
    }
  }, []);

  // Retry syncing queued offline ops
  const retrySync = useCallback(async () => {
    if (!user || !firebaseConfigured) return;
    if (!navigator.onLine) {
      setSyncState('offline-queued');
      setSyncErrorVi('Thiết bị đang ngoại tuyến. Dữ liệu sẽ tự đồng bộ khi có Internet.');
      return;
    }
    setSyncState('syncing');
    setSyncErrorVi(null);
    const { remaining } = await flushSyncQueue(user.uid);
    setPendingSyncCount(remaining);
    if (remaining === 0) {
      setSyncState('synced');
      if (activeChild) {
        await loadCloudChildData(user.uid, activeChild.id);
      }
    } else {
      setSyncState('error');
      setSyncErrorVi(`Còn ${remaining} thay đổi chưa đồng bộ được lên Firestore. Vui lòng thử lại.`);
    }
  }, [user, firebaseConfigured, activeChild, loadCloudChildData]);

  // Listen to online/offline events
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (user && firebaseConfigured) {
        void retrySync();
      }
    };
    const handleOffline = () => {
      setIsOnline(false);
      if (user && firebaseConfigured) {
        setSyncState('offline-queued');
      }
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [user, firebaseConfigured, retrySync]);

  // Subscribe to real Firebase Auth state
  useEffect(() => {
    if (!firebaseConfigured || !firebaseAuth) {
      setAuthLoading(false);
      loadLocalState();
      return;
    }

    const unsubscribe = onAuthStateChanged(firebaseAuth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setAuthLoading(false);
        loadLocalState();
        return;
      }

      const provider: 'google' | 'phone' = fbUser.providerData.some(
        (p) => p.providerId === 'phone',
      )
        ? 'phone'
        : 'google';

      const parentUser: ParentUser = {
        uid: fbUser.uid,
        email: fbUser.email,
        phoneNumber: fbUser.phoneNumber,
        displayName: fbUser.displayName,
        provider,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      setUser(parentUser);
      setAuthLoading(false);
      setSyncState('loading');
      setSyncErrorVi(null);

      try {
        await upsertParentUser(parentUser);
        await flushSyncQueue(fbUser.uid);

        const [cloudPrefs, cloudProfiles] = await Promise.all([
          loadUserPreferences(fbUser.uid),
          loadChildProfiles(fbUser.uid),
        ]);

        if (cloudPrefs) {
          setPreferences(cloudPrefs);
          setTheme(cloudPrefs.theme);
          safeWriteJson(LOCAL_PREFS_KEY, cloudPrefs);
        } else {
          // Push current local theme preference to cloud on first sign-in
          const initialPrefs: UserPreferences = {
            ...preferences,
            theme,
            updatedAt: Date.now(),
          };
          setPreferences(initialPrefs);
          await saveUserPreferencesCloud(fbUser.uid, initialPrefs);
        }

        setProfiles(cloudProfiles);
        const savedActive = localStorage.getItem(LOCAL_ACTIVE_CHILD_KEY);
        const chosen =
          cloudProfiles.find((p) => p.id === savedActive) || cloudProfiles[0] || null;
        setActiveChildId(chosen?.id ?? null);

        if (chosen) {
          setTheme(chosen.preferredTheme);
          await loadCloudChildData(fbUser.uid, chosen.id);
        } else {
          setProgressMap({});
          setActivities([]);
          setSyncState('synced');
        }
      } catch {
        setSyncState('error');
        setSyncErrorVi(
          'Đăng nhập thành công nhưng không tải được dữ liệu từ Firestore. Hãy kiểm tra kết nối mạng và Firestore Security Rules.',
        );
      }
    });

    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firebaseConfigured]);

  const selectChild = useCallback(
    async (childId: string) => {
      const target = profiles.find((p) => p.id === childId);
      if (!target) return;
      setActiveChildId(target.id);
      localStorage.setItem(LOCAL_ACTIVE_CHILD_KEY, target.id);
      setTheme(target.preferredTheme);

      if (user && firebaseConfigured) {
        await loadCloudChildData(user.uid, target.id);
      } else {
        setProgressMap(
          safeReadJson<Record<string, CardProgress>>(`${LOCAL_PROGRESS_PREFIX}${target.id}`, {}),
        );
        setActivities(
          safeReadJson<LearningActivity[]>(`${LOCAL_ACTIVITIES_PREFIX}${target.id}`, []),
        );
      }
    },
    [profiles, user, firebaseConfigured, loadCloudChildData, setTheme],
  );

  const createChild = useCallback(
    async (input: {
      nickname: string;
      ageGroup: AgeGroup;
      preferredTheme: ThemeId;
      learningLanguages: LearningLanguage[];
    }): Promise<ChildProfile> => {
      const now = Date.now();
      const profile: ChildProfile = {
        id: makeId('child'),
        nickname: input.nickname.trim(),
        ageGroup: input.ageGroup,
        preferredTheme: input.preferredTheme,
        learningLanguages:
          input.learningLanguages.length > 0 ? input.learningLanguages : ['en', 'zh'],
        createdAt: now,
        updatedAt: now,
      };

      const nextProfiles = [...profiles, profile];
      setProfiles(nextProfiles);
      setActiveChildId(profile.id);
      localStorage.setItem(LOCAL_ACTIVE_CHILD_KEY, profile.id);
      setProgressMap({});
      setActivities([]);
      setTheme(profile.preferredTheme);

      if (user && firebaseConfigured) {
        setSyncState('syncing');
        try {
          await saveChildProfileCloud(user.uid, profile);
          setSyncState('synced');
          setSyncErrorVi(null);
        } catch {
          enqueueSyncOp({
            id: makeId('op'),
            uid: user.uid,
            type: 'profile',
            payload: profile,
            queuedAt: Date.now(),
          });
          setPendingSyncCount(getPendingCountForUser(user.uid));
          setSyncState(navigator.onLine ? 'error' : 'offline-queued');
          setSyncErrorVi(
            'Chưa lưu được hồ sơ trẻ lên Cloud Firestore. Đã đưa vào hàng đợi đồng bộ lại.',
          );
        }
      } else {
        safeWriteJson(LOCAL_PROFILES_KEY, nextProfiles);
      }

      return profile;
    },
    [profiles, user, firebaseConfigured, setTheme],
  );

  const updateChild = useCallback(
    async (profile: ChildProfile) => {
      const updated: ChildProfile = { ...profile, updatedAt: Date.now() };
      const nextProfiles = profiles.map((p) => (p.id === updated.id ? updated : p));
      setProfiles(nextProfiles);
      if (activeChild?.id === updated.id) {
        setTheme(updated.preferredTheme);
      }

      if (user && firebaseConfigured) {
        setSyncState('syncing');
        try {
          await saveChildProfileCloud(user.uid, updated);
          setSyncState('synced');
          setSyncErrorVi(null);
        } catch {
          enqueueSyncOp({
            id: makeId('op'),
            uid: user.uid,
            type: 'profile',
            payload: updated,
            queuedAt: Date.now(),
          });
          setPendingSyncCount(getPendingCountForUser(user.uid));
          setSyncState(navigator.onLine ? 'error' : 'offline-queued');
          setSyncErrorVi('Chưa đồng bộ được cập nhật hồ sơ trẻ lên đám mây.');
        }
      } else {
        safeWriteJson(LOCAL_PROFILES_KEY, nextProfiles);
      }
    },
    [profiles, activeChild, user, firebaseConfigured, setTheme],
  );

  const removeChild = useCallback(
    async (childId: string) => {
      const remaining = profiles.filter((p) => p.id !== childId);
      setProfiles(remaining);
      const nextActive = remaining[0] || null;
      setActiveChildId(nextActive?.id ?? null);
      if (nextActive) {
        localStorage.setItem(LOCAL_ACTIVE_CHILD_KEY, nextActive.id);
      } else {
        localStorage.removeItem(LOCAL_ACTIVE_CHILD_KEY);
        setProgressMap({});
        setActivities([]);
      }

      if (user && firebaseConfigured) {
        try {
          await deleteChildProfileCloud(user.uid, childId);
          if (nextActive) {
            await loadCloudChildData(user.uid, nextActive.id);
          }
        } catch {
          setSyncState('error');
          setSyncErrorVi('Không thể xóa hồ sơ trẻ trên Firestore lúc này.');
        }
      } else {
        safeWriteJson(LOCAL_PROFILES_KEY, remaining);
        localStorage.removeItem(`${LOCAL_PROGRESS_PREFIX}${childId}`);
        localStorage.removeItem(`${LOCAL_ACTIVITIES_PREFIX}${childId}`);
        if (nextActive) {
          setProgressMap(
            safeReadJson<Record<string, CardProgress>>(
              `${LOCAL_PROGRESS_PREFIX}${nextActive.id}`,
              {},
            ),
          );
          setActivities(
            safeReadJson<LearningActivity[]>(
              `${LOCAL_ACTIVITIES_PREFIX}${nextActive.id}`,
              [],
            ),
          );
        }
      }
    },
    [profiles, user, firebaseConfigured, loadCloudChildData],
  );

  const updatePreferences = useCallback(
    async (patch: Partial<UserPreferences>) => {
      const next: UserPreferences = {
        ...preferences,
        ...patch,
        updatedAt: Date.now(),
      };
      setPreferences(next);
      safeWriteJson(LOCAL_PREFS_KEY, next);
      if (patch.theme) {
        setTheme(patch.theme);
        if (activeChild) {
          await updateChild({ ...activeChild, preferredTheme: patch.theme });
        }
      }

      if (user && firebaseConfigured) {
        try {
          await saveUserPreferencesCloud(user.uid, next);
          setSyncState('synced');
        } catch {
          enqueueSyncOp({
            id: makeId('op'),
            uid: user.uid,
            type: 'preferences',
            payload: next,
            queuedAt: Date.now(),
          });
          setPendingSyncCount(getPendingCountForUser(user.uid));
          setSyncState(navigator.onLine ? 'error' : 'offline-queued');
        }
      }
    },
    [preferences, setTheme, activeChild, updateChild, user, firebaseConfigured],
  );

  // Ensure an active child profile exists before writing progress (only if local exploration without creating one yet)
  const ensureChildProfile = useCallback(async (): Promise<ChildProfile> => {
    if (activeChild) return activeChild;
    return createChild({
      nickname: 'Bé yêu',
      ageGroup: '6-7',
      preferredTheme: theme,
      learningLanguages: ['en', 'zh'],
    });
  }, [activeChild, createChild, theme]);

  const recordCardReview = useCallback(
    async (cardId: string, rating: DifficultyRating) => {
      const child = await ensureChildProfile();
      const updated = calculateNextReview(progressMap[cardId], cardId, rating, Date.now());
      const nextMap = { ...progressMap, [cardId]: updated };
      setProgressMap(nextMap);
      safeWriteJson(`${LOCAL_PROGRESS_PREFIX}${child.id}`, nextMap);

      if (user && firebaseConfigured) {
        setSyncState('syncing');
        try {
          const merged = await saveCardProgressCloud(user.uid, child.id, updated);
          const mergedMap = { ...nextMap, [cardId]: merged };
          setProgressMap(mergedMap);
          safeWriteJson(`${LOCAL_PROGRESS_PREFIX}${child.id}`, mergedMap);
          setSyncState('synced');
          setSyncErrorVi(null);
          return { progress: merged, savedToCloud: true };
        } catch {
          enqueueSyncOp({
            id: makeId('op'),
            uid: user.uid,
            type: 'progress',
            childId: child.id,
            payload: updated,
            queuedAt: Date.now(),
          });
          setPendingSyncCount(getPendingCountForUser(user.uid));
          const offline = !navigator.onLine;
          setSyncState(offline ? 'offline-queued' : 'error');
          const msg = offline
            ? 'Đang mất mạng: kết quả ôn tập được lưu tạm và sẽ tự đồng bộ khi có Internet.'
            : 'Không thể ghi kết quả ôn tập lên Cloud Firestore. Đã đưa vào hàng đợi đồng bộ lại.';
          setSyncErrorVi(msg);
          return { progress: updated, savedToCloud: false, errorVi: msg };
        }
      }

      return { progress: updated, savedToCloud: false };
    },
    [ensureChildProfile, progressMap, user, firebaseConfigured],
  );

  const recordActivity = useCallback(
    async (input: Omit<LearningActivity, 'id' | 'completedAt'>) => {
      const child = await ensureChildProfile();
      const activity: LearningActivity = {
        ...input,
        id: makeId('act'),
        completedAt: Date.now(),
      };
      const nextActivities = [activity, ...activities];
      setActivities(nextActivities);
      safeWriteJson(`${LOCAL_ACTIVITIES_PREFIX}${child.id}`, nextActivities);

      if (user && firebaseConfigured) {
        setSyncState('syncing');
        try {
          await saveChildActivityCloud(user.uid, child.id, activity);
          setSyncState('synced');
          setSyncErrorVi(null);
          return { activity, savedToCloud: true };
        } catch {
          enqueueSyncOp({
            id: makeId('op'),
            uid: user.uid,
            type: 'activity',
            childId: child.id,
            payload: activity,
            queuedAt: Date.now(),
          });
          setPendingSyncCount(getPendingCountForUser(user.uid));
          const offline = !navigator.onLine;
          setSyncState(offline ? 'offline-queued' : 'error');
          const msg = offline
            ? 'Đang mất mạng: hoạt động luyện tập sẽ tự đồng bộ lên đám mây khi có Internet.'
            : 'Không thể lưu hoạt động lên Cloud Firestore lúc này.';
          setSyncErrorVi(msg);
          return { activity, savedToCloud: false, errorVi: msg };
        }
      }

      return { activity, savedToCloud: false };
    },
    [ensureChildProfile, activities, user, firebaseConfigured],
  );

  const signOut = useCallback(async () => {
    await signOutReal();
    setUser(null);
    loadLocalState();
  }, [loadLocalState]);

  return (
    <AppContext.Provider
      value={{
        firebaseConfigured,
        authLoading,
        user,
        profiles,
        activeChild,
        progressMap,
        activities,
        preferences,
        syncState,
        syncErrorVi,
        pendingSyncCount,
        isOnline,
        selectChild,
        createChild,
        updateChild,
        removeChild,
        updatePreferences,
        recordCardReview,
        recordActivity,
        retrySync,
        signOut,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

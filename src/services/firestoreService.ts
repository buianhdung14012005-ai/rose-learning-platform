import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { firestoreDb, isFirebaseConfigured } from './firebase';
import type {
  CardProgress,
  ChildProfile,
  LearningActivity,
  ParentUser,
  UserPreferences,
} from '../types';

function requireDb() {
  if (!isFirebaseConfigured() || !firestoreDb) {
    throw new Error('Firebase Firestore chưa được cấu hình.');
  }
  return firestoreDb;
}

export async function upsertParentUser(user: ParentUser): Promise<void> {
  const db = requireDb();
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);
  const now = Date.now();
  await setDoc(
    ref,
    {
      email: user.email,
      phoneNumber: user.phoneNumber,
      displayName: user.displayName,
      provider: user.provider,
      createdAt: snap.exists() ? snap.data().createdAt ?? now : now,
      updatedAt: now,
    },
    { merge: true },
  );
}

export async function loadUserPreferences(uid: string): Promise<UserPreferences | null> {
  const db = requireDb();
  const ref = doc(db, 'users', uid, 'settings', 'preferences');
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return snap.data() as UserPreferences;
}

export async function saveUserPreferences(uid: string, prefs: UserPreferences): Promise<void> {
  const db = requireDb();
  const ref = doc(db, 'users', uid, 'settings', 'preferences');
  await setDoc(ref, { ...prefs, updatedAt: Date.now() }, { merge: true });
}

export async function loadChildProfiles(uid: string): Promise<ChildProfile[]> {
  const db = requireDb();
  const colRef = collection(db, 'users', uid, 'childProfiles');
  const q = query(colRef, orderBy('createdAt', 'asc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ ...(d.data() as Omit<ChildProfile, 'id'>), id: d.id }));
}

export async function saveChildProfile(uid: string, profile: ChildProfile): Promise<void> {
  const db = requireDb();
  const ref = doc(db, 'users', uid, 'childProfiles', profile.id);
  await setDoc(
    ref,
    {
      nickname: profile.nickname,
      ageGroup: profile.ageGroup,
      preferredTheme: profile.preferredTheme,
      learningLanguages: profile.learningLanguages,
      createdAt: profile.createdAt,
      updatedAt: profile.updatedAt,
    },
    { merge: true },
  );
}

export async function deleteChildProfile(uid: string, childId: string): Promise<void> {
  const db = requireDb();
  const ref = doc(db, 'users', uid, 'childProfiles', childId);
  await deleteDoc(ref);
}

export async function loadChildProgress(
  uid: string,
  childId: string,
): Promise<Record<string, CardProgress>> {
  const db = requireDb();
  const colRef = collection(db, 'users', uid, 'childProfiles', childId, 'progress');
  const snap = await getDocs(colRef);
  const result: Record<string, CardProgress> = {};
  snap.docs.forEach((d) => {
    const data = d.data() as CardProgress;
    result[d.id] = { ...data, cardId: d.id };
  });
  return result;
}

/**
 * Conflict-aware progress write: compares remote updatedAt before writing so
 * concurrent multi-device usage does not silently overwrite newer reviews.
 */
export async function saveCardProgress(
  uid: string,
  childId: string,
  progress: CardProgress,
): Promise<CardProgress> {
  const db = requireDb();
  const ref = doc(db, 'users', uid, 'childProfiles', childId, 'progress', progress.cardId);
  const existingSnap = await getDoc(ref);

  if (existingSnap.exists()) {
    const remote = existingSnap.data() as CardProgress;
    if (remote.updatedAt && remote.updatedAt > progress.updatedAt) {
      // Remote has a newer update from another device: merge counts safely
      const merged: CardProgress = {
        ...remote,
        reviewCount: Math.max(remote.reviewCount, progress.reviewCount),
        correctCount: Math.max(remote.correctCount, progress.correctCount),
        incorrectCount: Math.max(remote.incorrectCount, progress.incorrectCount),
      };
      await setDoc(ref, merged, { merge: true });
      return merged;
    }
  }

  await setDoc(ref, progress, { merge: true });
  return progress;
}

export async function loadChildActivities(
  uid: string,
  childId: string,
): Promise<LearningActivity[]> {
  const db = requireDb();
  const colRef = collection(db, 'users', uid, 'childProfiles', childId, 'activities');
  const q = query(colRef, orderBy('completedAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ ...(d.data() as Omit<LearningActivity, 'id'>), id: d.id }));
}

export async function saveChildActivity(
  uid: string,
  childId: string,
  activity: LearningActivity,
): Promise<void> {
  const db = requireDb();
  const ref = doc(db, 'users', uid, 'childProfiles', childId, 'activities', activity.id);
  await setDoc(ref, {
    activityType: activity.activityType,
    topicId: activity.topicId,
    language: activity.language,
    score: activity.score,
    correctAnswers: activity.correctAnswers,
    totalQuestions: activity.totalQuestions,
    completedAt: activity.completedAt,
  });
}

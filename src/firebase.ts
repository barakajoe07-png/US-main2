import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { PoemEntry, PoemMood, PoemAuthor } from './utils/poems';
import { DateSpotEntry, DateSpotCategory } from './utils/dateSpots';
import { PolaroidMemory, PolaroidFilterId } from './utils/polaroidMemories';

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function sanitizeDocId(rawId: string): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return cleaned || `id_${Date.now()}`;
}

export async function signInWithGoogle(): Promise<User | null> {
  const result = await signInWithPopup(auth, googleProvider);
  if (result.user) {
    await upsertUserProfile(result.user);
  }
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function upsertUserProfile(user: User): Promise<void> {
  if (!user.emailVerified) return;
  const path = `users/${user.uid}`;
  try {
    await setDoc(
      doc(db, 'users', user.uid),
      {
        uid: user.uid,
        displayName: (user.displayName || user.email || 'Slappy Partner').slice(0, 80),
        email: (user.email || '').slice(0, 160),
        photoUrl: (user.photoURL || '').slice(0, 512),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// ======================= POEMS FIRESTORE SYNC =======================

export function subscribeUserPoems(
  uid: string,
  onData: (poems: PoemEntry[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, 'poems'),
    where('ownerUid', '==', uid),
    orderBy('updatedAt', 'desc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list: PoemEntry[] = snapshot.docs.map((d) => {
        const data = d.data();
        const ts = data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date();
        return {
          id: d.id,
          title: String(data.title || 'Untitled'),
          body: String(data.body || ''),
          mood: (data.mood as PoemMood) || 'bed_peace',
          author: (data.author as PoemAuthor) || 'Both',
          isFavorite: Boolean(data.isFavorite),
          coverColor: String(data.coverColor || '#fbbf24'),
          updatedAt: ts.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        };
      });
      onData(list);
    },
    (err) => {
      if (onError) onError(err);
      else console.error('Poems snapshot error:', err);
    }
  );
}

export async function savePoemToFirestore(uid: string, poem: PoemEntry): Promise<void> {
  const docId = sanitizeDocId(poem.id);
  const path = `poems/${docId}`;
  try {
    await setDoc(doc(db, 'poems', docId), {
      ownerUid: uid,
      title: poem.title.slice(0, 120),
      body: poem.body.slice(0, 4000),
      mood: poem.mood,
      author: poem.author,
      isFavorite: Boolean(poem.isFavorite),
      coverColor: (poem.coverColor || '#fbbf24').slice(0, 40),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updatePoemContentInFirestore(
  poemId: string,
  updates: { title: string; body: string; mood: PoemMood; author: PoemAuthor; coverColor: string }
): Promise<void> {
  const docId = sanitizeDocId(poemId);
  const path = `poems/${docId}`;
  try {
    await updateDoc(doc(db, 'poems', docId), {
      title: updates.title.slice(0, 120),
      body: updates.body.slice(0, 4000),
      mood: updates.mood,
      author: updates.author,
      coverColor: updates.coverColor.slice(0, 40),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function togglePoemFavoriteInFirestore(poemId: string, isFavorite: boolean): Promise<void> {
  const docId = sanitizeDocId(poemId);
  const path = `poems/${docId}`;
  try {
    await updateDoc(doc(db, 'poems', docId), {
      isFavorite: Boolean(isFavorite),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deletePoemInFirestore(poemId: string): Promise<void> {
  const docId = sanitizeDocId(poemId);
  const path = `poems/${docId}`;
  try {
    await deleteDoc(doc(db, 'poems', docId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ======================= POLAROID MEMORIES FIRESTORE SYNC =======================

export function subscribeUserMemories(
  uid: string,
  onData: (memories: PolaroidMemory[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, 'memories'),
    where('ownerUid', '==', uid),
    orderBy('updatedAt', 'desc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list: PolaroidMemory[] = snapshot.docs.map((d) => {
        const data = d.data();
        const latestCaption = typeof data.latestCaption === 'string' && data.latestCaption.trim() ? data.latestCaption.trim() : null;
        return {
          id: d.id,
          title: String(data.title || 'Memory'),
          date: String(data.dateLabel || 'Recently'),
          imageUrl: String(data.imageUrl || '/images/slappy_vibes_poster_1793954947574.jpg'),
          story: String(data.story || ''),
          author: (data.author as PolaroidMemory['author']) || 'Both',
          category: (data.category as PolaroidMemory['category']) || 'milestone',
          associatedTrack: typeof data.associatedTrack === 'string' ? data.associatedTrack : undefined,
          likes: Number(data.likes || 0),
          rotationDeg: Number(data.rotationDeg || 0),
          tapeColor: typeof data.tapeColor === 'string' ? data.tapeColor : 'rgba(244, 63, 94, 0.7)',
          filter: (data.filter as PolaroidFilterId) || 'original',
          comments: latestCaption
            ? [{ id: `${d.id}_cap`, text: latestCaption, createdAt: 'Synced' }]
            : [],
        };
      });
      onData(list);
    },
    (err) => {
      if (onError) onError(err);
      else console.error('Memories snapshot error:', err);
    }
  );
}

export async function saveMemoryToFirestore(uid: string, memory: PolaroidMemory): Promise<void> {
  const docId = sanitizeDocId(memory.id);
  const path = `memories/${docId}`;
  // Ensure imageUrl fits rules limit (<= 4096 chars); fallback to preset poster if local large PNG dataUrl
  const safeImageUrl =
    memory.imageUrl && memory.imageUrl.length <= 4096
      ? memory.imageUrl
      : '/images/slappy_vibes_poster_1793954947574.jpg';
  const latestCaption = memory.comments && memory.comments.length > 0
    ? memory.comments[memory.comments.length - 1].text.slice(0, 160)
    : undefined;

  try {
    const payload: Record<string, unknown> = {
      ownerUid: uid,
      title: memory.title.slice(0, 120),
      dateLabel: (memory.date || 'Recently').slice(0, 80),
      imageUrl: safeImageUrl,
      story: memory.story.slice(0, 1200),
      author: memory.author,
      category: memory.category,
      filter: memory.filter || 'original',
      likes: Math.max(0, Math.min(100000, Math.floor(memory.likes || 0))),
      rotationDeg: Math.max(-15, Math.min(15, Number(memory.rotationDeg || 0))),
      commentsCount: Math.max(0, Math.min(500, memory.comments?.length || 0)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (latestCaption) payload.latestCaption = latestCaption;
    if (memory.associatedTrack) payload.associatedTrack = memory.associatedTrack.slice(0, 120);
    if (memory.tapeColor) payload.tapeColor = memory.tapeColor.slice(0, 64);

    await setDoc(doc(db, 'memories', docId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateMemoryFilterInFirestore(memoryId: string, filter: PolaroidFilterId): Promise<void> {
  const docId = sanitizeDocId(memoryId);
  const path = `memories/${docId}`;
  try {
    await updateDoc(doc(db, 'memories', docId), {
      filter,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateMemoryLikesInFirestore(memoryId: string, likes: number): Promise<void> {
  const docId = sanitizeDocId(memoryId);
  const path = `memories/${docId}`;
  try {
    await updateDoc(doc(db, 'memories', docId), {
      likes: Math.max(0, Math.min(100000, Math.floor(likes))),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateMemoryCaptionInFirestore(
  memoryId: string,
  latestCaption: string,
  commentsCount: number
): Promise<void> {
  const docId = sanitizeDocId(memoryId);
  const path = `memories/${docId}`;
  try {
    await updateDoc(doc(db, 'memories', docId), {
      latestCaption: latestCaption.slice(0, 160),
      commentsCount: Math.max(0, Math.min(500, Math.floor(commentsCount))),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteMemoryInFirestore(memoryId: string): Promise<void> {
  const docId = sanitizeDocId(memoryId);
  const path = `memories/${docId}`;
  try {
    await deleteDoc(doc(db, 'memories', docId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ======================= DATE SPOTS FIRESTORE SYNC =======================

export function subscribeUserDateSpots(
  uid: string,
  onData: (spots: DateSpotEntry[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, 'dateSpots'),
    where('ownerUid', '==', uid),
    orderBy('updatedAt', 'desc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list: DateSpotEntry[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title || 'Pinned Spot'),
          note: String(data.note || ''),
          category: (data.category as DateSpotCategory) || 'stargaze',
          lat: Number(data.lat || 34.0869),
          lng: Number(data.lng || -118.2702),
          visited: Boolean(data.visited),
          placeId: typeof data.placeId === 'string' ? data.placeId : undefined,
        };
      });
      onData(list);
    },
    (err) => {
      if (onError) onError(err);
      else console.error('DateSpots snapshot error:', err);
    }
  );
}

export async function saveDateSpotToFirestore(uid: string, spot: DateSpotEntry): Promise<void> {
  const docId = sanitizeDocId(spot.id);
  const path = `dateSpots/${docId}`;
  try {
    const payload: Record<string, unknown> = {
      ownerUid: uid,
      title: spot.title.slice(0, 120),
      note: spot.note.slice(0, 500),
      category: spot.category,
      lat: Number(spot.lat),
      lng: Number(spot.lng),
      visited: Boolean(spot.visited),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (spot.placeId) payload.placeId = spot.placeId.slice(0, 128);
    await setDoc(doc(db, 'dateSpots', docId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function toggleDateSpotVisitedInFirestore(spotId: string, visited: boolean): Promise<void> {
  const docId = sanitizeDocId(spotId);
  const path = `dateSpots/${docId}`;
  try {
    await updateDoc(doc(db, 'dateSpots', docId), {
      visited: Boolean(visited),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteDateSpotInFirestore(spotId: string): Promise<void> {
  const docId = sanitizeDocId(spotId);
  const path = `dateSpots/${docId}`;
  try {
    await deleteDoc(doc(db, 'dateSpots', docId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ======================= GAME SCORES FIRESTORE SYNC =======================

export async function saveGameScoreToFirestore(
  uid: string,
  entry: {
    gameId: 'cosmic_beat' | 'dj_wars' | 'couple_trivia';
    playerLabel: string;
    score: number;
    maxCombo: number;
    accuracy: number;
  }
): Promise<void> {
  const docId = sanitizeDocId(`score_${entry.gameId}_${Date.now()}`);
  const path = `gameScores/${docId}`;
  try {
    await setDoc(doc(db, 'gameScores', docId), {
      ownerUid: uid,
      gameId: entry.gameId,
      playerLabel: entry.playerLabel.slice(0, 60),
      score: Math.max(0, Math.min(1000000, Math.floor(entry.score))),
      maxCombo: Math.max(0, Math.min(10000, Math.floor(entry.maxCombo))),
      accuracy: Math.max(0, Math.min(100, Math.floor(entry.accuracy))),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export function subscribeGameScores(
  uid: string,
  onData: (scores: { id: string; gameId: string; playerLabel: string; score: number; maxCombo: number; accuracy: number }[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'gameScores'),
    where('ownerUid', '==', uid),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.slice(0, 20).map((d) => {
        const data = d.data();
        return {
          id: d.id,
          gameId: String(data.gameId || 'cosmic_beat'),
          playerLabel: String(data.playerLabel || 'Slappy Duo'),
          score: Number(data.score || 0),
          maxCombo: Number(data.maxCombo || 0),
          accuracy: Number(data.accuracy || 100),
        };
      });
      onData(list);
    },
    (err) => {
      console.error('GameScores snapshot error:', err);
    }
  );
}

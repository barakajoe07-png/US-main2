"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OperationType = exports.googleProvider = exports.auth = exports.db = void 0;
exports.handleFirestoreError = handleFirestoreError;
exports.testConnection = testConnection;
exports.sanitizeDocId = sanitizeDocId;
exports.signInWithGoogle = signInWithGoogle;
exports.signOutUser = signOutUser;
exports.upsertUserProfile = upsertUserProfile;
exports.subscribeUserPoems = subscribeUserPoems;
exports.savePoemToFirestore = savePoemToFirestore;
exports.updatePoemContentInFirestore = updatePoemContentInFirestore;
exports.togglePoemFavoriteInFirestore = togglePoemFavoriteInFirestore;
exports.deletePoemInFirestore = deletePoemInFirestore;
exports.subscribeUserMemories = subscribeUserMemories;
exports.saveMemoryToFirestore = saveMemoryToFirestore;
exports.updateMemoryFilterInFirestore = updateMemoryFilterInFirestore;
exports.updateMemoryLikesInFirestore = updateMemoryLikesInFirestore;
exports.updateMemoryCaptionInFirestore = updateMemoryCaptionInFirestore;
exports.deleteMemoryInFirestore = deleteMemoryInFirestore;
exports.subscribeUserDateSpots = subscribeUserDateSpots;
exports.saveDateSpotToFirestore = saveDateSpotToFirestore;
exports.toggleDateSpotVisitedInFirestore = toggleDateSpotVisitedInFirestore;
exports.deleteDateSpotInFirestore = deleteDateSpotInFirestore;
exports.saveGameScoreToFirestore = saveGameScoreToFirestore;
exports.subscribeGameScores = subscribeGameScores;
const app_1 = require("firebase/app");
const auth_1 = require("firebase/auth");
const firestore_1 = require("firebase/firestore");
const firebase_applet_config_json_1 = __importDefault(require("../firebase-applet-config.json"));
const app = (0, app_1.getApps)().length > 0 ? (0, app_1.getApps)()[0] : (0, app_1.initializeApp)(firebase_applet_config_json_1.default);
exports.db = (0, firestore_1.getFirestore)(app, firebase_applet_config_json_1.default.firestoreDatabaseId);
exports.auth = (0, auth_1.getAuth)(app);
exports.googleProvider = new auth_1.GoogleAuthProvider();
var OperationType;
(function (OperationType) {
    OperationType["CREATE"] = "create";
    OperationType["UPDATE"] = "update";
    OperationType["DELETE"] = "delete";
    OperationType["LIST"] = "list";
    OperationType["GET"] = "get";
    OperationType["WRITE"] = "write";
})(OperationType || (exports.OperationType = OperationType = {}));
function handleFirestoreError(error, operationType, path) {
    const errInfo = {
        error: error instanceof Error ? error.message : String(error),
        authInfo: {
            userId: exports.auth.currentUser?.uid,
            email: exports.auth.currentUser?.email,
            emailVerified: exports.auth.currentUser?.emailVerified,
            isAnonymous: exports.auth.currentUser?.isAnonymous,
            tenantId: exports.auth.currentUser?.tenantId,
            providerInfo: exports.auth.currentUser?.providerData.map((provider) => ({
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
async function testConnection() {
    try {
        await (0, firestore_1.getDocFromServer)((0, firestore_1.doc)(exports.db, 'test', 'connection'));
    }
    catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
            console.error('Please check your Firebase configuration.');
        }
    }
}
function sanitizeDocId(rawId) {
    const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
    return cleaned || `id_${Date.now()}`;
}
async function signInWithGoogle() {
    const result = await (0, auth_1.signInWithPopup)(exports.auth, exports.googleProvider);
    if (result.user) {
        await upsertUserProfile(result.user);
    }
    return result.user;
}
async function signOutUser() {
    await (0, auth_1.signOut)(exports.auth);
}
async function upsertUserProfile(user) {
    if (!user.emailVerified)
        return;
    const path = `users/${user.uid}`;
    try {
        await (0, firestore_1.setDoc)((0, firestore_1.doc)(exports.db, 'users', user.uid), {
            uid: user.uid,
            displayName: (user.displayName || user.email || 'Slappy Partner').slice(0, 80),
            email: (user.email || '').slice(0, 160),
            photoUrl: (user.photoURL || '').slice(0, 512),
            updatedAt: (0, firestore_1.serverTimestamp)(),
        }, { merge: true });
    }
    catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
    }
}
// ======================= POEMS FIRESTORE SYNC =======================
function subscribeUserPoems(uid, onData, onError) {
    const q = (0, firestore_1.query)((0, firestore_1.collection)(exports.db, 'poems'), (0, firestore_1.where)('ownerUid', '==', uid), (0, firestore_1.orderBy)('updatedAt', 'desc'));
    return (0, firestore_1.onSnapshot)(q, (snapshot) => {
        const list = snapshot.docs.map((d) => {
            const data = d.data();
            const ts = data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date();
            return {
                id: d.id,
                title: String(data.title || 'Untitled'),
                body: String(data.body || ''),
                mood: data.mood || 'bed_peace',
                author: data.author || 'Both',
                isFavorite: Boolean(data.isFavorite),
                coverColor: String(data.coverColor || '#fbbf24'),
                updatedAt: ts.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            };
        });
        onData(list);
    }, (err) => {
        if (onError)
            onError(err);
        else
            console.error('Poems snapshot error:', err);
    });
}
async function savePoemToFirestore(uid, poem) {
    const docId = sanitizeDocId(poem.id);
    const path = `poems/${docId}`;
    try {
        await (0, firestore_1.setDoc)((0, firestore_1.doc)(exports.db, 'poems', docId), {
            ownerUid: uid,
            title: poem.title.slice(0, 120),
            body: poem.body.slice(0, 4000),
            mood: poem.mood,
            author: poem.author,
            isFavorite: Boolean(poem.isFavorite),
            coverColor: (poem.coverColor || '#fbbf24').slice(0, 40),
            createdAt: (0, firestore_1.serverTimestamp)(),
            updatedAt: (0, firestore_1.serverTimestamp)(),
        });
    }
    catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
    }
}
async function updatePoemContentInFirestore(poemId, updates) {
    const docId = sanitizeDocId(poemId);
    const path = `poems/${docId}`;
    try {
        await (0, firestore_1.updateDoc)((0, firestore_1.doc)(exports.db, 'poems', docId), {
            title: updates.title.slice(0, 120),
            body: updates.body.slice(0, 4000),
            mood: updates.mood,
            author: updates.author,
            coverColor: updates.coverColor.slice(0, 40),
            updatedAt: (0, firestore_1.serverTimestamp)(),
        });
    }
    catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
    }
}
async function togglePoemFavoriteInFirestore(poemId, isFavorite) {
    const docId = sanitizeDocId(poemId);
    const path = `poems/${docId}`;
    try {
        await (0, firestore_1.updateDoc)((0, firestore_1.doc)(exports.db, 'poems', docId), {
            isFavorite: Boolean(isFavorite),
            updatedAt: (0, firestore_1.serverTimestamp)(),
        });
    }
    catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
    }
}
async function deletePoemInFirestore(poemId) {
    const docId = sanitizeDocId(poemId);
    const path = `poems/${docId}`;
    try {
        await (0, firestore_1.deleteDoc)((0, firestore_1.doc)(exports.db, 'poems', docId));
    }
    catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
    }
}
// ======================= POLAROID MEMORIES FIRESTORE SYNC =======================
function subscribeUserMemories(uid, onData, onError) {
    const q = (0, firestore_1.query)((0, firestore_1.collection)(exports.db, 'memories'), (0, firestore_1.where)('ownerUid', '==', uid), (0, firestore_1.orderBy)('updatedAt', 'desc'));
    return (0, firestore_1.onSnapshot)(q, (snapshot) => {
        const list = snapshot.docs.map((d) => {
            const data = d.data();
            const latestCaption = typeof data.latestCaption === 'string' && data.latestCaption.trim() ? data.latestCaption.trim() : null;
            return {
                id: d.id,
                title: String(data.title || 'Memory'),
                date: String(data.dateLabel || 'Recently'),
                imageUrl: String(data.imageUrl || '/images/slappy_vibes_poster_1793954947574.jpg'),
                story: String(data.story || ''),
                author: data.author || 'Both',
                category: data.category || 'milestone',
                associatedTrack: typeof data.associatedTrack === 'string' ? data.associatedTrack : undefined,
                likes: Number(data.likes || 0),
                rotationDeg: Number(data.rotationDeg || 0),
                tapeColor: typeof data.tapeColor === 'string' ? data.tapeColor : 'rgba(244, 63, 94, 0.7)',
                filter: data.filter || 'original',
                comments: latestCaption
                    ? [{ id: `${d.id}_cap`, text: latestCaption, createdAt: 'Synced' }]
                    : [],
            };
        });
        onData(list);
    }, (err) => {
        if (onError)
            onError(err);
        else
            console.error('Memories snapshot error:', err);
    });
}
async function saveMemoryToFirestore(uid, memory) {
    const docId = sanitizeDocId(memory.id);
    const path = `memories/${docId}`;
    // Ensure imageUrl fits rules limit (<= 4096 chars); fallback to preset poster if local large PNG dataUrl
    const safeImageUrl = memory.imageUrl && memory.imageUrl.length <= 4096
        ? memory.imageUrl
        : '/images/slappy_vibes_poster_1793954947574.jpg';
    const latestCaption = memory.comments && memory.comments.length > 0
        ? memory.comments[memory.comments.length - 1].text.slice(0, 160)
        : undefined;
    try {
        const payload = {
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
            createdAt: (0, firestore_1.serverTimestamp)(),
            updatedAt: (0, firestore_1.serverTimestamp)(),
        };
        if (latestCaption)
            payload.latestCaption = latestCaption;
        if (memory.associatedTrack)
            payload.associatedTrack = memory.associatedTrack.slice(0, 120);
        if (memory.tapeColor)
            payload.tapeColor = memory.tapeColor.slice(0, 64);
        await (0, firestore_1.setDoc)((0, firestore_1.doc)(exports.db, 'memories', docId), payload);
    }
    catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
    }
}
async function updateMemoryFilterInFirestore(memoryId, filter) {
    const docId = sanitizeDocId(memoryId);
    const path = `memories/${docId}`;
    try {
        await (0, firestore_1.updateDoc)((0, firestore_1.doc)(exports.db, 'memories', docId), {
            filter,
            updatedAt: (0, firestore_1.serverTimestamp)(),
        });
    }
    catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
    }
}
async function updateMemoryLikesInFirestore(memoryId, likes) {
    const docId = sanitizeDocId(memoryId);
    const path = `memories/${docId}`;
    try {
        await (0, firestore_1.updateDoc)((0, firestore_1.doc)(exports.db, 'memories', docId), {
            likes: Math.max(0, Math.min(100000, Math.floor(likes))),
            updatedAt: (0, firestore_1.serverTimestamp)(),
        });
    }
    catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
    }
}
async function updateMemoryCaptionInFirestore(memoryId, latestCaption, commentsCount) {
    const docId = sanitizeDocId(memoryId);
    const path = `memories/${docId}`;
    try {
        await (0, firestore_1.updateDoc)((0, firestore_1.doc)(exports.db, 'memories', docId), {
            latestCaption: latestCaption.slice(0, 160),
            commentsCount: Math.max(0, Math.min(500, Math.floor(commentsCount))),
            updatedAt: (0, firestore_1.serverTimestamp)(),
        });
    }
    catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
    }
}
async function deleteMemoryInFirestore(memoryId) {
    const docId = sanitizeDocId(memoryId);
    const path = `memories/${docId}`;
    try {
        await (0, firestore_1.deleteDoc)((0, firestore_1.doc)(exports.db, 'memories', docId));
    }
    catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
    }
}
// ======================= DATE SPOTS FIRESTORE SYNC =======================
function subscribeUserDateSpots(uid, onData, onError) {
    const q = (0, firestore_1.query)((0, firestore_1.collection)(exports.db, 'dateSpots'), (0, firestore_1.where)('ownerUid', '==', uid), (0, firestore_1.orderBy)('updatedAt', 'desc'));
    return (0, firestore_1.onSnapshot)(q, (snapshot) => {
        const list = snapshot.docs.map((d) => {
            const data = d.data();
            return {
                id: d.id,
                title: String(data.title || 'Pinned Spot'),
                note: String(data.note || ''),
                category: data.category || 'stargaze',
                lat: Number(data.lat || 34.0869),
                lng: Number(data.lng || -118.2702),
                visited: Boolean(data.visited),
                placeId: typeof data.placeId === 'string' ? data.placeId : undefined,
            };
        });
        onData(list);
    }, (err) => {
        if (onError)
            onError(err);
        else
            console.error('DateSpots snapshot error:', err);
    });
}
async function saveDateSpotToFirestore(uid, spot) {
    const docId = sanitizeDocId(spot.id);
    const path = `dateSpots/${docId}`;
    try {
        const payload = {
            ownerUid: uid,
            title: spot.title.slice(0, 120),
            note: spot.note.slice(0, 500),
            category: spot.category,
            lat: Number(spot.lat),
            lng: Number(spot.lng),
            visited: Boolean(spot.visited),
            createdAt: (0, firestore_1.serverTimestamp)(),
            updatedAt: (0, firestore_1.serverTimestamp)(),
        };
        if (spot.placeId)
            payload.placeId = spot.placeId.slice(0, 128);
        await (0, firestore_1.setDoc)((0, firestore_1.doc)(exports.db, 'dateSpots', docId), payload);
    }
    catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
    }
}
async function toggleDateSpotVisitedInFirestore(spotId, visited) {
    const docId = sanitizeDocId(spotId);
    const path = `dateSpots/${docId}`;
    try {
        await (0, firestore_1.updateDoc)((0, firestore_1.doc)(exports.db, 'dateSpots', docId), {
            visited: Boolean(visited),
            updatedAt: (0, firestore_1.serverTimestamp)(),
        });
    }
    catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
    }
}
async function deleteDateSpotInFirestore(spotId) {
    const docId = sanitizeDocId(spotId);
    const path = `dateSpots/${docId}`;
    try {
        await (0, firestore_1.deleteDoc)((0, firestore_1.doc)(exports.db, 'dateSpots', docId));
    }
    catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
    }
}
// ======================= GAME SCORES FIRESTORE SYNC =======================
async function saveGameScoreToFirestore(uid, entry) {
    const docId = sanitizeDocId(`score_${entry.gameId}_${Date.now()}`);
    const path = `gameScores/${docId}`;
    try {
        await (0, firestore_1.setDoc)((0, firestore_1.doc)(exports.db, 'gameScores', docId), {
            ownerUid: uid,
            gameId: entry.gameId,
            playerLabel: entry.playerLabel.slice(0, 60),
            score: Math.max(0, Math.min(1000000, Math.floor(entry.score))),
            maxCombo: Math.max(0, Math.min(10000, Math.floor(entry.maxCombo))),
            accuracy: Math.max(0, Math.min(100, Math.floor(entry.accuracy))),
            createdAt: (0, firestore_1.serverTimestamp)(),
        });
    }
    catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
    }
}
function subscribeGameScores(uid, onData) {
    const q = (0, firestore_1.query)((0, firestore_1.collection)(exports.db, 'gameScores'), (0, firestore_1.where)('ownerUid', '==', uid), (0, firestore_1.orderBy)('createdAt', 'desc'));
    return (0, firestore_1.onSnapshot)(q, (snapshot) => {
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
    }, (err) => {
        console.error('GameScores snapshot error:', err);
    });
}

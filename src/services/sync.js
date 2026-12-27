import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  doc,
  onSnapshot,
  setDoc,
  getDoc,
} from 'firebase/firestore';
import { createInitialRoomState, generateRoomCode } from '../data/masterData';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isCloudConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

let dbInstance = null;
function getDb() {
  if (!isCloudConfigured) return null;
  if (dbInstance) return dbInstance;
  try {
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    try {
      dbInstance = initializeFirestore(app, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      });
    } catch {
      dbInstance = getFirestore(app);
    }
    return dbInstance;
  } catch (err) {
    console.warn('PackNest: Firestore init failed, falling back to local mode.', err);
    return null;
  }
}

const LAST_ROOM_KEY = 'packnest_last_room';
const ACTIVE_MEMBER_KEY = 'packnest_active_member';
const roomStorageKey = (code) => `packnest_room_${code.toUpperCase()}`;

export function normalizeRoomCode(code) {
  return String(code || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 10);
}

export function getInitialRoomCode() {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = normalizeRoomCode(params.get('room'));
  if (fromUrl && fromUrl.length >= 4) {
    localStorage.setItem(LAST_ROOM_KEY, fromUrl);
    return fromUrl;
  }
  const saved = normalizeRoomCode(localStorage.getItem(LAST_ROOM_KEY));
  if (saved && saved.length >= 4) {
    return saved;
  }
  const fresh = generateRoomCode();
  localStorage.setItem(LAST_ROOM_KEY, fresh);
  return fresh;
}

export function rememberRoomCode(code) {
  const normalized = normalizeRoomCode(code);
  if (normalized) {
    localStorage.setItem(LAST_ROOM_KEY, normalized);
  }
  return normalized;
}

export function getActiveMemberId() {
  return localStorage.getItem(ACTIVE_MEMBER_KEY) || 'mom';
}

export function setActiveMemberId(id) {
  localStorage.setItem(ACTIVE_MEMBER_KEY, id);
}

export function getInviteUrl(roomCode) {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('room', normalizeRoomCode(roomCode));
  return url.toString();
}

export function readLocalRoom(roomCode) {
  try {
    const raw = localStorage.getItem(roomStorageKey(roomCode));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.masterItems) && Array.isArray(parsed.trips)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function writeLocalRoom(roomCode, data) {
  try {
    localStorage.setItem(roomStorageKey(roomCode), JSON.stringify(data));
  } catch (err) {
    console.warn('PackNest: Could not persist to localStorage', err);
  }
}

let channelInstance = null;
function getBroadcastChannel() {
  if (typeof BroadcastChannel === 'undefined') return null;
  if (!channelInstance) {
    channelInstance = new BroadcastChannel('packnest_room_sync');
  }
  return channelInstance;
}

export function subscribeToRoom(roomCode, onData, onStatus) {
  const code = normalizeRoomCode(roomCode);
  const db = getDb();
  let unsubFirestore = null;
  let active = true;

  // Immediately hydrate from local cache for instant offline load
  const localData = readLocalRoom(code);
  if (localData) {
    onData(localData);
  } else if (!db) {
    const seeded = createInitialRoomState(code);
    writeLocalRoom(code, seeded);
    onData(seeded);
  }

  // Real-time same-browser multi-tab sync
  const channel = getBroadcastChannel();
  const handleChannelMessage = (event) => {
    if (!active) return;
    if (event?.data?.roomCode === code && event?.data?.payload) {
      onData(event.data.payload);
    }
  };
  if (channel) {
    channel.addEventListener('message', handleChannelMessage);
  }

  // LocalStorage cross-tab fallback listener
  const handleStorage = (event) => {
    if (!active) return;
    if (event.key === roomStorageKey(code) && event.newValue) {
      try {
        onData(JSON.parse(event.newValue));
      } catch {
        // ignore malformed external writes
      }
    }
  };
  window.addEventListener('storage', handleStorage);

  if (db) {
    onStatus({ mode: 'cloud', state: 'connecting', label: 'Connecting cloud…' });
    const roomRef = doc(db, 'rooms', code);

    // Ensure room doc exists on first join
    getDoc(roomRef)
      .then((snap) => {
        if (!active) return;
        if (!snap.exists()) {
          const initial = localData || createInitialRoomState(code);
          setDoc(roomRef, initial).catch((err) => {
            console.warn('PackNest: Failed to seed cloud room', err);
          });
        }
      })
      .catch(() => {
        // Offline — onSnapshot handles cached state
      });

    unsubFirestore = onSnapshot(
      roomRef,
      { includeMetadataChanges: true },
      (snap) => {
        if (!active) return;
        if (snap.exists()) {
          const data = snap.data();
          writeLocalRoom(code, data);
          onData(data);
        }
        const fromCache = snap.metadata.fromCache;
        const offline = !navigator.onLine;
        if (offline) {
          onStatus({ mode: 'cloud', state: 'offline', label: 'Offline · cached' });
        } else if (fromCache) {
          onStatus({ mode: 'cloud', state: 'syncing', label: 'Syncing…' });
        } else {
          onStatus({ mode: 'cloud', state: 'synced', label: 'Live cloud sync' });
        }
      },
      (err) => {
        console.warn('PackNest: Snapshot error', err);
        if (active) {
          onStatus({ mode: 'local', state: 'offline', label: 'Saved on device' });
        }
      }
    );
  } else {
    onStatus({
      mode: 'local',
      state: navigator.onLine ? 'local' : 'offline',
      label: navigator.onLine ? 'Local mode · offline-ready' : 'Offline · saved locally',
    });
  }

  return () => {
    active = false;
    if (unsubFirestore) unsubFirestore();
    if (channel) channel.removeEventListener('message', handleChannelMessage);
    window.removeEventListener('storage', handleStorage);
  };
}

export async function saveRoom(roomCode, roomData, onStatus) {
  const code = normalizeRoomCode(roomCode);
  const payload = { ...roomData, roomCode: code, updatedAt: Date.now() };
  writeLocalRoom(code, payload);

  const channel = getBroadcastChannel();
  if (channel) {
    channel.postMessage({ roomCode: code, payload });
  }

  const db = getDb();
  if (!db) return;

  try {
    if (onStatus) {
      onStatus({
        mode: 'cloud',
        state: navigator.onLine ? 'syncing' : 'offline',
        label: navigator.onLine ? 'Syncing…' : 'Offline · queued',
      });
    }
    await setDoc(doc(db, 'rooms', code), payload);
    if (onStatus && navigator.onLine) {
      onStatus({ mode: 'cloud', state: 'synced', label: 'Live cloud sync' });
    }
  } catch (err) {
    console.warn('PackNest: Cloud write queued/failed', err);
    if (onStatus) {
      onStatus({ mode: 'cloud', state: 'offline', label: 'Offline · queued' });
    }
  }
}

export function exportRoomJson(roomData) {
  const blob = new Blob([JSON.stringify(roomData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `packnest-${normalizeRoomCode(roomData.roomCode).toLowerCase()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

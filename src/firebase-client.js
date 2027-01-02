import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

export const FIELD_LIMITS = {
  settingsJson: 16000,
  stepsJson: 32000,
  routesJson: 32000,
  plansJson: 120000,
  recordsJson: 200000,
  logsJson: 200000,
  sessionJson: 32000,
  alarmJson: 4000,
};

export function handleFirestoreError(error, operationType, path) {
  const u = auth.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u ? u.uid : null,
      email: u ? u.email : null,
      emailVerified: u ? u.emailVerified : null,
      isAnonymous: u ? u.isAnonymous : null,
      tenantId: u ? u.tenantId : null,
      providerInfo: u
        ? u.providerData.map((p) => ({ providerId: p.providerId, email: p.email }))
        : [],
    },
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let unsubSnapshot = null;
let listeners = {
  onUserChange: null,
  onCloudSnapshot: null,
  onSyncStatus: null,
};

function notifyStatus(status, detail = '', openInBrowserUrl = '') {
  if (typeof listeners.onSyncStatus === 'function') {
    listeners.onSyncStatus({ status, detail, openInBrowserUrl });
  }
}

export function isEmbeddedWebview() {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function getStandaloneUrl() {
  const url = new URL(window.location.href);
  if (url.hostname === '127.0.0.1') url.hostname = 'localhost';
  return url.toString();
}

export function init(callbacks = {}) {
  listeners = {
    onUserChange: callbacks.onUserChange || null,
    onCloudSnapshot: callbacks.onCloudSnapshot || null,
    onSyncStatus: callbacks.onSyncStatus || null,
  };

  onAuthStateChanged(auth, async (user) => {
    if (unsubSnapshot) {
      unsubSnapshot();
      unsubSnapshot = null;
    }

    if (typeof listeners.onUserChange === 'function') {
      listeners.onUserChange(
        user
          ? {
              uid: user.uid,
              displayName: user.displayName || '',
              email: user.email || '',
              photoURL: user.photoURL || '',
            }
          : null
      );
    }

    if (!user) {
      notifyStatus('signed_out', '');
      return;
    }

    const docPath = `userStates/${user.uid}`;
    const ref = doc(db, 'userStates', user.uid);
    notifyStatus('syncing', '正在同步雲端紀錄…');

    try {
      const initialSnap = await getDoc(ref);
      if (typeof listeners.onCloudSnapshot === 'function') {
        listeners.onCloudSnapshot(initialSnap.exists() ? initialSnap.data() : null, true);
      }
      notifyStatus('synced', '雲端已同步');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('the client is offline')) {
        notifyStatus('offline', '目前離線，已儲存在本機，上網後自動同步');
      } else {
        notifyStatus('error', '雲端讀取失敗：' + msg);
        try {
          handleFirestoreError(err, OperationType.GET, docPath);
        } catch {
          /* surfaced via status callback */
        }
      }
    }

    unsubSnapshot = onSnapshot(
      ref,
      (snap) => {
        if (snap.metadata.hasPendingWrites) return;
        if (snap.exists() && typeof listeners.onCloudSnapshot === 'function') {
          listeners.onCloudSnapshot(snap.data(), false);
          notifyStatus('synced', '雲端已同步');
        }
      },
      (err) => {
        const msg = err instanceof Error ? err.message : String(err);
        notifyStatus('error', '即時同步中斷：' + msg);
        try {
          handleFirestoreError(err, OperationType.GET, docPath);
        } catch {
          /* surfaced via status callback */
        }
      }
    );
  });
}

export async function signIn() {
  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
    window.location.replace(standaloneUrl.toString());
    return null;
  }

  if (isEmbeddedWebview()) {
    notifyStatus(
      'popup_fallback',
      '內嵌預覽視窗未能直接彈出 Google 登入，請改用瀏覽器開啟登入。',
      standaloneUrl.toString()
    );
    return null;
  }

  notifyStatus('signing_in', '正在開啟 Google 登入…');
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(auth, provider);
    return cred.user;
  } catch (err) {
    const code = err && err.code ? err.code : '';
    const fallbackCodes = new Set([
      'auth/popup-blocked',
      'auth/popup-closed-by-user',
      'auth/cancelled-popup-request',
      'auth/unauthorized-domain',
    ]);
    if (fallbackCodes.has(code)) {
      const reason =
        code === 'auth/unauthorized-domain'
          ? '網域授權同步中（約需 1 分鐘），請稍後重新整理再試，或於瀏覽器開啟登入。'
          : '登入彈窗被封鎖或關閉，請允許彈窗或於瀏覽器開啟登入。';
      notifyStatus('popup_fallback', reason, standaloneUrl.toString());
    } else {
      notifyStatus('error', '登入失敗：' + (err instanceof Error ? err.message : String(err)));
    }
    return null;
  }
}

export async function signOut() {
  if (unsubSnapshot) {
    unsubSnapshot();
    unsubSnapshot = null;
  }
  await firebaseSignOut(auth);
  notifyStatus('signed_out', '已登出（本機資料仍保留）');
}

function clampArrayJson(arr, maxBytes) {
  let list = Array.isArray(arr) ? arr.slice() : [];
  let str = JSON.stringify(list);
  while (str.length > maxBytes && list.length > 1) {
    list = list.slice(Math.ceil(list.length * 0.15));
    str = JSON.stringify(list);
  }
  return str.length <= maxBytes ? str : '[]';
}

export async function saveState(stateObj) {
  const user = auth.currentUser;
  if (!user) return false;

  const docPath = `userStates/${user.uid}`;
  const payload = {
    uid: user.uid,
    schemaVersion: Math.max(1, Math.min(100, Math.round(Number(stateObj.schemaVersion) || 1))),
    updatedAt: serverTimestamp(),
    clientUpdatedAt: Math.max(0, Number(stateObj.clientUpdatedAt) || Date.now()),
    settingsJson: JSON.stringify(stateObj.settings || {}),
    stepsJson: clampArrayJson(stateObj.steps, FIELD_LIMITS.stepsJson),
    routesJson: clampArrayJson(stateObj.routes, FIELD_LIMITS.routesJson),
    plansJson: clampArrayJson(stateObj.plans, FIELD_LIMITS.plansJson),
    recordsJson: clampArrayJson(stateObj.records, FIELD_LIMITS.recordsJson),
    logsJson: clampArrayJson(stateObj.logs, FIELD_LIMITS.logsJson),
    sessionJson: JSON.stringify(stateObj.session ?? null),
    alarmJson: JSON.stringify(stateObj.alarm || { on: false, fired: '', snoozeUntil: 0 }),
  };

  for (const [key, maxLen] of Object.entries(FIELD_LIMITS)) {
    if (typeof payload[key] !== 'string' || payload[key].length > maxLen) {
      if (key === 'sessionJson') payload[key] = 'null';
      else if (key === 'alarmJson') payload[key] = '{"on":false,"fired":"","snoozeUntil":0}';
      else if (key === 'settingsJson') payload[key] = payload[key].slice(0, maxLen);
    }
  }

  notifyStatus('syncing', '正在同步至雲端…');
  try {
    await setDoc(doc(db, 'userStates', user.uid), payload);
    notifyStatus('synced', '雲端已同步');
    return true;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    notifyStatus('error', '雲端儲存失敗：' + msg);
    handleFirestoreError(err, OperationType.WRITE, docPath);
  }
}

export function getCurrentUser() {
  const u = auth.currentUser;
  return u
    ? { uid: u.uid, displayName: u.displayName || '', email: u.email || '', photoURL: u.photoURL || '' }
    : null;
}

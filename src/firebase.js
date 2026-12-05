import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  serverTimestamp,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDZhDT6qNTAyzfxX_75ZN6itcckK7Doq0U",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "cypherlog-11ea3.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "cypherlog-11ea3",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "cypherlog-11ea3.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "277695094942",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:277695094942:web:cdc9977a3015115e381b8f",
  measurementId: "G-9RFLEMDCPJ",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const LOCAL_STATE_KEY = "cypherlog_workspace_state_v1";
const JUDGE_BYPASS_KEY = "cypherlog_judge_bypass_v1";
const WORKSPACE_DOC_PATH = ["cypherlog_workspaces", "default_office"];

export function loadLocalWorkspaceState() {
  try {
    const raw = localStorage.getItem(LOCAL_STATE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLocalWorkspaceState(patch) {
  try {
    const existing = loadLocalWorkspaceState() || {};
    const merged = { ...existing, ...patch, updatedAt: Date.now() };
    localStorage.setItem(LOCAL_STATE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota errors
  }
}

function formatAuthError(err) {
  const code = err?.code || "";
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "Invalid email or password. Please try again or create a new account.";
  }
  if (code === "auth/email-already-in-use") {
    return "An account with this email already exists. Try signing in instead.";
  }
  if (code === "auth/weak-password") {
    return "Password must be at least 6 characters long.";
  }
  if (code === "auth/invalid-email") {
    return "Please enter a valid email address.";
  }
  if (code === "auth/operation-not-allowed") {
    return "Email/Password sign-in is not enabled in Firebase Console yet. Use Bypass Authentication for instant access.";
  }
  return err?.message || "Authentication failed. Please try again.";
}

export function getSavedJudgeSession() {
  try {
    const raw = sessionStorage.getItem(JUDGE_BYPASS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Listen to Firebase Auth state (or an active judge bypass session).
 */
export function subscribeAuthState(onUserChange) {
  return onAuthStateChanged(auth, (user) => {
    if (user) {
      sessionStorage.removeItem(JUDGE_BYPASS_KEY);
      onUserChange(user);
    } else {
      const judge = getSavedJudgeSession();
      onUserChange(judge || null);
    }
  });
}

export async function loginWithEmail(email, password) {
  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    sessionStorage.removeItem(JUDGE_BYPASS_KEY);
    return cred.user;
  } catch (err) {
    throw new Error(formatAuthError(err));
  }
}

export async function signupWithEmail(email, password, displayName) {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (displayName && displayName.trim()) {
      await updateProfile(cred.user, { displayName: displayName.trim() }).catch(() => {});
    }
    sessionStorage.removeItem(JUDGE_BYPASS_KEY);
    return cred.user;
  } catch (err) {
    throw new Error(formatAuthError(err));
  }
}

/**
 * One-click Judge Bypass: uses Firebase Anonymous Auth when enabled,
 * or creates a local verified Judge Demo session if Anonymous Auth is disabled in Console.
 */
export async function bypassAuthForJudges() {
  try {
    const cred = await signInAnonymously(auth);
    return cred.user;
  } catch {
    const judgeUser = {
      uid: "judge-demo-access",
      email: "judge-demo@cypherlog.app",
      displayName: "Judge Demo",
      isAnonymous: true,
      isJudgeBypass: true,
    };
    sessionStorage.setItem(JUDGE_BYPASS_KEY, JSON.stringify(judgeUser));
    return judgeUser;
  }
}

export async function logoutUser() {
  sessionStorage.removeItem(JUDGE_BYPASS_KEY);
  try {
    await signOut(auth);
  } catch {
    // Ignore if already signed out
  }
}

/**
 * Subscribe to shared workspace state in Firestore (`cypherlog_workspaces/default_office`).
 */
export function subscribeWorkspaceState(onData, onSyncStatus) {
  const ref = doc(db, WORKSPACE_DOC_PATH[0], WORKSPACE_DOC_PATH[1]);
  return onSnapshot(
    ref,
    (snap) => {
      if (onSyncStatus) onSyncStatus("connected");
      if (snap.exists()) {
        onData(snap.data());
      }
    },
    (err) => {
      console.info("Firestore sync unavailable, running with local persistence:", err?.code || err?.message);
      if (onSyncStatus) onSyncStatus("local");
    }
  );
}

export async function persistWorkspacePatch(patch) {
  saveLocalWorkspaceState(patch);
  try {
    const ref = doc(db, WORKSPACE_DOC_PATH[0], WORKSPACE_DOC_PATH[1]);
    await setDoc(
      ref,
      {
        ...patch,
        updatedAtServer: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (err) {
    console.info("Saved locally (Firestore write skipped):", err?.code || err?.message);
    return false;
  }
}

export async function recordAuditEntry(entry) {
  try {
    await addDoc(collection(db, "cypherlog_audit_trail"), {
      ...entry,
      createdAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

export {
  app,
  auth,
  db,
  signInAnonymously,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  serverTimestamp,
};

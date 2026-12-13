import { useEffect, useState } from 'react';
import {
  ConfirmationResult,
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  RecaptchaVerifier,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { doc, getDoc, getDocFromServer, onSnapshot } from 'firebase/firestore';
import { auth, db, facebookProvider, googleProvider } from '../firebase';
import { UserProfile, UserRole } from '../types';
import { clearContactCache } from './db';
import { ADMIN_EMAIL } from '../config';
import { currentLang } from '../i18n';
import { t } from '../i18n';

export interface AuthState {
  /** Firebase Auth user (null = signed out). */
  firebaseUser: User | null;
  /** Firestore profile (null = signed in but onboarding not finished). */
  profile: UserProfile | null;
  /** True if a document admins/{uid} exists. Create it manually in the Firebase console. */
  isAdmin: boolean;
  /** Role used by the UI. */
  role: UserRole;
  /** False until auth + profile + admin status are known. */
  ready: boolean;
  /** Signed in, the server CONFIRMED there is no profile, not an admin → onboarding must be completed. */
  needsOnboarding: boolean;
  /**
   * Signed in but the profile could not be loaded (bad connection, blocked by the network…). Not the same as
   * «no profile»: showing the onboarding then would try to overwrite an existing account (refused by the rules).
   */
  profileUnavailable: boolean;
}

/** Asks useAuthState to read the profile again from the server (e.g. onboarding found an existing account). */
export function refreshProfile() {
  window.dispatchEvent(new Event('aemmah-profile-refresh'));
}

/**
 * The admin mailbox (ADMIN_EMAIL) is an admin once its address is confirmed. The security rules read
 * «email_verified» from the ID token, so the token is refreshed after the confirmation link was used.
 */
async function isAdminMailbox(user: User): Promise<boolean> {
  if ((user.email || '').trim().toLowerCase() !== ADMIN_EMAIL) return false;
  if (!user.emailVerified) {
    await user.reload().catch(() => {});
    if (!(auth.currentUser?.emailVerified ?? user.emailVerified)) return false;
  }
  await user.getIdToken(true).catch(() => {});
  return true;
}

export function useAuthState(): AuthState {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  // Each state remembers which uid it belongs to, so a stale value from a previous
  // account (or from "signed out") is never mistaken for the current one.
  // confirmed: the server answered (a profile, or certainly none). A snapshot from the local cache while offline
  // says «no document» for an account that does exist, so it is not taken as «no profile».
  const [profileState, setProfileState] = useState<{ uid: string | null; profile: UserProfile | null; confirmed: boolean }>({
    uid: null,
    profile: null,
    confirmed: false,
  });
  const [adminState, setAdminState] = useState<{ uid: string | null; isAdmin: boolean }>({ uid: null, isAdmin: false });

  useEffect(
    () =>
      onAuthStateChanged(auth, (u) => {
        clearContactCache();
        setFirebaseUser(u);
        setAuthReady(true);
      }),
    []
  );

  const currentUid = firebaseUser?.uid ?? null;

  useEffect(() => {
    if (!currentUid) return;

    let cancelled = false;
    const ref = doc(db, 'users', currentUid);
    let retry: number | undefined;
    let tries = 0;
    // Reads the profile from the server; on failure tries again a few times (5 s, 10 s, 20 s…).
    const fromServer = () => {
      window.clearTimeout(retry);
      getDocFromServer(ref)
        .then((snap) => {
          if (!cancelled) setProfileState({ uid: currentUid, profile: snap.exists() ? (snap.data() as UserProfile) : null, confirmed: true });
        })
        .catch((err) => {
          console.error('[users] server read', err);
          if (!cancelled && tries < 6) retry = window.setTimeout(fromServer, 5000 * 2 ** tries++);
        });
    };
    const unsub = onSnapshot(
      ref,
      { includeMetadataChanges: true },
      (snap) => {
        if (snap.exists()) setProfileState({ uid: currentUid, profile: snap.data() as UserProfile, confirmed: true });
        else if (!snap.metadata.fromCache) setProfileState({ uid: currentUid, profile: null, confirmed: true });
        else {
          // Offline: unknown yet. Keep a profile already loaded, and ask the server directly.
          setProfileState((s) => (s.uid === currentUid && s.profile ? s : { uid: currentUid, profile: null, confirmed: false }));
          fromServer();
        }
      },
      (err) => {
        console.error('[users]', err);
        setProfileState((s) => (s.uid === currentUid && s.profile ? s : { uid: currentUid, profile: null, confirmed: false }));
        fromServer();
      }
    );
    const onRefresh = () => {
      tries = 0;
      fromServer();
    };
    window.addEventListener('aemmah-profile-refresh', onRefresh);

    const user = firebaseUser;
    (async () => {
      if (user && (await isAdminMailbox(user))) return true;
      const snap = await getDoc(doc(db, 'admins', currentUid));
      return snap.exists();
    })()
      .then((isAdmin) => !cancelled && setAdminState({ uid: currentUid, isAdmin }))
      .catch(() => !cancelled && setAdminState({ uid: currentUid, isAdmin: false }));

    return () => {
      cancelled = true;
      window.clearTimeout(retry);
      window.removeEventListener('aemmah-profile-refresh', onRefresh);
      unsub();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the user object only changes together with its uid
  }, [currentUid]);

  const profileReady = !currentUid || profileState.uid === currentUid;
  const adminReady = !currentUid || adminState.uid === currentUid;
  const profile = currentUid && profileState.uid === currentUid ? profileState.profile : null;
  const profileConfirmed = !!currentUid && profileState.uid === currentUid && profileState.confirmed;
  const isAdmin = !!currentUid && adminState.uid === currentUid && adminState.isAdmin;

  const ready = authReady && profileReady && adminReady;
  // Admin rights come ONLY from admins/{uid} (same check as firestore.rules). A legacy users/{uid}.role == 'admin'
  // from an older version is ignored, otherwise the admin panel would open without the data it needs.
  const profileRole = profile?.role === 'imam' || profile?.role === 'mosque' ? profile.role : 'visitor';
  const role: UserRole = !firebaseUser || !ready ? 'visitor' : isAdmin ? 'admin' : profileRole;

  return {
    firebaseUser,
    profile,
    isAdmin,
    role,
    ready,
    needsOnboarding: ready && !!firebaseUser && !isAdmin && !profile && profileConfirmed,
    profileUnavailable: ready && !!firebaseUser && !isAdmin && !profile && !profileConfirmed,
  };
}

export async function signInWith(provider: 'google' | 'facebook') {
  return signInWithPopup(auth, provider === 'google' ? googleProvider : facebookProvider);
}

export async function signOutUser() {
  clearContactCache();
  await signOut(auth);
}

// ---------------------------------------------------------------------------
// E-mail + password
// ---------------------------------------------------------------------------

export async function signInWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

/** Creates the account and sends a verification e-mail (the account works right away). */
export async function signUpWithEmail(email: string, password: string) {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  auth.languageCode = currentLang();
  await sendEmailVerification(cred.user).catch(() => {});
  return cred;
}

export async function resetPassword(email: string) {
  auth.languageCode = 'ar';
  await sendPasswordResetEmail(auth, email.trim());
}

// ---------------------------------------------------------------------------
// Phone (SMS code). Needs an invisible reCAPTCHA attached to an element on the page.
// ---------------------------------------------------------------------------

let recaptcha: RecaptchaVerifier | null = null;

export async function sendPhoneCode(phoneE164: string, recaptchaContainerId: string): Promise<ConfirmationResult> {
  recaptcha?.clear();
  recaptcha = new RecaptchaVerifier(auth, recaptchaContainerId, { size: 'invisible' });
  auth.languageCode = 'ar';
  try {
    return await signInWithPhoneNumber(auth, phoneE164, recaptcha);
  } catch (err) {
    recaptcha.clear();
    recaptcha = null;
    throw err;
  }
}

// ---------------------------------------------------------------------------
// Re-authentication before account deletion
// ---------------------------------------------------------------------------

const RECENT_LOGIN_MS = 5 * 60 * 1000;

/**
 * Confirms the user's identity again (Firebase requires a recent sign-in before deleting an account).
 * Throws BEFORE anything is deleted if it cannot be confirmed.
 */
export async function reauthenticate() {
  const user = auth.currentUser;
  if (!user) throw new Error('not signed in');
  const providers = user.providerData.map((p) => p.providerId);

  if (providers.includes('password') && user.email) {
    const password = window.prompt(t('لتأكيد حذف الحساب، أدخل كلمة المرور:'));
    if (!password) throw Object.assign(new Error('cancelled'), { code: 'auth/cancelled-popup-request' });
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
    return;
  }
  if (providers.includes('phone')) {
    // Re-sending an SMS here would need a second code form; ask for a fresh sign-in instead.
    const { authTime } = await user.getIdTokenResult();
    if (Date.now() - Date.parse(authTime) > RECENT_LOGIN_MS) {
      throw Object.assign(new Error('requires recent login'), { code: 'auth/requires-recent-login' });
    }
    return;
  }
  const isFacebook = providers.some((p) => p.includes('facebook'));
  await reauthenticateWithPopup(user, isFacebook ? facebookProvider : googleProvider);
}

/** Sends the confirmation e-mail again to the signed-in user. */
export async function resendVerificationEmail() {
  const u = auth.currentUser;
  if (!u) return;
  auth.languageCode = currentLang();
  await sendEmailVerification(u);
}

/** Reloads the signed-in user and tells whether the e-mail address is confirmed now. */
export async function isEmailConfirmedNow(): Promise<boolean> {
  const u = auth.currentUser;
  if (!u) return false;
  await u.reload();
  return !!auth.currentUser?.emailVerified;
}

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
import { auth, facebookProvider, googleProvider } from '../firebase';
import { supabase } from '../supabase';
import { UserProfile, UserRole } from '../types';
import { clearContactCache } from './db';
import { maybe } from './errors';
import { fromRow } from './rows';
import { subscribeLive } from './live';
import { ADMIN_EMAIL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '../config';
import { currentLang } from '../i18n';
import { t } from '../i18n';

export interface AuthState {
  /** Firebase Auth user (null = signed out). */
  firebaseUser: User | null;
  /** Profile in public.users (null = signed in but onboarding not finished). */
  profile: UserProfile | null;
  /** True for the verified admin mailbox, or if a row in public.admins has the uid (added in the SQL editor). */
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
 * Supabase accepts a Firebase ID token as a signed-in user only if it carries the custom claim
 * role = "authenticated". Existing accounts got it once (scripts/migration/backfill-role-claims.mjs); a new
 * account asks the function supabase/functions/firebase-role to add it (keeping any other claim), then takes a
 * fresh token. Resolves to false if the claim could not be obtained (the site then works as for a visitor and
 * tries again later).
 */
const rolePromises = new Map<string, Promise<boolean>>();
export function ensureSupabaseRole(user: User): Promise<boolean> {
  let p = rolePromises.get(user.uid);
  if (!p) {
    p = (async () => {
      const hasRole = async (force: boolean) => (await user.getIdTokenResult(force)).claims.role === 'authenticated';
      if (await hasRole(false)) return true;
      // A session opened before the claim was added: a fresh token has it.
      if (await hasRole(true)) return finish();
      const res = await fetch(`${SUPABASE_URL}/functions/v1/firebase-role`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${await user.getIdToken()}`, apikey: SUPABASE_PUBLISHABLE_KEY },
      });
      if (!res.ok) throw new Error(`firebase-role: HTTP ${res.status}`);
      if (await hasRole(true)) return finish();
      return false;
    })().catch((err) => {
      console.warn('[auth] role claim', err);
      rolePromises.delete(user.uid); // try again on the next load
      return false;
    });
    rolePromises.set(user.uid, p);
  }
  return p;
  async function finish() {
    // Realtime keeps the token it connected with until its next heartbeat: give it the new one now.
    await supabase.realtime.setAuth(await user.getIdToken()).catch(() => {});
    return true;
  }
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
        // Live lists listen with the token of whoever is signed in now (null: as a visitor).
        void (u ? u.getIdToken() : Promise.resolve(null)).then((token) => supabase.realtime.setAuth(token)).catch(() => {});
      }),
    []
  );

  const currentUid = firebaseUser?.uid ?? null;

  useEffect(() => {
    if (!currentUid || !firebaseUser) return;

    let cancelled = false;
    let retry: number | undefined;
    let tries = 0;
    const user = firebaseUser;
    // The profile, live. A load only counts as an answer once the token carries the role claim: without it the
    // database answers as to a visitor (no rows), which must not be taken for «no profile» (onboarding).
    const load = async () => {
      if (!(await ensureSupabaseRole(user))) throw Object.assign(new Error('role claim missing'), { code: 'unavailable' });
      const row = await maybe(supabase.from('users').select('*').eq('uid', currentUid).maybeSingle());
      return row ? fromRow<UserProfile>(row) : null;
    };
    let unsub = () => {};
    const start = () => {
      unsub();
      unsub = subscribeLive(
        [{ table: 'users', filter: `uid=eq.${currentUid}` }],
        load,
        (profile) => {
          tries = 0;
          if (!cancelled) setProfileState({ uid: currentUid, profile, confirmed: true });
        },
        (err) => {
          console.error('[users]', err);
          if (cancelled) return;
          // Keep a profile already loaded; otherwise «unknown» (not «none»), and try again (5 s, 10 s, 20 s…).
          setProfileState((s) => (s.uid === currentUid && s.profile ? s : { uid: currentUid, profile: null, confirmed: false }));
          window.clearTimeout(retry);
          if (tries < 6) retry = window.setTimeout(start, 5000 * 2 ** tries++);
        }
      );
    };
    start();
    const onRefresh = () => {
      tries = 0;
      start();
    };
    window.addEventListener('aemmah-profile-refresh', onRefresh);

    (async () => {
      if (!(await ensureSupabaseRole(user))) return false;
      if (await isAdminMailbox(user)) return true;
      return !!(await maybe(supabase.from('admins').select('uid').eq('uid', currentUid).maybeSingle()));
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

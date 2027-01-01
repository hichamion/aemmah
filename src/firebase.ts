import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, FacebookAuthProvider, connectAuthEmulator } from 'firebase/auth';
// Firebase web config is public by design (it identifies the project, it is not a secret).
// Firebase is used for sign-in only; the data and files are in Supabase (src/supabase.ts).
import firebaseConfig from './firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

// Local testing only: `VITE_FIREBASE_EMULATOR=1 npm run dev` signs in against the Firebase Auth emulator.
if (import.meta.env.DEV && import.meta.env.VITE_FIREBASE_EMULATOR === '1') {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
}

export const googleProvider = new GoogleAuthProvider();
// Always show Google's account chooser (otherwise phones sign in silently with the last used Gmail account).
googleProvider.setCustomParameters({ prompt: 'select_account' });
export const facebookProvider = new FacebookAuthProvider();

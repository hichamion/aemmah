// Site-wide settings you may need to change.

/** Public contact e-mail used across the site. */
export const CONTACT_EMAIL = 'admin@aemmah.com';

/** The statistics page and its links appear once there are at least this many approved imams + mosques. */
export const MIN_ITEMS_FOR_STATS = 5;

/**
 * Optional real photos for the two home-page cards. Put the image in public/ (e.g. public/hero-imams.jpg)
 * and write its file name here. Leave empty to use the drawn illustrations.
 * Use only photos you have the right to use (your own, or free licences such as Unsplash / Pexels).
 */
export const HERO_PHOTOS = {
  imams: 'hero-imams.jpg', // a worshipper raising hands in du'a
  mosques: 'hero-mosques.jpg', // a decorated mihrab
  khateeb: 'hero-khateeb.jpg', // a preacher on the minbar (Friday sermon)
  tarawih: 'hero-tarawih.jpg', // an imam leading the prayer
  community: 'hero-community.jpg', // imams studying together
  recitation: 'hero-recitation.jpg', // a microphone and a mushaf in a mosque
};

/**
 * Optional support (donations). Fill in what you want to show; the "ادعم المنصة" page and links
 * appear only when at least one method is set. Never put anything here you would not publish openly.
 */
export const SUPPORT = {
  /** e.g. 'https://paypal.me/yourname' */
  paypalUrl: '',
  bank: {
    holder: '', // account holder name
    iban: '',
    bic: '',
    bankName: '',
    /** Suggested transfer reference, e.g. 'Spende Aemmah' */
    reference: 'دعم منصة أئمة',
  },
};

export const SUPPORT_ENABLED = Boolean(SUPPORT.paypalUrl || SUPPORT.bank.iban);

/**
 * The site's admin mailbox: whoever signs in with it (after confirming the address) is an admin.
 * Keep in sync with isAdmin() in firestore.rules. More admins can still be added as admins/{uid} documents.
 */
export const ADMIN_EMAIL = 'admin@aemmah.com';

/**
 * Days between «delete my account» and the final deletion. Meanwhile the profile and ads are hidden and the
 * user can restore everything by signing in. Keep in sync with GRACE_DAYS in .github/workflows/purge-deleted-accounts.yml.
 */
export const ACCOUNT_DELETION_GRACE_DAYS = 7;

/**
 * Sign-in methods shown in the login window. Each one must ALSO be enabled in
 * Firebase Console → Authentication → Sign-in method, otherwise sign-in fails.
 * Phone (SMS) requires the Blaze (pay-as-you-go) plan and costs per SMS.
 */
export const AUTH_METHODS = {
  google: true,
  // Off until a Facebook app (App ID + secret) is configured in Firebase → Authentication → Sign-in method.
  facebook: false,
  email: true,
  phone: false,
};

/**
 * Supabase project holding the site's data (PostgreSQL + Storage). Both values are public by design, like the
 * Firebase web config: access is decided by the row level security policies in supabase/migrations.
 * Sign-in stays with Firebase Authentication; Supabase accepts its ID tokens (third-party auth).
 * VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY override them (e.g. a test project).
 */
export const SUPABASE_URL: string = import.meta.env.VITE_SUPABASE_URL || 'https://pzpluhzagtfzjeuxmcgl.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY: string =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_OGrFVgZAWgFQLpvl2VuhgQ__U4AvvsE';

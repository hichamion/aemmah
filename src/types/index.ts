/**
 * Data model for Aemmah (منصة أئمة).
 *
 * Public documents (imams, mosques) contain no phone numbers or e-mails.
 * Contact details live in separate collections (imamContacts, mosqueContacts)
 * that are protected by Firestore security rules.
 */

/** Role used by the UI. "visitor" = not signed in (or onboarding not finished). */
export type UserRole = 'visitor' | 'imam' | 'mosque' | 'admin';

/** Role stored on a user account. Admin rights come from the `admins` collection, never from here. */
export type AccountRole = 'imam' | 'mosque';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
/** paused = not published (hidden from mosques). ramadan_only = only for tarawih / the month of Ramadan. */
export type AvailabilityState = 'available_now' | 'ramadan_only' | 'busy_ramadan' | 'paused';

/** Firestore: users/{uid} */
export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  provider: 'google' | 'facebook' | 'password' | 'phone';
  role: AccountRole;
  /** Set to true by an admin when one of the user's mosques is approved. Only admins can change it. */
  verified?: boolean;
  createdAt: string;
  privacyAcceptedAt: string;
  /** Set when the user asked to delete the account: it is removed for good ACCOUNT_DELETION_GRACE_DAYS later. */
  deletionRequestedAt?: string;
  /** What was hidden when the deletion was requested, to put it back if the user restores the account. */
  deletionRestore?: { imamAvailability: AvailabilityState | null; activeMosqueIds: string[] };
  /** Imams: false = no e-mail when a new mosque joins (the inbox message still comes). Default: on. */
  mosqueAlertEmails?: boolean;
}

export interface ImamExperience {
  title: string;
  place: string;
  /** Years as text, e.g. '2015'. */
  from: string;
  to: string;
}
export interface ImamCertificate {
  name: string;
  issuer: string;
  year: string;
}
export interface PreferredLocation {
  country: string;
  /** City or region; empty = anywhere in the country. */
  area: string;
}
export type LanguageLevel = 'native' | 'excellent' | 'very_good' | 'good' | 'basic';
export interface ImamLanguage {
  name: string;
  level: LanguageLevel;
}
export type RecitationKind = 'fatiha' | 'short_surah' | 'passage';
/** Who may listen: everyone, signed-in members, or verified mosques only (owner and admins always can). */
export type RecitationVisibility = 'public' | 'members' | 'mosques';
export interface RecitationMeta {
  kind: RecitationKind;
  /** Surah name or passage, e.g. «سورة الفاتحة», «سورة الملك»… */
  title: string;
  durationSec: number;
  visibility: RecitationVisibility;
  createdAt: string;
}
/** Firestore: recitations/{imamId} — the audio sample (MP3 data URL, at most 60 s). */
export interface Recitation extends RecitationMeta {
  ownerUid: string;
  audio: string;
}

/** Friday preacher (خطيب جمعة) details. Only set for «خطيب فقط» living in Europe; null otherwise. */
export interface KhateebInfo {
  /** What kind of Friday-preacher post the imam accepts. */
  term: 'temporary' | 'permanent' | 'both';
  /** «regions» = named cities / areas; «radius» = anywhere within radiusKm of where they live. */
  mode: 'regions' | 'radius';
  /** Cities or areas where the imam can preach (mode «regions»). */
  regions: string;
  /** Distance from the place of residence in km (mode «radius»). */
  radiusKm: number;
  hasCar: boolean;
}

export type MaritalStatus = '' | 'single' | 'married' | 'married_children';

/** Firestore: imams/{id}. For self-registered imams the id equals the owner's uid (one profile per account). */
export interface ImamProfile {
  id: string;
  ownerUid: string;
  name: string;
  age: number;
  /** Current place of residence (city and country). */
  country: string;
  /** Nationality, e.g. «مغربي». Optional for profiles created before it existed. */
  nationality?: string;
  /** What the imam does: «إمام وخطيب», «خطيب فقط», «محفظ» (older profiles: «إمام», «خطيب») and/or titles they typed. */
  titles?: string[];
  /** Current job or occupation (free text). */
  currentJob?: string;
  /** Past and present positions, as many as the imam wants. `to` empty = still in this position. */
  experiences?: ImamExperience[];
  /** Certificates, ijazas and diplomas, as many as the imam wants. */
  certificates?: ImamCertificate[];
  /** European countries (optionally a city / region in each) where the imam would like to serve. */
  preferredLocations?: PreferredLocation[];
  /** Languages with a level. The older free-text `languages` field is kept in sync for search. */
  languageList?: ImamLanguage[];
  maritalStatus?: MaritalStatus;
  /** Friday-preacher details, present only for «خطيب فقط» living in Europe. */
  khateeb?: KhateebInfo | null;
  /** Already lives in a European country (so no immigration procedure is needed). */
  livesInEurope?: boolean;
  /** Public summary of the recitation sample; the audio itself is in recitations/{imamId}. */
  recitationMeta?: RecitationMeta | null;
  hasVisa: 'yes' | 'no';
  visaDetails: string;
  hasCerts: 'yes' | 'no';
  degree: string;
  riwaya: string;
  languages: string;
  germanLevel: string;
  youtubeUrl: string;
  cvText: string;
  availabilityState: AvailabilityState;
  ramadanNote: string;
  availableAfterDate: string;
  /** Small compressed JPEG as a data URL, or '' for the default avatar. */
  photo: string;
  /** Storage paths of uploaded private documents (visible to the owner only). */
  visaFilePath?: string;
  visaFileName?: string;
  certsFilePath?: string;
  certsFileName?: string;
  approvalStatus: ApprovalStatus;
  isVerified: boolean;
  createdAt: string;
  updatedAt?: string;
}

/** Firestore: imamContacts/{imamId} — readable by the owner, admins and verified mosques only. */
export interface ImamContact {
  ownerUid: string;
  phone: string;
  whatsapp: string;
  email: string;
}

/** Firestore: mosques/{id} */
export interface MosqueJob {
  id: string;
  ownerUid: string;
  mosqueName: string;
  legalName: string;
  country: string;
  city: string;
  fullAddress: string;
  lookingType: string;
  riwayaRequired: string;
  activeState: 'active' | 'closed';
  requirements: string[];
  details: string;
  salaryAndBenefits: string;
  housingProvided: boolean;
  /** Small compressed JPEG as a data URL (profile picture of the mosque), or '' for the default image. */
  photo?: string;
  approvalStatus: ApprovalStatus;
  /** When an admin first approved it (missing on mosques approved before this field existed). */
  approvedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

/** Firestore: mosqueContacts/{mosqueId} — readable by the owner, admins and imams with an approved profile. */
export interface MosqueContact {
  ownerUid: string;
  contactPerson: string;
  phone: string;
  whatsapp: string;
  email: string;
}

export type ApplicationStatus = 'pending' | 'accepted' | 'interview_scheduled' | 'declined';

/** Firestore: applications/{mosqueId}_{imamUid} (the id prevents duplicate applications). */
export interface Application {
  id: string;
  mosqueId: string;
  mosqueOwnerUid: string;
  mosqueName: string;
  imamId: string;
  imamUid: string;
  imamName: string;
  imamCountry: string;
  imamRiwaya: string;
  appliedAt: string;
  status: ApplicationStatus;
  note: string;
}

/** Special receiver id for messages addressed to the platform administration. */
export const ADMIN_INBOX = 'admin';

/** Firestore: messages/{id} */
export interface PlatformMessage {
  id: string;
  /** [senderUid, receiverUid] — used for querying and for security rules. */
  participants: string[];
  senderUid: string;
  senderType: 'imam' | 'mosque' | 'admin';
  senderName: string;
  receiverUid: string;
  receiverType: 'imam' | 'mosque' | 'admin';
  receiverName: string;
  subject: string;
  content: string;
  sentAt: string;
  isRead: boolean;
  /** When the receiver opened it (shown to the sender as «قُرئت»). Missing on older messages. */
  readAt?: string;
  category: 'interview' | 'application' | 'admin_alert' | 'direct_inquiry';
  relatedMosqueId?: string;
  relatedImamId?: string;
}

/** Firestore: reports/{id} — only admins can read them. */
export interface ReportItem {
  id: string;
  /** For a comment, targetId is "{postId}/{commentId}". */
  targetType: 'imam' | 'mosque' | 'post' | 'comment';
  targetId: string;
  targetName: string;
  reason: string;
  details: string;
  reporterUid: string;
  reporterRole: 'imam' | 'mosque' | 'admin';
  reportedAt: string;
  status: 'pending' | 'reviewed';
}

/** Firestore: feedback/{id} — "contact the admin / suggestion" form, open to everyone, readable by admins only. */
export type FeedbackKind = 'message' | 'suggestion' | 'problem';
export interface FeedbackItem {
  id: string;
  kind: FeedbackKind;
  name: string;
  /** Optional, so the admin can reply. */
  email: string;
  message: string;
  /** Set when the sender was signed in. */
  senderUid?: string;
  createdAt: string;
  status: 'new' | 'handled';
}

/** Files picked in the imam form, uploaded on save. */
export interface ImamFormFiles {
  /** A compressed data URL, '' to reset to the default avatar, or undefined to keep the current photo. */
  photo?: string;
  visaFile?: File | null;
  certsFile?: File | null;
}

/** One change an imam or a mosque made to its own profile (kept for the admin to review or undo). */
export interface ProfileEdit {
  id: string;
  targetType: 'imam' | 'mosque';
  targetId: string;
  targetName: string;
  ownerUid: string;
  editorUid: string;
  at: string;
  /** Field name → the value before and after the change. `had` is false when the field did not exist before. */
  changes: Record<string, { before: unknown; after: unknown; had: boolean }>;
  /** The photo is not stored in the log (too large); only the fact that it changed. */
  photoChanged?: boolean;
  reviewedAt?: string | null;
  reviewedBy?: string | null;
  revertedAt?: string | null;
}

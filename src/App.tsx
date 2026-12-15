import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Loader2, X } from 'lucide-react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';
import {
  Application,
  AvailabilityState,
  ImamProfile,
  ImamFormFiles,
  MosqueJob,
  ImamContact,
  MosqueContact,
} from './types';
import { useAuthState, signOutUser, reauthenticate } from './lib/auth';
import { DeletionPendingModal, formatDeletionDate } from './components/DeletionPendingModal';
import {
  applyToMosque,
  createReport,
  deleteImam,
  deleteMessage,
  deleteFeedback,
  deleteMosque,
  deleteMyData,
  requestAccountDeletion,
  cancelAccountDeletion,
  accountDeletionDate,
  describeError,
  ImamEditableFields,
  markMessageRead,
  MosqueEditableFields,
  NewMessage,
  resolveReport,
  saveImam,
  saveMosque,
  sendMessage,
  sendFeedback,
  setFeedbackHandled,
  setApplicationStatus,
  setImamApproval,
  setMosqueActive,
  setMosqueAlertEmails,
  setMosqueApproval,
  updateImamAvailability,
  updateImamRamadan,
  usePlatformData,
  usePublicCatalogCounts,
} from './lib/db';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ImamPortal } from './components/ImamPortal';
import { MosquePortal } from './components/MosquePortal';
import { AuthOnboardingModal } from './components/AuthOnboardingModal';
import { ImamModalForm } from './components/ImamModalForm';
import { StatsConsent } from './components/StatsConsent';
import { SettingsPanel } from './components/SettingsPanel';
import { SiteBackdrop } from './components/SiteBackdrop';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { InstallGuide, isInstalled } from './components/InstallGuide';
import { trackVisit } from './lib/visits';
import { useNotifications } from './lib/community';
import { scrollToTop } from './lib/scroll';
import { MosqueModalForm } from './components/MosqueModalForm';
import { ImamFullModal } from './components/ImamFullModal';
import { MosqueFullModal } from './components/MosqueFullModal';
import { ApplyModal } from './components/ApplyModal';
import { InterviewModal, InterviewDetails } from './components/InterviewModal';
import { ReportModal } from './components/ReportModal';
import { PrivacyPage } from './components/PrivacyPage';
import { TermsPage } from './components/TermsPage';
import { Footer } from './components/Footer';
import { MobileNav } from './components/MobileNav';
import { Intro, shouldShowIntro } from './components/Intro';
import { ACCOUNT_DELETION_GRACE_DAYS, MIN_ITEMS_FOR_STATS, SUPPORT_ENABLED } from './config';
import { ContactPage } from './components/ContactPage';
import { AboutPage } from './components/AboutPage';
import { TestimonialsHome, TestimonialsPage } from './components/Testimonials';
import { SupportPage } from './components/SupportPage';
import { NewsPage } from './components/NewsPage';
import { newsById } from './data/news';
import { WelcomeTour, shouldShowTour } from './components/WelcomeTour';
import type { GuideTab } from './components/GuidePage';
import { t } from './i18n';
import { publicSnapshotEnabled, usePublicSnapshot } from './lib/publicSnapshot';

// Loaded on demand: the statistics page pulls in the charts library, and the admin panel is for admins only.
const Dashboard = lazy(() => import('./components/Dashboard').then((m) => ({ default: m.Dashboard })));
const GuidePage = lazy(() => import('./components/GuidePage').then((m) => ({ default: m.GuidePage })));
const AdminPanel = lazy(() => import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel })));
const CommunityPage = lazy(() => import('./components/community/CommunityPage').then((m) => ({ default: m.CommunityPage })));

export type View = 'home' | 'dashboard' | 'imam' | 'mosque' | 'admin' | 'privacy' | 'terms' | 'contact' | 'support' | 'community' | 'about' | 'testimonials' | 'news' | 'guide';
type ImamTab = 'manage' | 'mosque_ads' | 'applications' | 'inbox';
type MosqueTab = 'browse' | 'manage_mosques' | 'applications' | 'inbox';

// Simple hash routing so the browser back button and shared links work.
// Note: "imam" view = list of mosques (for imams), "mosque" view = list of imams (for mosques).
const VIEW_TO_HASH: Record<View, string> = {
  home: '#/',
  dashboard: '#/stats',
  imam: '#/mosques',
  mosque: '#/imams',
  admin: '#/admin',
  privacy: '#/privacy',
  terms: '#/terms',
  contact: '#/contact',
  support: '#/support',
  community: '#/community',
  about: '#/about',
  testimonials: '#/testimonials',
  news: '#/news',
  guide: '#/guide',
};

const VIEW_TITLES: Record<View, string> = {
  home: 'منصة أئمة | جسر تواصل بين الأئمة والمساجد',
  dashboard: 'إحصائيات المنصة | منصة أئمة',
  imam: 'إعلانات المساجد | منصة أئمة',
  mosque: 'الأئمة المتاحون | منصة أئمة',
  admin: 'لوحة الإدارة | منصة أئمة',
  privacy: 'سياسة الخصوصية | منصة أئمة',
  terms: 'شروط الاستخدام | منصة أئمة',
  contact: 'راسل الإدارة | منصة أئمة',
  support: 'ادعم المنصة | منصة أئمة',
  community: 'ملتقى الأئمة | منصة أئمة',
  about: 'من نحن | منصة أئمة',
  testimonials: 'ماذا قالوا عن منصة أئمة | منصة أئمة',
  news: 'أخبار الأئمة | منصة أئمة',
  guide: 'دليل الاستعمال | منصة أئمة',
};

function parseHash(hash: string): { view: View; imamId?: string; mosqueId?: string; newsId?: string; guideTab?: GuideTab } {
  const h = hash || '#/';
  const guideMatch = h.match(/^#\/guide(?:\/(imam|mosque|faq))?$/);
  if (guideMatch) return { view: 'guide', guideTab: guideMatch[1] as GuideTab | undefined };
  const newsMatch = h.match(/^#\/news(?:\/([\w-]+))?$/);
  if (newsMatch) return { view: 'news', newsId: newsMatch[1] };
  const imamMatch = h.match(/^#\/imams\/([\w-]+)$/);
  if (imamMatch) return { view: 'mosque', imamId: imamMatch[1] };
  // The community page handles its own sub-pages (#/community/post/<id>, /library…).
  if (h.startsWith('#/community')) return { view: 'community' };
  const mosqueMatch = h.match(/^#\/mosques\/([\w-]+)$/);
  if (mosqueMatch) return { view: 'imam', mosqueId: mosqueMatch[1] };
  const entry = (Object.entries(VIEW_TO_HASH) as [View, string][]).find(([, v]) => v === h);
  return { view: entry ? entry[0] : 'home' };
}

type Toast = { msg: string; kind: 'success' | 'error' } | null;

export default function App() {
  const authState = useAuthState();
  const { firebaseUser, profile, role, ready } = authState;
  const uid = firebaseUser?.uid ?? null;

  // ------------------------------------------------------------------
  // Navigation
  // ------------------------------------------------------------------
  const initial = parseHash(window.location.hash);
  const [currentView, setCurrentViewState] = useState<View>(initial.view);
  const [pendingImamLink, setPendingImamLink] = useState<string | undefined>(initial.imamId);
  const [pendingMosqueLink, setPendingMosqueLink] = useState<string | undefined>(initial.mosqueId);
  const [sharedImamId, setSharedImamId] = useState<string | undefined>(initial.imamId);
  const [sharedMosqueId, setSharedMosqueId] = useState<string | undefined>(initial.mosqueId);
  const [viewingImamFull, setViewingImamFull] = useState<ImamProfile | null>(null);
  const [viewingMosque, setViewingMosque] = useState<MosqueJob | null>(null);
  const [newsId, setNewsId] = useState<string | undefined>(initial.newsId);
  const [guideTab, setGuideTab] = useState<GuideTab | undefined>(initial.guideTab);
  const [requestedImams, setRequestedImams] = useState(false);
  const [requestedMosques, setRequestedMosques] = useState(false);
  const [imamTabOpen, setImamTabOpen] = useState<ImamTab>('mosque_ads');
  const [mosqueTabOpen, setMosqueTabOpen] = useState<MosqueTab>('browse');
  const directImam = !publicSnapshotEnabled && !uid && !!sharedImamId && !requestedImams;
  const directMosque = !publicSnapshotEnabled && !uid && !!sharedMosqueId && !requestedMosques;
  const needsImams = (currentView === 'mosque' && !directImam) || currentView === 'dashboard'
    || currentView === 'community' || (currentView === 'imam' && imamTabOpen === 'inbox');
  const needsMosques = (currentView === 'imam' && !directMosque) || currentView === 'dashboard'
    || (currentView === 'mosque' && mosqueTabOpen === 'inbox');
  const loadImams = ready && (role === 'admin' || (!uid && requestedImams) || needsImams);
  const loadMosques = ready && (role === 'admin' || (!uid && requestedMosques) || needsMosques);
  const loadPrivatePages = currentView === 'imam' || currentView === 'mosque' || currentView === 'admin';
  const data = usePlatformData(uid, role, loadImams, loadMosques, loadPrivatePages, currentView === 'admin');
  const { imams, mosques, applications, messages, reports, feedback } = data;
  const publicCounts = usePublicCatalogCounts(ready && (!uid || (role !== 'admin' && publicSnapshotEnabled)));
  const publicHome = usePublicSnapshot('home', ready && (currentView === 'home' || currentView === 'testimonials'));

  useEffect(() => {
    if (!ready || uid) return;
    if (needsImams) setRequestedImams(true);
    if (needsMosques) setRequestedMosques(true);
  }, [ready, uid, needsImams, needsMosques]);

  // `seq` changes on every request, so asking again for the same tab (e.g. the inbox button)
  // still switches the portal back to it after the user moved to another tab.
  const [imamPortalTab, setImamPortalTabState] = useState<{ tab: ImamTab; seq: number }>({ tab: 'mosque_ads', seq: 0 });
  const [mosquePortalTab, setMosquePortalTabState] = useState<{ tab: MosqueTab; seq: number }>({ tab: 'browse', seq: 0 });
  const setImamPortalTab = useCallback((tab: ImamTab) => setImamPortalTabState((p) => ({ tab, seq: p.seq + 1 })), []);
  const setMosquePortalTab = useCallback((tab: MosqueTab) => setMosquePortalTabState((p) => ({ tab, seq: p.seq + 1 })), []);
  // Tab really open in each portal (the user can switch tabs inside the portal).

  const setCurrentView = useCallback((view: View) => {
    setCurrentViewState(view);
    if (window.location.hash !== VIEW_TO_HASH[view]) window.location.hash = VIEW_TO_HASH[view];
  }, []);

  // Back to the top AFTER the new page is drawn (scrolling before it, the browser kept the old
  // position and showed the bottom of the shorter page).
  useEffect(() => {
    requestAnimationFrame(() => scrollToTop(false));
  }, [currentView]);

  useEffect(() => {
    const onHash = () => {
      const parsed = parseHash(window.location.hash);
      setCurrentViewState(parsed.view);
      setNewsId(parsed.newsId);
      setGuideTab(parsed.guideTab);
      setSharedImamId(parsed.imamId);
      setSharedMosqueId(parsed.mosqueId);
      setPendingImamLink(parsed.imamId);
      setPendingMosqueLink(parsed.mosqueId);
      if (parsed.view === 'news') requestAnimationFrame(() => scrollToTop(false));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const article = currentView === 'news' && newsId ? newsById(newsId) : undefined;
    document.title = article ? `${article.title} | ${t('منصة أئمة')}` : t(VIEW_TITLES[currentView]);
  }, [currentView, newsId]);

  // Anonymous visit counter (see src/lib/visits.ts) — once per opening of the site.
  useEffect(() => {
    void trackVisit();
  }, []);

  // The support page exists only once a payment method is configured (src/config.ts).
  useEffect(() => {
    if (currentView === 'support' && !SUPPORT_ENABLED) setCurrentView('home');
  }, [currentView, setCurrentView]);

  // The admin view is only for admins.
  useEffect(() => {
    if (ready && currentView === 'admin' && role !== 'admin') setCurrentView('home');
  }, [ready, currentView, role, setCurrentView]);

  // ------------------------------------------------------------------
  // Toasts
  // ------------------------------------------------------------------
  // Opening screen, once per session, when landing on the home page.
  const [showIntro, setShowIntro] = useState(shouldShowIntro);
  // Welcome tour: once per account and browser, after signing in as an imam or a mosque.
  const [tourFor, setTourFor] = useState<'imam' | 'mosque' | null>(null);
  useEffect(() => {
    if (!ready || (role !== 'imam' && role !== 'mosque') || !shouldShowTour(uid)) return;
    const timer = window.setTimeout(() => setTourFor(role), 1200);
    return () => window.clearTimeout(timer);
  }, [ready, role, uid]);
  const openGuide = useCallback((tab?: GuideTab) => {
    const h = tab ? `#/guide/${tab}` : '#/guide';
    setGuideTab(tab);
    setCurrentViewState('guide');
    if (window.location.hash !== h) window.location.hash = h;
  }, []);

  const [toast, setToast] = useState<Toast>(null);
  const showToast = useCallback((msg: string, kind: 'success' | 'error' = 'success') => {
    setToast({ msg, kind });
    window.setTimeout(() => setToast((t) => (t?.msg === msg ? null : t)), kind === 'error' ? 7000 : 4500);
  }, []);
  const showError = useCallback((err: unknown) => {
    console.error(err);
    showToast(describeError(err), 'error');
  }, [showToast]);

  // Signed in but the account could not be loaded for a while (bad connection): say so, instead of a silent
  // «visitor» page. Not the onboarding: that would try to overwrite the existing account.
  const profileUnavailable = authState.profileUnavailable;
  useEffect(() => {
    if (!profileUnavailable) return;
    const timer = window.setTimeout(
      () => showToast(t('تعذّر تحميل حسابك بسبب ضعف الاتصال بالإنترنت. تحقّق من الاتصال ثم أعد تحميل الصفحة.'), 'error'),
      8000
    );
    return () => window.clearTimeout(timer);
  }, [profileUnavailable, showToast]);

  useEffect(() => {
    if (!data.error) return;
    // Admins get the exact source and Firestore error code to make problems diagnosable.
    // resource-exhausted: the database's daily free quota is used up (Spark plan); it renews at midnight Pacific time.
    const quota = data.error.code.includes('resource-exhausted');
    showToast(
      role === 'admin'
        ? quota
          ? 'انتهت حصة القراءة اليومية المجانية لقاعدة البيانات (خطة Spark). تتجدد تلقائياً عند منتصف الليل بتوقيت كاليفورنيا (التاسعة صباحاً بتوقيت ألمانيا)، أو فعّل خطة Blaze في Firebase لتفادي ذلك.'
          : `تعذر تحميل «${data.error.source}» (${data.error.code}).`
        : quota
          ? t('المنصة تشهد إقبالاً كبيراً الآن، فتعذّر تحميل بعض البيانات. حاول مرة أخرى بعد قليل.')
          : t('تعذر تحميل بعض البيانات. حدّث الصفحة أو تحقق من الاتصال.'),
      'error'
    );
  }, [data.error, role, showToast]);

  useEffect(() => {
    if (publicCounts.error) showToast(t('تعذر تحميل بعض البيانات. حدّث الصفحة أو تحقق من الاتصال.'), 'error');
  }, [publicCounts.error, showToast]);

  useEffect(() => {
    if (!ready || !directImam || !sharedImamId) return;
    return onSnapshot(doc(db, 'imams', sharedImamId), (snap) => {
      if (snap.exists() && snap.data().approvalStatus === 'approved' && snap.data().availabilityState !== 'paused') {
        setViewingImamFull({ ...snap.data(), id: snap.id } as ImamProfile);
      } else {
        setViewingImamFull(null);
        showToast(t('تعذر تحميل بعض البيانات. حدّث الصفحة أو تحقق من الاتصال.'), 'error');
      }
      setPendingImamLink(undefined);
    }, (err) => {
      console.error('[Firestore] shared imam:', err);
      setViewingImamFull(null);
      setPendingImamLink(undefined);
      showToast(t('تعذر تحميل بعض البيانات. حدّث الصفحة أو تحقق من الاتصال.'), 'error');
    });
  }, [ready, directImam, sharedImamId, showToast]);

  useEffect(() => {
    if (!ready || !directMosque || !sharedMosqueId) return;
    return onSnapshot(doc(db, 'mosques', sharedMosqueId), (snap) => {
      if (snap.exists() && snap.data().approvalStatus === 'approved' && snap.data().activeState !== 'closed') {
        setViewingMosque({ ...snap.data(), id: snap.id } as MosqueJob);
      } else {
        setViewingMosque(null);
        showToast(t('تعذر تحميل بعض البيانات. حدّث الصفحة أو تحقق من الاتصال.'), 'error');
      }
      setPendingMosqueLink(undefined);
    }, (err) => {
      console.error('[Firestore] shared mosque:', err);
      setViewingMosque(null);
      setPendingMosqueLink(undefined);
      showToast(t('تعذر تحميل بعض البيانات. حدّث الصفحة أو تحقق من الاتصال.'), 'error');
    });
  }, [ready, directMosque, sharedMosqueId, showToast]);

  // ------------------------------------------------------------------
  // Derived data
  // ------------------------------------------------------------------
  const approvedImams = useMemo(() => imams.filter((i) => i.approvalStatus === 'approved'), [imams]);
  const approvedMosques = useMemo(() => mosques.filter((m) => m.approvalStatus === 'approved'), [mosques]);
  const myImam = useMemo(
    () => (uid && role === 'imam' ? imams.find((i) => i.id === uid) ?? null : null),
    [imams, uid, role]
  );
  const myMosques = useMemo(
    () => (uid && role === 'mosque' ? mosques.filter((m) => m.ownerUid === uid) : []),
    [mosques, uid, role]
  );

  const useCachedCounts = publicSnapshotEnabled && role !== 'admin' && !!publicCounts.counts;
  const activeMosquesCount = loadMosques && !useCachedCounts
    ? approvedMosques.filter((m) => m.activeState !== 'closed').length
    : publicCounts.counts?.mosques ?? 0;
  const activeImamsCount = loadImams && !useCachedCounts
    ? approvedImams.filter((i) => i.availabilityState !== 'paused').length
    : publicCounts.counts?.imams ?? 0;
  const pendingApprovalsCount =
    role === 'admin'
      ? imams.filter((i) => i.approvalStatus === 'pending').length +
        mosques.filter((m) => m.approvalStatus === 'pending').length
      : 0;
  const isIncoming = (m: { receiverUid: string }) => m.receiverUid === uid || (role === 'admin' && m.receiverUid === 'admin');
  const approvedImamCount = loadImams && !useCachedCounts ? approvedImams.length : publicCounts.counts?.approvedImams ?? 0;
  const approvedMosqueCount = loadMosques && !useCachedCounts ? approvedMosques.length : publicCounts.counts?.approvedMosques ?? 0;
  const showStats = role === 'admin' || approvedImamCount + approvedMosqueCount >= MIN_ITEMS_FOR_STATS;
  const totalUnreadMessages = messages.filter((m) => !m.isRead && isIncoming(m)).length;

  const displayName =
    role === 'imam' && myImam ? myImam.name : profile?.displayName || firebaseUser?.displayName || 'مستخدم منصة أئمة';
  // Community notifications everywhere in the site: a red count on «المجتمع / الملتقى»
  // and a message when a new comment or reply arrives (not for the ones already there when the page opened).
  const communityNotifications = useNotifications(uid, !!uid && (role === 'imam' || role === 'admin'), 'unread');
  const communityUnread = communityNotifications.filter((n) => !n.read).length;
  // 0 = initial empty list, 1 = first answer from Firestore (baseline, no message), then live.
  const notifPhase = useRef(0);
  const seenNotifications = useRef<Set<string>>(new Set());
  useEffect(() => {
    notifPhase.current = 0;
    seenNotifications.current = new Set();
  }, [uid]);
  useEffect(() => {
    if (!uid) return;
    const phase = notifPhase.current;
    notifPhase.current = Math.min(2, phase + 1);
    const fresh = communityNotifications.filter((n) => !n.read && !seenNotifications.current.has(n.id));
    communityNotifications.forEach((n) => seenNotifications.current.add(n.id));
    if (phase >= 2 && fresh.length) {
      const n = fresh[0];
      showToast(`🔔 ${n.fromName} ${n.type === 'reply' ? t('ردّ على تعليقك في') : t('علّق على منشورك')} «${n.postTitle}»`);
    }
  }, [communityNotifications, uid, showToast]);

  // Which part of the site the user is in: each one has its own colours (index.css, [data-section]).
  const section: 'home' | 'imams' | 'mosques' | 'community' | 'account' | 'other' =
    (role === 'admin' && currentView === 'admin') ||
    (role === 'imam' && currentView === 'imam' && imamTabOpen !== 'mosque_ads') ||
    (role === 'mosque' && currentView === 'mosque' && mosqueTabOpen !== 'browse')
      ? 'account'
      : currentView === 'home'
      ? 'home'
      : currentView === 'mosque'
      ? 'imams'
      : currentView === 'imam'
      ? 'mosques'
      : currentView === 'community'
      ? 'community'
      : 'other';

  // A short rise-and-fade when the section changes (animated in place: nothing is remounted).
  const mainRef = useRef<HTMLElement>(null);
  const firstSection = useRef(true);
  useEffect(() => {
    if (firstSection.current) {
      firstSection.current = false;
      return;
    }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion')) return;
    mainRef.current?.animate(
      [
        { opacity: 0, transform: 'translateY(14px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 380, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' }
    );
  }, [section]);

  const canSeeImamContacts = role === 'admin' || (role === 'mosque' && profile?.verified === true);
  // Same rule as mosqueContacts in firestore.rules: admins and imams whose profile is approved.
  const canSeeMosqueContacts = role === 'admin' || (role === 'imam' && myImam?.approvalStatus === 'approved');

  // ------------------------------------------------------------------
  // Modals
  // ------------------------------------------------------------------
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
  const openInstallAuto = useCallback(() => setInstallOpen(true), []);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isImamModalOpen, setIsImamModalOpen] = useState(false);
  const [editingImam, setEditingImam] = useState<ImamProfile | null>(null);
  const [isMosqueModalOpen, setIsMosqueModalOpen] = useState(false);
  const [editingMosque, setEditingMosque] = useState<MosqueJob | null>(null);
  const [applyingMosque, setApplyingMosque] = useState<MosqueJob | null>(null);
  const [interviewTarget, setInterviewTarget] = useState<{ application: Application | null; imam: ImamProfile | null } | null>(null);
  const [reportTarget, setReportTarget] = useState<{ type: 'imam' | 'mosque'; id: string; name: string } | null>(null);

  // Keep the open profile in sync with live data.
  const liveViewingImam = viewingImamFull ? imams.find((i) => i.id === viewingImamFull.id) ?? (loadImams ? null : viewingImamFull) : null;

  const liveViewingMosque = viewingMosque ? mosques.find((m) => m.id === viewingMosque.id) ?? (loadMosques ? null : viewingMosque) : null;
  const liveApplyingMosque = applyingMosque ? mosques.find((m) => m.id === applyingMosque.id) ?? (loadMosques ? null : applyingMosque) : null;
  const liveInterviewImam = interviewTarget?.imam && imams.find((i) => i.id === interviewTarget.imam?.id);
  const liveInterviewTarget = interviewTarget?.imam && !interviewTarget.application && loadImams
    ? (liveInterviewImam ? { ...interviewTarget, imam: liveInterviewImam } : null) : interviewTarget;

  const closeImamProfile = () => {
    setViewingImamFull(null);
    if (sharedImamId) {
      setSharedImamId(undefined);
      setCurrentView('mosque');
    }
  };
  const closeMosqueProfile = () => {
    setViewingMosque(null);
    if (sharedMosqueId) {
      setSharedMosqueId(undefined);
      setCurrentView('imam');
    }
  };

  // Open a shared mosque link (#/mosques/<id>) once the data is loaded.
  useEffect(() => {
    if (!pendingMosqueLink || !ready || directMosque || data.loading) return;
    const target = mosques.find((m) => m.id === pendingMosqueLink);
    if (target) setViewingMosque(target);
    setPendingMosqueLink(undefined);
  }, [pendingMosqueLink, ready, directMosque, data.loading, mosques]);

  // Open a shared imam link (#/imams/<id>) once the data is loaded.
  useEffect(() => {
    if (!pendingImamLink || !ready || directImam || data.loading) return;
    const target = imams.find((i) => i.id === pendingImamLink);
    if (target) setViewingImamFull(target);
    setPendingImamLink(undefined);
  }, [pendingImamLink, ready, directImam, data.loading, imams]);

  // ------------------------------------------------------------------
  // Auth
  // ------------------------------------------------------------------
  const handleOnboardingComplete = (chosenRole: 'imam' | 'mosque') => {
    showToast('تم إنشاء حسابك بنجاح! أكمل الآن بيانات ملفك.');
    if (chosenRole === 'imam') {
      setEditingImam(null);
      setIsImamModalOpen(true);
      setCurrentView('imam');
      setImamPortalTab('manage');
    } else {
      setEditingMosque(null);
      setIsMosqueModalOpen(true);
      setCurrentView('mosque');
      setMosquePortalTab('manage_mosques');
    }
  };

  const handleLogout = async () => {
    try {
      await signOutUser();
      setCurrentView('home');
      showToast('تم تسجيل الخروج.');
    } catch (err) {
      showError(err);
    }
  };

  // «Delete my account»: deleted for good after ACCOUNT_DELETION_GRACE_DAYS (restorable until then).
  const handleDeleteAccount = async () => {
    if (!uid) return;
    const due = formatDeletionDate(accountDeletionDate(new Date().toISOString()));
    const ok = window.confirm(
      t('يختفي ملفك وإعلاناتك العامة عادة خلال ساعة، وقد يستغرق ذلك وقتاً أطول أثناء الأعطال. يُحذف حسابك وكل بياناته نهائياً بعد {n} أيام ({due}).', { n: ACCOUNT_DELETION_GRACE_DAYS, due }) + '\n' +
        t('إن غيّرت رأيك قبل ذلك، فسجّل الدخول واضغط «استرجاع حسابي».\n\nهل تريد حذف حسابك؟')
    );
    if (!ok) return;
    try {
      await requestAccountDeletion(uid);
      await signOutUser();
      setCurrentView('home');
      showToast(t('سيُحذف حسابك نهائياً يوم {due}. يمكنك استرجاعه بتسجيل الدخول قبل ذلك.', { due }));
    } catch (err) {
      showError(err);
    }
  };

  const handleRestoreAccount = async () => {
    if (!uid || !profile) return;
    try {
      await cancelAccountDeletion(uid, profile);
      showToast('تم استرجاع حسابك. أهلاً بعودتك!');
    } catch (err) {
      showError(err);
    }
  };

  const handleDeleteAccountNow = async () => {
    if (!uid) return;
    if (!window.confirm(
      `${t('سيُحذف حسابك وكل بياناته الآن نهائياً ولا يمكن التراجع. متابعة؟')}\n${t('قد تبقى نسخة ملفك وإعلاناتك العامة ظاهرة عادة لمدة ساعة، ولفترة أطول أثناء الأعطال.')}`
    )) return;
    try {
      // Sign-in confirmation first: if it fails or is cancelled, nothing has been deleted yet.
      await reauthenticate();
      await deleteMyData(uid);
      setCurrentView('home');
      showToast('تم حذف حسابك وجميع بياناتك.');
    } catch (err) {
      showError(err);
    }
  };

  const requireLogin = () => {
    setIsAuthModalOpen(true);
  };

  const handleOpenMyProfile = () => {
    if (role === 'admin') setCurrentView('admin');
    else if (role === 'imam') {
      setImamPortalTab('manage');
      setCurrentView('imam');
    } else if (role === 'mosque') {
      setMosquePortalTab('manage_mosques');
      setCurrentView('mosque');
    }
  };

  const handleEditMyProfile = () => {
    if (role === 'imam') {
      setEditingImam(myImam);
      setIsImamModalOpen(true);
    } else if (role === 'mosque') {
      if (myMosques.length === 1) {
        setEditingMosque(myMosques[0]);
        setIsMosqueModalOpen(true);
      } else {
        setMosquePortalTab('manage_mosques');
        setCurrentView('mosque');
      }
    }
  };

  // ------------------------------------------------------------------
  // Imams
  // ------------------------------------------------------------------
  const handleOpenImamAdd = () => {
    if (role === 'visitor') return requireLogin();
    if (role === 'mosque') {
      showToast('حسابك مسجل كمسجد/جمعية. لإنشاء ملف إمام استخدم حساباً آخر.', 'error');
      return;
    }
    if (role === 'imam' && myImam) {
      // One profile per imam account: open it for editing instead.
      setEditingImam(myImam);
    } else {
      setEditingImam(null);
    }
    setIsImamModalOpen(true);
  };

  const handleOpenImamEdit = (imam: ImamProfile) => {
    if (role === 'visitor') return requireLogin();
    if (role !== 'admin' && imam.ownerUid !== uid) return;
    setEditingImam(imam);
    setIsImamModalOpen(true);
  };

  const handleSaveImam = async (
    fields: ImamEditableFields,
    contact: Omit<ImamContact, 'ownerUid'>,
    files: ImamFormFiles
  ) => {
    if (!uid) return requireLogin();
    try {
      await saveImam({ existing: editingImam, fields, contact, files, actorUid: uid, actorIsAdmin: role === 'admin' });
      setIsImamModalOpen(false);
      if (editingImam) {
        showToast(t('تم حفظ بيانات {name} بنجاح.', { name: fields.name }));
      } else if (role === 'admin') {
        showToast('تمت إضافة ملف الإمام واعتماده مباشرة.');
      } else {
        showToast('تم حفظ ملفك وإرساله إلى الإدارة للمراجعة. سيظهر للمساجد بعد الموافقة.');
      }
      if (role === 'imam') {
        setImamPortalTab('manage');
        setCurrentView('imam');
      }
    } catch (err) {
      showError(err);
      throw err; // keeps the form open
    }
  };

  const handleSetImamApproval = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await setImamApproval(id, status);
      showToast(status === 'approved' ? t('تمت الموافقة على ملف الإمام ونشره.') : t('تم رفض ملف الإمام.'));
    } catch (err) {
      showError(err);
    }
  };

  const handleDeleteImam = async (imam: ImamProfile) => {
    if (!window.confirm(t('حذف ملف "{name}" نهائياً؟', { name: imam.name }))) return;
    try {
      await deleteImam(imam);
      showToast('تم حذف ملف الإمام.');
    } catch (err) {
      showError(err);
    }
  };

  const handleUpdateImamStatus = async (id: string, state: AvailabilityState) => {
    try {
      await updateImamAvailability(id, state);
      showToast('تم تحديث حالة التفرغ.');
    } catch (err) {
      showError(err);
    }
  };

  const handleSaveQuickRamadan = async (id: string, note: string, afterDate: string) => {
    try {
      await updateImamRamadan(id, note, afterDate);
      showToast('تم حفظ تفاصيل رمضان وتاريخ التفرغ.');
    } catch (err) {
      showError(err);
    }
  };

  // ------------------------------------------------------------------
  // Mosques
  // ------------------------------------------------------------------
  const handleOpenMosqueAdd = () => {
    if (role === 'visitor') return requireLogin();
    if (role === 'imam') {
      showToast('حسابك مسجل كإمام. لنشر إعلان مسجد استخدم حساب الجمعية/المسجد.', 'error');
      return;
    }
    setEditingMosque(null);
    setIsMosqueModalOpen(true);
  };

  const handleOpenMosqueEdit = (mosque: MosqueJob) => {
    if (role === 'visitor') return requireLogin();
    if (role !== 'admin' && mosque.ownerUid !== uid) return;
    setEditingMosque(mosque);
    setIsMosqueModalOpen(true);
  };

  const handleSaveMosque = async (fields: MosqueEditableFields, contact: Omit<MosqueContact, 'ownerUid'>) => {
    if (!uid) return requireLogin();
    try {
      await saveMosque({ existing: editingMosque, fields, contact, actorUid: uid, actorIsAdmin: role === 'admin' });
      setIsMosqueModalOpen(false);
      if (editingMosque) showToast(t('تم حفظ تعديلات ({name}).', { name: fields.mosqueName }));
      else if (role === 'admin') showToast('تمت إضافة المسجد واعتماده مباشرة.');
      else showToast('تم إرسال إعلان المسجد إلى الإدارة للمراجعة.');
      if (role === 'mosque') {
        setMosquePortalTab('manage_mosques');
        setCurrentView('mosque');
      }
    } catch (err) {
      showError(err);
      throw err;
    }
  };

  const handleSetMosqueApproval = async (mosque: MosqueJob, status: 'approved' | 'rejected') => {
    if (!uid) return;
    try {
      await setMosqueApproval(mosque, status, uid);
      showToast(status === 'approved' ? t('تمت الموافقة على إعلان المسجد ونشره.') : t('تم رفض إعلان المسجد.'));
    } catch (err) {
      showError(err);
    }
  };

  const handleDeleteMosque = async (mosque: MosqueJob) => {
    if (!window.confirm(t('حذف إعلان "{name}" نهائياً؟', { name: mosque.mosqueName }))) return;
    try {
      await deleteMosque(mosque);
      showToast('تم حذف إعلان المسجد.');
    } catch (err) {
      showError(err);
    }
  };

  const handleToggleMosqueActive = async (mosque: MosqueJob) => {
    try {
      await setMosqueActive(mosque.id, mosque.activeState === 'closed' ? 'active' : 'closed');
    } catch (err) {
      showError(err);
    }
  };

  // ------------------------------------------------------------------
  // Applications, interviews, messages
  // ------------------------------------------------------------------
  const handleOpenApplyModal = (mosque: MosqueJob) => {
    if (role === 'visitor') return requireLogin();
    if (role !== 'imam') {
      showToast('التقديم على الإعلانات متاح لحسابات الأئمة فقط.', 'error');
      return;
    }
    if (!myImam) {
      showToast('أنشئ ملفك كإمام أولاً، ثم يمكنك التقديم.', 'error');
      setEditingImam(null);
      setIsImamModalOpen(true);
      return;
    }
    if (myImam.approvalStatus !== 'approved') {
      showToast('ملفك ما زال قيد المراجعة. يمكنك التقديم بعد موافقة الإدارة.', 'error');
      return;
    }
    setApplyingMosque(mosque);
  };

  const handleConfirmApply = async (note: string) => {
    if (!uid || !myImam || !liveApplyingMosque) return;
    try {
      await applyToMosque(liveApplyingMosque, myImam, uid, note);
      showToast(t('تم إرسال طلب الترشح إلى ({name}).', { name: liveApplyingMosque.mosqueName }));
      setApplyingMosque(null);
    } catch (err) {
      showError(err);
    }
  };

  const handleRequestInterviewFromImam = (imam: ImamProfile) => {
    if (role !== 'mosque') return;
    if (myMosques.filter((m) => m.approvalStatus === 'approved').length === 0) {
      showToast('يجب أن يكون لديك إعلان مسجد معتمد قبل التواصل مع الأئمة.', 'error');
      return;
    }
    setViewingImamFull(null);
    setInterviewTarget({ application: null, imam });
  };

  const handleConfirmInterview = async (details: InterviewDetails) => {
    if (!uid) return;
    const { mosque, imamUid, imamName, imamId, dateTime, methodLabel, contactDetail, notes } = details;
    try {
      await sendMessage({
        senderUid: uid,
        senderType: 'mosque',
        senderName: mosque.mosqueName,
        receiverUid: imamUid,
        receiverType: 'imam',
        receiverName: imamName,
        subject: `طلب تواصل رسمي من: ${mosque.mosqueName}`,
        content:
          `فضيلة الشيخ ${imamName}،\nيسر إدارة ${mosque.mosqueName} التواصل معكم:\n` +
          `• الموعد المقترح: ${dateTime}\n• الوسيلة: ${methodLabel}\n• للتواصل: ${contactDetail}` +
          (notes.trim() ? `\n\nملاحظة:\n${notes.trim()}` : ''),
        category: 'interview',
        relatedMosqueId: mosque.id,
        relatedImamId: imamId,
      });
      // Only the application for THIS mosque and THIS imam changes status.
      const app = applications.find((a) => a.mosqueId === mosque.id && a.imamUid === imamUid);
      if (app) await setApplicationStatus(app.id, 'interview_scheduled');
      showToast(t('تم إرسال طلب التواصل إلى ({name}).', { name: imamName }));
      setInterviewTarget(null);
    } catch (err) {
      showError(err);
    }
  };

  const handleSendMessage = async (msg: NewMessage): Promise<boolean> => {
    try {
      await sendMessage(msg);
      showToast('تم إرسال الرسالة.');
      return true;
    } catch (err) {
      showError(err);
      return false;
    }
  };

  // Admin: the same message to many accounts (e.g. all imams), with a single confirmation.
  const handleBroadcast = async (msgs: NewMessage[]): Promise<boolean> => {
    let sent = 0;
    for (const msg of msgs) {
      try {
        await sendMessage(msg);
        sent++;
      } catch (err) {
        console.error(err);
      }
    }
    if (sent === msgs.length) showToast(t('تم إرسال الرسالة إلى {n} حساب.', { n: sent }));
    else showToast(t('أُرسلت الرسالة إلى {n} من {total}. تعذر الإرسال إلى البقية.', { n: sent, total: msgs.length }), 'error');
    return sent > 0;
  };

  const handleMarkAsRead = (id: string) => {
    markMessageRead(id).catch((err) => console.warn(err));
  };

  const handleDeleteMessage = async (id: string) => {
    if (!window.confirm(t('حذف هذه الرسالة؟'))) return;
    try {
      await deleteMessage(id);
    } catch (err) {
      showError(err);
    }
  };

  // ------------------------------------------------------------------
  // Reports
  // ------------------------------------------------------------------
  const handleOpenReportImam = (imam: ImamProfile) => {
    if (role === 'visitor') return requireLogin();
    setReportTarget({ type: 'imam', id: imam.id, name: imam.name });
  };
  const handleOpenReportMosque = (mosque: MosqueJob) => {
    if (role === 'visitor') return requireLogin();
    setReportTarget({ type: 'mosque', id: mosque.id, name: mosque.mosqueName });
  };

  const handleConfirmReport = async (reason: string, details: string) => {
    if (!uid || !reportTarget || role === 'visitor') return;
    try {
      await createReport({
        targetType: reportTarget.type,
        targetId: reportTarget.id,
        targetName: reportTarget.name,
        reason,
        details,
        reporterUid: uid,
        reporterRole: role,
      });
      showToast(t('تم إرسال البلاغ عن ({name}) إلى الإدارة.', { name: reportTarget.name }));
      setReportTarget(null);
    } catch (err) {
      showError(err);
    }
  };

  const handleSendFeedback = async (item: Parameters<typeof sendFeedback>[0]): Promise<boolean> => {
    try {
      await sendFeedback(item);
      return true;
    } catch (err) {
      showError(err);
      return false;
    }
  };

  const handleFeedbackHandled = (id: string) => setFeedbackHandled(id).catch(showError);
  const handleDeleteFeedback = async (id: string) => {
    if (!window.confirm(t('حذف هذه الرسالة؟'))) return;
    await deleteFeedback(id).catch(showError);
  };

  const handleResolveReport = async (id: string) => {
    try {
      await resolveReport(id);
      showToast('تمت معالجة البلاغ.');
    } catch (err) {
      showError(err);
    }
  };

  // ------------------------------------------------------------------
  // Render
  // ------------------------------------------------------------------
  const goImamsList = () => {
    setMosquePortalTab('browse');
    setCurrentView('mosque');
  };
  const goMosquesList = () => {
    setImamPortalTab('mosque_ads');
    setCurrentView('imam');
  };

  const goHowItWorks = () => {
    setCurrentView('home');
    // Wait for the home view to render before scrolling to the section.
    window.setTimeout(() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  const handleMosqueAlertEmails = async (on: boolean) => {
    if (!uid) return;
    try {
      await setMosqueAlertEmails(uid, on);
      showToast(on ? t('ستصلك المساجد الجديدة بالبريد.') : t('أوقفنا رسائل المساجد الجديدة إلى بريدك. ستبقى تصلك في علبة الرسائل.'));
    } catch {
      showToast(t('تعذّر حفظ الاختيار، حاول مرة أخرى.'), 'error');
    }
  };

  const inboxProps = {
    currentUid: uid ?? '',
    messages,
    // Admins can write to every imam and mosque (pending ones too); others only to approved ones.
    recipientImams: (role === 'admin' ? imams : approvedImams).filter((i) => i.ownerUid !== uid),
    recipientMosques: (role === 'admin' ? mosques : approvedMosques).filter((m) => m.ownerUid !== uid),
    onSendMessage: handleSendMessage,
    onMarkAsRead: handleMarkAsRead,
    onDeleteMessage: handleDeleteMessage,
  };

  return (
    <div data-section={section} className="relative isolate min-h-screen flex flex-col text-slate-800 font-sans selection:bg-emerald-600 selection:text-white">
      <SiteBackdrop />
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed top-20 left-1/2 -translate-x-1/2 z-[60] px-5 py-3 rounded-2xl shadow-2xl border flex items-center gap-3 text-xs font-bold max-w-md w-[92%] sm:w-auto ${
            toast.kind === 'error' ? 'bg-red-700/90 backdrop-blur-xl text-white border-red-400/60' : 'liquid-glass-dark text-white'
          }`}
        >
          {toast.kind === 'error' ? (
            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span className="flex-1">{toast.msg}</span>
          <button onClick={() => setToast(null)} aria-label={t('إغلاق')} className="text-white/70 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        currentRole={role}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenInstall={isInstalled() ? undefined : () => setInstallOpen(true)}
        communityUnread={communityUnread}
        userName={displayName}
        userEmail={profile?.email || firebaseUser?.email || ''}
        userPhoto={role === 'imam' ? myImam?.photo : firebaseUser?.photoURL || undefined}
        authReady={ready}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onOpenMyProfile={handleOpenMyProfile}
        onEditMyProfile={handleEditMyProfile}
        onLogout={handleLogout}
        onDeleteAccount={handleDeleteAccount}
        imamsCount={activeImamsCount}
        mosquesCount={activeMosquesCount}
        pendingCount={pendingApprovalsCount}
        unreadCount={totalUnreadMessages}
        showStats={showStats}
        onOpenInbox={
          role === 'imam'
            ? () => {
                setImamPortalTab('inbox');
                setCurrentView('imam');
              }
            : role === 'mosque'
            ? () => {
                setMosquePortalTab('inbox');
                setCurrentView('mosque');
              }
            : role === 'admin'
            ? () => setCurrentView('admin')
            : undefined
        }
      />

      {/* thin line in the colour of the section, under the header */}
      <div className="section-line" aria-hidden />
      <main ref={mainRef} className="flex-1 flex flex-col">
        {(data.error?.source === 'القوائم العامة' || (publicHome.error && !publicHome.snapshot)) && (
          <div role="alert" className="mx-auto mt-4 w-[92%] max-w-3xl rounded-xl border border-red-200 bg-red-50 p-3 text-center text-sm text-red-800">
            {t('تعذر تحميل بعض البيانات. حدّث الصفحة أو تحقق من الاتصال.')}
          </div>
        )}
        <AppErrorBoundary key={currentView}>
        <Suspense
          fallback={
            <div className="flex-1 flex items-center justify-center py-24 text-slate-500 text-sm gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>{t('جاري التحميل…')}</span>
            </div>
          }
        >
        {(!ready || data.loading) && !['home', 'privacy', 'terms', 'contact', 'support', 'community', 'about', 'testimonials', 'news', 'guide'].includes(currentView) ? (
          <div className="flex-1 flex items-center justify-center py-24 text-slate-500 text-sm gap-2">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>{t('جاري تحميل البيانات…')}</span>
          </div>
        ) : (
          <>
            {currentView === 'home' && (
              <HeroSection
                onOpenImamList={goImamsList}
                onOpenMosqueList={goMosquesList}
                onOpenImamAddModal={handleOpenImamAdd}
                onOpenMosqueAddModal={handleOpenMosqueAdd}
                onOpenDashboard={() => setCurrentView('dashboard')}
                onOpenAuthModal={() => setIsAuthModalOpen(true)}
                onOpenAdminPanel={() => setCurrentView('admin')}
                onOpenMyProfile={handleOpenMyProfile}
                onOpenCommunity={() => setCurrentView('community')}
                onOpenSupport={SUPPORT_ENABLED ? () => setCurrentView('support') : undefined}
                userName={role === 'visitor' ? undefined : displayName}
                currentRole={role}
                imamsCount={activeImamsCount}
                mosquesCount={activeMosquesCount}
                pendingCount={pendingApprovalsCount}
                showStats={showStats}
                onOpenContact={() => setCurrentView('contact')}
                onOpenAbout={() => setCurrentView('about')}
                onOpenTestimonials={() => setCurrentView('testimonials')}
              />
            )}
            {currentView === 'home' && <TestimonialsHome onOpenTestimonials={() => setCurrentView('testimonials')} />}

            {currentView === 'news' && <NewsPage newsId={newsId} onBack={() => setCurrentView('home')} />}

            {currentView === 'guide' && (
              <GuidePage
                tab={guideTab ?? (role === 'mosque' ? 'mosque' : 'imam')}
                onBack={() => setCurrentView('home')}
                onOpenContact={() => setCurrentView('contact')}
                onStartImam={handleOpenImamAdd}
                onStartMosque={handleOpenMosqueAdd}
              />
            )}

            {currentView === 'about' && (
              <AboutPage
                onBack={() => setCurrentView('home')}
                onOpenContact={() => setCurrentView('contact')}
                onOpenTestimonials={() => setCurrentView('testimonials')}
              />
            )}

            {currentView === 'testimonials' && (
              <TestimonialsPage
                onBack={() => setCurrentView('home')}
                isAdmin={role === 'admin'}
                onToast={showToast}
                uid={uid}
                userName={role === 'visitor' ? '' : displayName}
                userRole={role === 'imam' ? 'imam' : role === 'mosque' ? 'mosque' : 'visitor'}
              />
            )}

            {currentView === 'dashboard' && (
              <Dashboard
                imams={approvedImams}
                mosques={approvedMosques}
                onOpenImams={goImamsList}
                onOpenMosques={goMosquesList}
              />
            )}

            {currentView === 'imam' && directMosque && (
              <div className="flex-1 flex items-center justify-center py-24">
                {pendingMosqueLink ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                  <button type="button" className="text-sm font-bold text-emerald-700" onClick={closeMosqueProfile}>
                    {t('تصفّح المساجد')}
                  </button>
                )}
              </div>
            )}
            {currentView === 'imam' && !directMosque && (
              <ImamPortal
                currentRole={role}
                myImam={myImam}
                mosques={approvedMosques}
                applications={applications}
                onOpenAuthModal={() => setIsAuthModalOpen(true)}
                onCreateOrEditMyProfile={handleOpenImamAdd}
                onViewImamFull={setViewingImamFull}
                onDeleteImam={handleDeleteImam}
                onOpenMosqueAdd={handleOpenMosqueAdd}
                onUpdateImamStatus={handleUpdateImamStatus}
                onSaveQuickRamadan={handleSaveQuickRamadan}
                onApplyToMosque={handleOpenApplyModal}
                onReportMosque={handleOpenReportMosque}
                onViewMosque={setViewingMosque}
                canSeeMosqueContacts={canSeeMosqueContacts}
                onToast={showToast}
                inbox={{
                  ...inboxProps,
                  currentName: myImam?.name || displayName,
                  alertEmails: uid && role === 'imam'
                    ? { on: profile?.mosqueAlertEmails !== false, onChange: (on: boolean) => void handleMosqueAlertEmails(on) }
                    : undefined,
                }}
                initialTab={imamPortalTab.tab}
                onTabChange={setImamTabOpen}
                tabRequest={imamPortalTab.seq}
              />
            )}

            {currentView === 'mosque' && directImam && (
              <div className="flex-1 flex items-center justify-center py-24">
                {pendingImamLink ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                  <button type="button" className="text-sm font-bold text-emerald-700" onClick={closeImamProfile}>
                    {t('تصفّح الأئمة')}
                  </button>
                )}
              </div>
            )}
            {currentView === 'mosque' && !directImam && (
              <MosquePortal
                currentRole={role}
                isVerifiedMosque={profile?.verified === true}
                canSeeImamContacts={canSeeImamContacts}
                imams={approvedImams}
                myMosques={myMosques}
                applications={applications}
                onOpenAuthModal={() => setIsAuthModalOpen(true)}
                onOpenMosqueAdd={handleOpenMosqueAdd}
                onOpenImamAdd={handleOpenImamAdd}
                onEditMosque={handleOpenMosqueEdit}
                onDeleteMosque={handleDeleteMosque}
                onToggleMosqueActive={handleToggleMosqueActive}
                onViewImamFull={setViewingImamFull}
                onScheduleInterview={(app) => setInterviewTarget({ application: app, imam: null })}
                onSetApplicationStatus={(app, status) =>
                  setApplicationStatus(app.id, status).catch(showError)
                }
                onReportImam={handleOpenReportImam}
                inbox={{ ...inboxProps, currentName: myMosques[0]?.mosqueName || displayName }}
                initialTab={mosquePortalTab.tab}
                onTabChange={setMosqueTabOpen}
                tabRequest={mosquePortalTab.seq}
                hasOwnImamProfile={!!myImam}
              />
            )}

            {currentView === 'admin' && role === 'admin' && (
              <AdminPanel
                imams={imams}
                mosques={mosques}
                reports={reports}
                onSetImamApproval={handleSetImamApproval}
                onSetImamAvailability={handleUpdateImamStatus}
                onEditImam={handleOpenImamEdit}
                onDeleteImam={handleDeleteImam}
                onViewImamFull={setViewingImamFull}
                onSetMosqueApproval={handleSetMosqueApproval}
                onEditMosque={handleOpenMosqueEdit}
                onDeleteMosque={handleDeleteMosque}
                onToggleMosqueActive={handleToggleMosqueActive}
                onResolveReport={handleResolveReport}
                feedback={feedback}
                onFeedbackHandled={handleFeedbackHandled}
                onDeleteFeedback={handleDeleteFeedback}
                onOpenImamAdd={handleOpenImamAdd}
                onOpenMosqueAdd={handleOpenMosqueAdd}
                inbox={{ ...inboxProps, currentName: 'إدارة منصة أئمة', onBroadcast: handleBroadcast }}
                applications={applications}
                onToast={showToast}
              />
            )}

            {currentView === 'privacy' && <PrivacyPage onBack={() => setCurrentView('home')} />}
            {currentView === 'terms' && <TermsPage onBack={() => setCurrentView('home')} />}

            {currentView === 'community' && (
              <CommunityPage
                uid={uid}
                role={role}
                viewerName={displayName}
                myImam={myImam}
                imams={role === 'admin' ? imams : approvedImams}
                unreadNotifications={communityNotifications}
                onOpenAuthModal={() => setIsAuthModalOpen(true)}
                onToast={showToast}
              />
            )}

            {currentView === 'contact' && (
              <ContactPage
                defaultName={role === 'visitor' ? '' : displayName}
                defaultEmail={profile?.email || firebaseUser?.email || ''}
                onBack={() => setCurrentView('home')}
                onSend={handleSendFeedback}
              />
            )}

            {currentView === 'support' && SUPPORT_ENABLED && <SupportPage onBack={() => setCurrentView('home')} />}
          </>
        )}
      </Suspense>
        </AppErrorBoundary>
      </main>

      <Footer
        onOpenImamsList={goImamsList}
        onOpenMosquesList={goMosquesList}
        onOpenPrivacy={() => setCurrentView('privacy')}
        onOpenTerms={() => setCurrentView('terms')}
        onOpenImamAdd={handleOpenImamAdd}
        onOpenMosqueAdd={handleOpenMosqueAdd}
        onOpenHowItWorks={goHowItWorks}
        onOpenGuide={openGuide}
        onOpenContact={() => setCurrentView('contact')}
        onOpenAbout={() => setCurrentView('about')}
        onOpenTestimonials={() => setCurrentView('testimonials')}
        onOpenSupport={SUPPORT_ENABLED ? () => setCurrentView('support') : undefined}
        hasOwnImamProfile={!!myImam}
      />

      {showIntro && <Intro onDone={() => setShowIntro(false)} />}

      {tourFor && !showIntro && !isAuthModalOpen && !authState.needsOnboarding && !profile?.deletionRequestedAt && uid && (
        <WelcomeTour
          uid={uid}
          kind={tourFor}
          onClose={() => setTourFor(null)}
          onStart={tourFor === 'imam' ? handleOpenImamAdd : handleOpenMosqueAdd}
          onOpenGuide={() => openGuide(tourFor)}
        />
      )}

      <StatsConsent onPrivacy={() => setCurrentView('privacy')} />
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} onPrivacy={() => setCurrentView('privacy')} onInstall={isInstalled() ? undefined : () => { setSettingsOpen(false); setInstallOpen(true); }} />
      <InstallGuide open={installOpen} onClose={() => setInstallOpen(false)} onAutoOpen={openInstallAuto} />

      <MobileNav
        communityUnread={communityUnread}
        accountActive={section === 'account'}
        currentView={currentView}
        role={role}
        unreadCount={totalUnreadMessages}
        onHome={() => setCurrentView('home')}
        onImams={goImamsList}
        onMosques={goMosquesList}
        onCommunity={() => setCurrentView('community')}
        onAccount={handleOpenMyProfile}
        onSignIn={() => setIsAuthModalOpen(true)}
      />

      {/* ------------------------------ Modals ------------------------------ */}
      {profile?.deletionRequestedAt && role !== 'admin' && (
        <DeletionPendingModal profile={profile} onRestore={handleRestoreAccount} onDeleteNow={handleDeleteAccountNow} onSignOut={handleLogout} />
      )}
      <AuthOnboardingModal
        // Legal pages remain readable during sign-up.
        isOpen={(isAuthModalOpen || authState.needsOnboarding) && currentView !== 'privacy' && currentView !== 'terms'}
        needsOnboarding={authState.needsOnboarding}
        firebaseUser={firebaseUser}
        onClose={() => setIsAuthModalOpen(false)}
        onError={showError}
        onInfo={(msg) => showToast(msg)}
        onOnboardingComplete={handleOnboardingComplete}
      />

      <ImamModalForm
        isOpen={isImamModalOpen}
        onClose={() => setIsImamModalOpen(false)}
        onSave={handleSaveImam}
        initialData={editingImam}
        liveImam={editingImam ? imams.find((i) => i.id === editingImam.id) ?? null : null}
        onError={(msg) => showToast(msg, 'error')}
        onInfo={(msg) => showToast(msg)}
      />

      <MosqueModalForm
        isOpen={isMosqueModalOpen}
        onClose={() => setIsMosqueModalOpen(false)}
        onSave={handleSaveMosque}
        initialData={editingMosque}
      />

      <ImamFullModal
        imam={liveViewingImam}
        onClose={closeImamProfile}
        currentRole={role}
        canViewContact={canSeeImamContacts || (!!liveViewingImam && liveViewingImam.ownerUid === uid)}
        canEdit={!!liveViewingImam && (role === 'admin' || liveViewingImam.ownerUid === uid)}
        isUnverifiedMosque={role === 'mosque' && !profile?.verified}
        onEdit={(imam) => {
          closeImamProfile();
          handleOpenImamEdit(imam);
        }}
        onRequestInterview={handleRequestInterviewFromImam}
        onReport={(imam) => {
          closeImamProfile();
          handleOpenReportImam(imam);
        }}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onCopied={() => showToast('تم نسخ رابط الملف.')}
        onError={(msg) => showToast(msg, 'error')}
      />

      <MosqueFullModal
        mosque={liveViewingMosque}
        onClose={closeMosqueProfile}
        currentRole={role}
        canViewContact={canSeeMosqueContacts || (!!liveViewingMosque && liveViewingMosque.ownerUid === uid)}
        canEdit={!!liveViewingMosque && (role === 'admin' || liveViewingMosque.ownerUid === uid)}
        alreadyApplied={!!liveViewingMosque && applications.some((a) => a.mosqueId === liveViewingMosque.id && a.imamUid === uid)}
        onApply={handleOpenApplyModal}
        onEdit={handleOpenMosqueEdit}
        onReport={handleOpenReportMosque}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onCopied={() => showToast('تم نسخ رابط الإعلان.')}
        onError={(msg) => showToast(msg, 'error')}
      />

      <ApplyModal
        mosque={liveApplyingMosque}
        imam={myImam}
        onClose={() => setApplyingMosque(null)}
        onConfirmApply={handleConfirmApply}
      />

      <InterviewModal
        target={liveInterviewTarget}
        myMosques={myMosques.filter((m) => m.approvalStatus === 'approved')}
        imams={approvedImams}
        onClose={() => setInterviewTarget(null)}
        onConfirm={handleConfirmInterview}
      />

      <ReportModal target={reportTarget} onClose={() => setReportTarget(null)} onConfirmReport={handleConfirmReport} />
    </div>
  );
}

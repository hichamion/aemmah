import React, { useState, useEffect, useMemo } from 'react';
import { MosqueIcon } from './MosqueIcon';
import { ImamProfile, MosqueJob, Application, UserRole, AvailabilityState } from '../types';
import { formatDate, getSafeImamAvatar } from '../utils/helpers';
import { PageBanner, bannerTab } from './PageBanner';
import { PublishCard } from './PublishCard';
import { InboxCenter, InboxProps } from './InboxCenter';
import { ContactBlock } from './ContactBlock';
import { MosqueMiniCard } from './MiniCards';
import { RecitationManager } from './Recitation';
import { ProfileChecklist } from './ProfileChecklist';
import { useRecitationAudio } from '../lib/db';
import { Edit3, Eye, Trash2, Plus, UserRound } from 'lucide-react';
import { t } from '../i18n';
import { AdminContactNotice } from './AdminContactNotice';
import { MessageSquarePlus } from 'lucide-react';

type Tab = 'manage' | 'mosque_ads' | 'applications' | 'inbox';

interface ImamPortalProps {
  currentRole: UserRole;
  myImam: ImamProfile | null;
  mosques: MosqueJob[];
  applications: Application[];
  onOpenAuthModal: () => void;
  onCreateOrEditMyProfile: () => void;
  onViewImamFull: (imam: ImamProfile) => void;
  onDeleteImam: (imam: ImamProfile) => void;
  onOpenMosqueAdd: () => void;
  onUpdateImamStatus: (id: string, state: AvailabilityState) => void;
  onSaveQuickRamadan: (id: string, ramadanNote: string, afterDate: string) => void;
  onApplyToMosque: (mosque: MosqueJob) => void;
  onReportMosque: (mosque: MosqueJob) => void;
  /** Opens the mosque's full card (CV-style ad with download / share). */
  onViewMosque: (mosque: MosqueJob) => void;
  /** Admin or imam with an approved profile (same rule as firestore.rules). */
  canSeeMosqueContacts: boolean;
  /** Toasts from the recitation sample manager. */
  onToast: (msg: string, kind?: 'success' | 'error') => void;
  inbox: InboxProps;
  initialTab?: Tab;
  /** Reports the open tab (used by the phone bottom bar). */
  onTabChange?: (tab: Tab) => void;
  /** Changes on every tab request from the parent (see App). */
  tabRequest?: number;
}

const APPLICATION_STATUS_LABEL: Record<Application['status'], string> = {
  pending: 'قيد المراجعة',
  accepted: 'تم القبول',
  interview_scheduled: 'تم طلب التواصل المباشر',
  declined: 'لم يتم القبول',
};

export const ImamPortal: React.FC<ImamPortalProps> = ({
  currentRole,
  myImam,
  mosques,
  applications,
  onOpenAuthModal,
  onCreateOrEditMyProfile,
  onViewImamFull,
  onDeleteImam,
  onOpenMosqueAdd,
  onUpdateImamStatus,
  onSaveQuickRamadan,
  onApplyToMosque,
  onReportMosque,
  onViewMosque,
  canSeeMosqueContacts,
  onToast,
  inbox,
  initialTab = 'mosque_ads',
  onTabChange,
  tabRequest = 0,
}) => {
  const isImam = currentRole === 'imam';
  const isLoggedIn = currentRole !== 'visitor';
  // Own recitation sample, to listen to it before replacing it.
  const { audio: myRecitation } = useRecitationAudio(myImam?.id, isImam && !!myImam?.recitationMeta, myImam?.recitationMeta?.createdAt);

  const [activeTab, setActiveTab] = useState<Tab>(isImam ? initialTab : 'mosque_ads');
  const [countryFilter, setCountryFilter] = useState('all');

  useEffect(() => {
    setActiveTab(isImam ? initialTab : 'mosque_ads');
  }, [initialTab, tabRequest, isImam]);
  useEffect(() => {
    onTabChange?.(activeTab);
  }, [activeTab, onTabChange]);

  const [quickRamadanNote, setQuickRamadanNote] = useState(myImam?.ramadanNote || '');
  const [quickAfterDate, setQuickAfterDate] = useState(myImam?.availableAfterDate || '');

  useEffect(() => {
    setQuickRamadanNote(myImam?.ramadanNote || '');
    setQuickAfterDate(myImam?.availableAfterDate || '');
  }, [myImam?.id, myImam?.ramadanNote, myImam?.availableAfterDate]);

  const activeMosques = mosques.filter((m) => m.activeState !== 'closed');
  // Countries come from the data instead of a hard-coded list.
  const countries = useMemo(
    () => Array.from(new Set(activeMosques.map((m) => m.country.trim()).filter(Boolean))).sort(),
    [activeMosques]
  );
  const filteredMosques = activeMosques.filter((m) => countryFilter === 'all' || m.country.trim() === countryFilter);

  const myApplications = applications; // already limited to this imam by the query
  const unreadForMe = inbox.messages.filter((m) => !m.isRead && m.receiverUid === inbox.currentUid).length;
  const [composeRequest, setComposeRequest] = useState<{ type: 'admin'; id: string; seq: number } | null>(null);
  const writeToAdmin = () => {
    setActiveTab('inbox');
    setComposeRequest({ type: 'admin', id: 'admin', seq: Date.now() });
  };

  const tabClass = (tab: Tab) => bannerTab(activeTab === 'mosque_ads' ? 'mosques' : 'account', activeTab === tab);

  return (
    <section className="flex-1 py-6 sm:py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-6">
      <PageBanner
        {...(activeTab === 'mosque_ads'
          ? { tone: 'mosques' as const, title: t('إعلانات المساجد'), count: activeMosques.length, subtitle: t('المساجد والجمعيات التي تبحث عن إمام — تقدّم إليها'), icon: <MosqueIcon /> }
          : { tone: 'account' as const, title: t('حسابي'), subtitle: t('ملفك كإمام، وطلباتك، ورسائلك'), icon: <UserRound /> })}
      >
          {(currentRole === 'mosque' || currentRole === 'admin' || currentRole === 'visitor') && (
            <button
              onClick={onOpenMosqueAdd}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[11px] sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2.5 rounded-full shadow transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>{t('إضافة إعلان مسجد')}</span>
            </button>
          )}

          {isImam && (
            <>
              <button onClick={() => setActiveTab('mosque_ads')} className={tabClass('mosque_ads')}>
                {t('إعلانات المساجد')}
              </button>
              <button onClick={() => setActiveTab('manage')} className={tabClass('manage')}>
                {t('ملفي الشخصي كإمام')}
              </button>
              <button onClick={() => setActiveTab('applications')} className={tabClass('applications')}>
                {t('طلباتي ({n})', { n: myApplications.length })}
              </button>
              <button onClick={() => setActiveTab('inbox')} className={`${tabClass('inbox')} flex items-center gap-1.5`}>
                <span>{t('علبة الرسائل')}</span>
                {unreadForMe > 0 && (
                  <span className="bg-red-500 text-white text-xs px-1.5 rounded-full font-black">{unreadForMe}</span>
                )}
              </button>
              <button onClick={writeToAdmin} className={`${tabClass('none' as Tab)} flex items-center gap-1.5`}>
                <MessageSquarePlus className="w-4 h-4" />
                <span>{t('مراسلة الإدارة')}</span>
              </button>
            </>
          )}
      </PageBanner>

      {isImam && <AdminContactNotice onWrite={writeToAdmin} />}

      {/* TAB: MY IMAM PROFILE */}
      {activeTab === 'manage' && isImam && !myImam && (
        <PublishCard
          state="none"
          title={t('انشر ملفك كإمام للمساجد')}
          text={t('أنشئ سيرتك (الرواية، الخبرات، الشهادات، عيّنة التلاوة) لتراها المساجد والجمعيات بعد مراجعة الإدارة، وتستطيع التقديم على إعلاناتها.')}
          action={{ label: t('إنشاء ملفي ونشره'), onClick: onCreateOrEditMyProfile }}
        />
      )}

      {activeTab === 'manage' && isImam && myImam && (
        <PublishCard
          state={myImam.availabilityState === 'paused' ? 'unpublished' : myImam.approvalStatus === 'approved' ? 'published' : myImam.approvalStatus === 'rejected' ? 'rejected' : 'pending'}
          title={myImam.availabilityState !== 'paused' && myImam.approvalStatus === 'approved' ? t('ملفك منشور للمساجد') : undefined}
          text={
            myImam.availabilityState === 'paused'
              ? t('ملفك محفوظ لكنه مخفي عن المساجد. اضغط «نشر ملفي» ليظهر من جديد.')
              : myImam.approvalStatus === 'approved'
              ? t('تراه المساجد والجمعيات في قائمة الأئمة المتاحين، ويمكنها التواصل معك.')
              : myImam.approvalStatus === 'rejected'
              ? t('راسل الإدارة لمعرفة السبب، ثم عدّل ملفك.')
              : t('سيظهر ملفك للمساجد فور موافقة الإدارة عليه.')
          }
          action={myImam.availabilityState === 'paused' ? { label: t('نشر ملفي للمساجد'), onClick: () => onUpdateImamStatus(myImam.id, 'available_now') } : undefined}
          secondary={myImam.availabilityState !== 'paused' ? { label: t('إيقاف النشر مؤقتاً'), onClick: () => onUpdateImamStatus(myImam.id, 'paused') } : undefined}
        />
      )}

      {activeTab === 'manage' && isImam && myImam && (
        <ProfileChecklist
          imam={myImam}
          onEdit={onCreateOrEditMyProfile}
          onRecitation={() => document.getElementById('my-recitation')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          onViewCv={() => onViewImamFull(myImam)}
        />
      )}

      {activeTab === 'manage' && isImam && myImam && (
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-8 shadow-2xs space-y-6">
          <div className="flex flex-wrap justify-between items-center gap-4 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-black text-slate-900">{t('ملفي الشخصي كإمام ({name})', { name: myImam.name })}</h3>
              <p className="text-xs text-slate-500">{t('تحكم في بياناتك وسيرتك الذاتية وحالة تفرغك أمام المساجد')}</p>
            </div>
          </div>

          <div className="bg-slate-900 text-white p-6 rounded-2xl flex flex-wrap justify-between items-start gap-6">
            <div className="flex items-start gap-4">
              <img
                src={getSafeImamAvatar(myImam.photo)}
                alt={myImam.name}
                className="w-20 h-20 rounded-2xl object-cover border-2 border-emerald-400"
              />
              <div className="space-y-1.5">
                <h4 className="font-black text-xl text-white font-amiri">{myImam.name}</h4>
                <p className="text-xs text-slate-300">
                  {myImam.country} · {t('العمر: {n} سنة', { n: myImam.age })} · {t('الرواية:')} {t(myImam.riwaya)}
                </p>
                <p className="text-xs text-emerald-300">{myImam.degree}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={onCreateOrEditMyProfile}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{t('تعديل بيانات ملفي')}</span>
              </button>
              <button
                onClick={() => onViewImamFull(myImam)}
                className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{t('معاينة الملف')}</span>
              </button>
            </div>
          </div>

          {myImam.availabilityState !== 'paused' && (
            <div className="space-y-2">
              <p className="text-sm font-black text-slate-800">{t('حالة التفرغ التي تراها المساجد:')}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                {(
                  [
                    ['available_now', t('متاح حالياً'), t('للإمامة الدائمة أو لرمضان'), 'border-emerald-600 bg-emerald-50 text-emerald-950'],
                    ['ramadan_only', t('متاح لرمضان فقط'), t('صلاة التراويح وشهر رمضان'), 'border-sky-600 bg-sky-50 text-sky-950'],
                    ['busy_ramadan', t('ملتزم في رمضان ومتاح بعده'), t('للتعاقد الرسمي بعد العيد'), 'border-amber-500 bg-amber-50 text-amber-950'],
                  ] as [AvailabilityState, string, string, string][]
                ).map(([state, title, hint, activeCls]) => (
                  <button
                    key={state}
                    onClick={() => onUpdateImamStatus(myImam.id, state)}
                    aria-pressed={myImam.availabilityState === state}
                    className={`p-4 rounded-2xl border-2 text-start transition cursor-pointer ${
                      myImam.availabilityState === state ? `${activeCls} font-black` : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="text-sm font-black mb-1">{myImam.availabilityState === state ? '✓ ' : ''}{title}</div>
                    <p className="text-xs text-slate-500">{hint}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {myImam.availabilityState === 'busy_ramadan' && (
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl grid grid-cols-1 sm:grid-cols-12 gap-3 items-center text-xs">
              <input
                type="text"
                maxLength={300}
                value={quickRamadanNote}
                onChange={(e) => setQuickRamadanNote(e.target.value)}
                placeholder={t('أين أنت ملتزم في رمضان؟')}
                aria-label={t('مكان الالتزام في رمضان')}
                className="sm:col-span-5 border border-amber-300 rounded-xl px-3 py-2 bg-white"
              />
              <input
                type="text"
                maxLength={100}
                value={quickAfterDate}
                onChange={(e) => setQuickAfterDate(e.target.value)}
                placeholder={t('تاريخ التفرغ بعد رمضان')}
                aria-label={t('تاريخ التفرغ بعد رمضان')}
                className="sm:col-span-4 border border-amber-300 rounded-xl px-3 py-2 bg-white"
              />
              <button
                onClick={() => onSaveQuickRamadan(myImam.id, quickRamadanNote, quickAfterDate)}
                className="sm:col-span-3 bg-amber-500 text-slate-950 font-black py-2 px-4 rounded-xl cursor-pointer"
              >
                {t('حفظ التفاصيل')}
              </button>
            </div>
          )}
          <div className="pt-3 border-t border-slate-100 flex justify-end">
            <button onClick={() => onDeleteImam(myImam)} className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 hover:underline cursor-pointer">
              <Trash2 className="w-3.5 h-3.5" /> {t('حذف ملفي نهائياً')}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'manage' && isImam && myImam && (
        <div id="my-recitation" className="scroll-mt-24">
          <RecitationManager
            imam={myImam}
            currentAudio={myRecitation}
            onSaved={(m) => onToast(m)}
            onError={(m) => onToast(m, 'error')}
          />
        </div>
      )}

      {/* TAB: AVAILABLE MOSQUES */}
      {activeTab === 'mosque_ads' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 p-4 rounded-2xl flex flex-wrap justify-between items-center gap-3 text-xs">
            <span className="font-bold text-slate-700">{t('المساجد المتاحة حالياً للتقديم ({n})', { n: filteredMosques.length })}</span>
            <label className="flex items-center gap-2">
              <span className="font-bold text-slate-600">{t('الدولة:')}</span>
              <select
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                className="border border-slate-300 rounded-xl px-3 py-1.5 bg-white font-bold text-slate-800"
              >
                <option value="all">{t('جميع الدول ({n})', { n: activeMosques.length })}</option>
                {countries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {filteredMosques.length === 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-xs text-slate-500">
              {activeMosques.length === 0
                ? t('لا توجد إعلانات مساجد منشورة بعد. إن كنت تمثّل مسجداً، انشر أول إعلان.')
                : t('لا توجد إعلانات في هذه الدولة حالياً.')}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredMosques.map((m) => {
              const alreadyApplied = myApplications.some((app) => app.mosqueId === m.id);
              return (
                <MosqueMiniCard
                  key={m.id}
                  mosque={m}
                  onOpen={() => onViewMosque(m)}
                  onReport={() => onReportMosque(m)}
                  apply={
                    isImam
                      ? { label: alreadyApplied ? t('تم التقديم') : t('التقديم'), done: alreadyApplied, onClick: () => onApplyToMosque(m) }
                      : currentRole === 'visitor'
                      ? { label: t('سجّل دخولك للتقديم'), done: false, onClick: onOpenAuthModal }
                      : undefined
                  }
                  contactBlock={
                    <ContactBlock
                      kind="mosque"
                      id={m.id}
                      canView={canSeeMosqueContacts}
                      lockedText={
                        isLoggedIn
                          ? t('بيانات تواصل المسجد تظهر للأئمة الذين اعتمدت الإدارة ملفاتهم')
                          : t('سجّل دخولك كإمام لإظهار بيانات تواصل المسجد')
                      }
                      onLockedClick={isLoggedIn ? undefined : onOpenAuthModal}
                    />
                  }
                />
              );
            })}
          </div>
        </div>
      )}

      {/* TAB: MY APPLICATIONS */}
      {activeTab === 'applications' && isImam && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-black text-slate-900">{t('طلبات الترشح المرسلة ({n})', { n: myApplications.length })}</h3>
          {myApplications.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">{t('لم ترسل أي طلبات ترشح بعد.')}</p>
          ) : (
            <div className="space-y-3">
              {myApplications.map((app) => (
                <div
                  key={app.id}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex justify-between items-center text-xs"
                >
                  <div>
                    <h4 className="font-bold text-slate-900">{app.mosqueName}</h4>
                    <p className="text-slate-500 text-xs">{formatDate(app.appliedAt)}</p>
                  </div>
                  <span className="text-emerald-800 font-bold text-xs">{t(APPLICATION_STATUS_LABEL[app.status])}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: INBOX */}
      {activeTab === 'inbox' && isImam && <InboxCenter currentRole="imam" {...inbox} composeRequest={composeRequest} onComposeOpened={() => setComposeRequest(null)} />}
    </section>
  );
};

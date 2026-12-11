import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, ChevronDown, Lightbulb, MessageSquarePlus, Quote } from 'lucide-react';
import { t } from '../i18n';
import { MosqueIcon } from './MosqueIcon';

/*
 * «دليل الاستعمال» (#/guide/imam, #/guide/mosque, #/guide/faq): the platform step by step, each step with a
 * screenshot (public/guide/*.webp, taken from the Arabic interface with fictional imams and mosques) and, where it
 * helps, an example to copy. Linked from the menu, the footer, the welcome tour and the welcome messages
 * (scripts/welcome-new-members.mjs). The steps are built inside functions so t() runs in the current language.
 */

export type GuideTab = 'imam' | 'mosque' | 'faq';

interface Step {
  id: string;
  title: string;
  text: string;
  points: string[];
  example?: { label: string; text: string };
  tip?: string;
  images: string[];
}

const img = (f: string) => `${import.meta.env.BASE_URL}guide/${f}.webp`;

const imamSteps = (): Step[] => [
  {
    id: 'account',
    title: t('إنشاء الحساب'),
    text: t('اضغط «تسجيل الدخول» أعلى الصفحة، وادخل بحساب Google أو بالبريد الإلكتروني أو برقم الهاتف، ثم اختر «أنا إمام / قارئ».'),
    points: [
      t('الاسم الذي تكتبه هنا يظهر في حسابك ورسائلك.'),
      t('نوع الحساب (إمام أو مسجد) لا يمكن تغييره لاحقاً، فاختره بعناية.'),
      t('التسجيل والاستعمال مجانيان بالكامل.'),
    ],
    images: ['role'],
  },
  {
    id: 'start',
    title: t('إنشاء ملفك كإمام'),
    text: t('من «حسابي ← ملفي الشخصي كإمام» اضغط «إنشاء ملفي ونشره». يفتح نموذج من عدة أقسام نشرحها في الخطوات التالية.'),
    points: [
      t('الحقول التي عليها نجمة (*) إلزامية، والباقي اختياري لكنه يقوّي ملفك.'),
      t('املأ ما تستطيع الآن، ويمكنك التعديل في أي وقت من «تعديل بيانات ملفي».'),
    ],
    images: ['imam-start'],
  },
  {
    id: 'personal',
    title: t('المعلومات الشخصية والإقامة'),
    text: t('اكتب اسمك كما تحب أن تراه المساجد، وعمرك وجنسيتك ومكان إقامتك الحالي.'),
    points: [
      t('مكان الإقامة: المدينة ثم البلد.'),
      t('حدّد هل أنت مقيم في أوروبا، وهل لديك تأشيرة شنغن أو إقامة أوروبية، فهذا أول ما تسأل عنه المساجد.'),
      t('إن كانت لديك تأشيرة فاذكر نوعها وتاريخ انتهائها في «توضيح حالة التأشيرة».'),
    ],
    example: { label: t('مثال'), text: t('الاسم: الشيخ عبد الرحمن الأنصاري — الإقامة: كولونيا، ألمانيا — التأشيرة: تأشيرة شنغن صالحة حتى مارس 2027') },
    images: ['imam-personal'],
  },
  {
    id: 'availability',
    title: t('حالة التفرغ والصفة'),
    text: t('أخبر المساجد متى تكون متاحاً، وبأي صفة تخدم المسجد.'),
    points: [
      t('«متاح حالياً»: للإمامة الدائمة أو لرمضان.'),
      t('«متاح لرمضان فقط»: إن كنت تبحث عن صلاة التراويح وحدها.'),
      t('«ملتزم في رمضان، ومتاح للتعاقد بعده»: إن كنت مرتبطاً هذا الرمضان.'),
      t('الصفة: إمام وخطيب، أو خطيب فقط، أو محفّظ… ويمكن اختيار أكثر من صفة.'),
    ],
    tip: t('حدّث حالتك كلما تغيّرت، حتى لا تتواصل معك المساجد وأنت غير متاح.'),
    images: ['imam-availability'],
  },
  {
    id: 'certificates',
    title: t('الشواهد والإجازات والرواية'),
    text: t('اذكر مؤهلك العلمي الرئيسي والرواية التي تتقنها، ثم أضف كل شهادة أو إجازة في سطر مستقل.'),
    points: [
      t('لكل شهادة: اسمها، والجهة المانحة أو الشيخ، والسنة.'),
      t('يمكنك إرفاق صور الشهادات، وتراها الإدارة فقط للتحقق.'),
    ],
    example: { label: t('مثال'), text: t('إجازة برواية ورش عن نافع بالسند المتصل — معهد الإمام نافع، مكناس — 2012') },
    images: ['imam-certificates'],
  },
  {
    id: 'contact',
    title: t('الصورة وبيانات التواصل'),
    text: t('أضف صورة شخصية واضحة، ورقم هاتفك وواتساب وبريدك الإلكتروني.'),
    points: [
      t('اختر صورة حقيقية واضحة بلباس لائق؛ فالملف بصورة يلفت انتباه المساجد أكثر.'),
      t('اختر الدولة من القائمة ثم اكتب الرقم، فيُحفظ بالمفتاح الدولي.'),
      t('بيانات تواصلك محمية: لا تراها إلا المساجد التي وثّقتها الإدارة، ولا تظهر للزوار.'),
    ],
    images: ['imam-contact'],
  },
  {
    id: 'bio',
    title: t('النبذة والسيرة الذاتية'),
    text: t('اكتب نبذة قصيرة من ثلاثة إلى خمسة أسطر: خبرتك، وما تتقنه، وما تقدّمه للمسجد.'),
    points: [
      t('أضف خبراتك: أين أممت أو خطبت أو حفّظت القرآن، ومن أي سنة إلى أي سنة.'),
      t('يمكنك إضافة رابط فيديو على يوتيوب لتلاوتك أو خطبتك.'),
    ],
    example: {
      label: t('مثال على نبذة'),
      text: t('إمام وخطيب منذ أكثر من عشر سنوات، حافظ لكتاب الله برواية ورش، أدرّس التجويد للكبار والصغار، وأحرص على خطبة واضحة قريبة من واقع المسلمين في أوروبا.'),
    },
    images: ['imam-bio'],
  },
  {
    id: 'recitation',
    title: t('عيّنة التلاوة'),
    text: t('في «ملفي الشخصي كإمام» قسم «عيّنة التلاوة»: اضغط «تسجيل جديد» وسجّل من هاتفك مباشرة، أو ارفع ملفاً صوتياً.'),
    points: [
      t('المدة القصوى 60 ثانية.'),
      t('اختر ما تتلوه (الفاتحة، سورة قصيرة، مقطع…) وعنواناً له.'),
      t('اختر من يستطيع السماع: كل زوار المنصة، أو المساجد الموثقة فقط.'),
    ],
    tip: t('سجّل في مكان هادئ، واجعل الهاتف على بُعد شبر من فمك، واختر مقطعاً تتقنه مثل الفاتحة أو أواخر سورة البقرة.'),
    images: ['imam-recitation'],
  },
  {
    id: 'checklist',
    title: t('المراجعة وقائمة «أكمل ملفك»'),
    text: t('بعد الحفظ تراجع الإدارة ملفك، ثم يظهر للمساجد في «الأئمة المتاحون».'),
    points: [
      t('في «ملفي الشخصي كإمام» تجد نسبة اكتمال ملفك وما ينقصه.'),
      t('زر «أضف» بجانب كل عنصر ناقص يأخذك إليه مباشرة.'),
      t('يمكنك «إيقاف النشر مؤقتاً» متى شئت، ثم إعادة النشر.'),
    ],
    images: ['imam-checklist'],
  },
  {
    id: 'cv',
    title: t('سيرتك الذاتية صورةً أو PDF'),
    text: t('افتح ملفك، ثم استعمل الأزرار في أعلاه: نسخ الرابط، تحميل كصورة، تحميل PDF، أو المشاركة على واتساب.'),
    points: [
      t('السيرة مصمّمة بشكل احترافي، ويمكنك نشرها على وسائل التواصل أو إرسالها للمساجد.'),
      t('في السيرة رمز QR يفتح ملفك الكامل على المنصة.'),
    ],
    images: ['imam-cv'],
  },
  {
    id: 'ads',
    title: t('إعلانات المساجد والتقديم'),
    text: t('في «إعلانات المساجد» ترى ما تحتاجه كل مسجد: نوع الإمامة، والرواية المطلوبة، والسكن، والمقابل. اضغط «التقديم» واكتب رسالة قصيرة، فيصل ملفك كاملاً إلى لجنة المسجد.'),
    points: [
      t('اقرأ الإعلان كاملاً وشروطه قبل التقديم.'),
      t('بيانات تواصل المساجد تظهر لك بعد موافقة الإدارة على ملفك.'),
    ],
    example: {
      label: t('مثال على رسالة التقديم'),
      text: t('السلام عليكم ورحمة الله، أنا إمام وخطيب مقيم في ألمانيا، أحفظ القرآن برواية ورش وحفص، وأخطب بالعربية والألمانية. يسعدني أن أخدم مسجدكم في خطبة الجمعة، وسيرتي وتلاوتي في ملفي.'),
    },
    images: ['imam-ads', 'imam-apply'],
  },
  {
    id: 'messages',
    title: t('طلباتي والرسائل والمقابلات'),
    text: t('تتابع طلباتك وحالتها في «طلباتي». وعندما يطلب مسجد التواصل معك يصلك الموعد ووسيلة التواصل في «علبة الرسائل».'),
    points: [
      t('يظهر رقم أحمر على «حسابي» عند وصول رسالة جديدة.'),
      t('يمكنك الرد مباشرة من داخل المنصة.'),
      t('ولأي سؤال أو مشكلة اضغط «مراسلة الإدارة».'),
    ],
    images: ['imam-applications', 'imam-inbox'],
  },
];

const mosqueSteps = (): Step[] => [
  {
    id: 'account',
    title: t('إنشاء الحساب'),
    text: t('اضغطوا «تسجيل الدخول» أعلى الصفحة، وادخلوا بحساب Google أو بالبريد الإلكتروني أو برقم الهاتف، ثم اختاروا «نحن جمعية / مسجد».'),
    points: [
      t('نوع الحساب (إمام أو مسجد) لا يمكن تغييره لاحقاً.'),
      t('يمكن لحساب واحد أن ينشر إعلانات لأكثر من مسجد.'),
    ],
    images: ['role'],
  },
  {
    id: 'info',
    title: t('نشر إعلان المسجد: المعلومات'),
    text: t('من «حسابي ← إعلاناتي» اضغطوا «إضافة إعلان جديد»، واكتبوا اسم المسجد، والاسم القانوني للجمعية، والدولة والمدينة والعنوان.'),
    points: [
      t('صورة المسجد اختيارية، لكنها تجعل الإعلان أوضح وأكثر ثقة.'),
      t('اسم المسؤول ورقم الهاتف أو واتساب والبريد: لا يراها إلا الأئمة الذين وافقت الإدارة على ملفاتهم.'),
    ],
    images: ['mosque-info'],
  },
  {
    id: 'need',
    title: t('نوع الاحتياج والرواية'),
    text: t('حدّدوا ما تبحثون عنه بالضبط، فهو أول ما يقرؤه الإمام.'),
    points: [
      t('نوع الاحتياج: إمام دائم، أو إمام لصلاة التراويح، أو خطيب جمعة…'),
      t('الرواية القرآنية المطلوبة.'),
      t('حالة الإعلان: نشط يستقبل الطلبات، أو مغلق.'),
    ],
    images: ['mosque-need'],
  },
  {
    id: 'conditions',
    title: t('الشروط والتفاصيل والمزايا'),
    text: t('اختاروا الشروط الواجب توفرها في الإمام، واذكروا الراتب والمزايا والسكن بوضوح.'),
    points: [
      t('الإعلان الواضح في المقابل والسكن يجذب الأئمة الجادّين ويوفّر عليكم الأسئلة.'),
      t('اكتبوا في التفاصيل ما يميّز مسجدكم والمهام المطلوبة من الإمام.'),
    ],
    example: {
      label: t('مثال على تفاصيل الإعلان'),
      text: t('مسجد يتسع لـ 600 مصلٍّ في وسط دوسلدورف. نبحث عن إمام حافظ برواية ورش لصلاة التراويح وقيام الليل في رمضان، مع درس قصير بعد العصر. يوفر المسجد السكن وتذكرة السفر ومكافأة مجزية.'),
    },
    images: ['mosque-conditions'],
  },
  {
    id: 'review',
    title: t('المراجعة وتوثيق الحساب'),
    text: t('تراجع الإدارة الإعلان قبل نشره، ثم يظهر عليه «معتمد ومنشور».'),
    points: [
      t('بعد أول موافقة يصبح حسابكم «مسجداً موثّقاً»، فتظهر لكم أرقام الأئمة وبريدهم.'),
      t('من «إعلاناتي» تعدّلون الإعلان، وترون عدد الأئمة المتقدمين إليه.'),
      t('عندما تجدون إماماً أغلقوا الإعلان حتى لا تصلكم طلبات جديدة.'),
    ],
    images: ['mosque-ads'],
  },
  {
    id: 'browse',
    title: t('تصفّح الأئمة والبحث المتقدم'),
    text: t('في «الأئمة المتاحون» تجدون الأئمة الذين وافقت عليهم الإدارة. ابحثوا بالاسم أو الجنسية أو المدينة.'),
    points: [
      t('«بحث متقدم»: حسب حالة التفرغ، والتأشيرة، والرواية، والدولة، والمدينة.'),
      t('غيّروا طريقة العرض: بطاقات كبيرة أو متوسطة أو قائمة.'),
      t('شارة «عيّنة تلاوة» تعني أن الإمام أضاف تسجيلاً لتلاوته.'),
    ],
    images: ['mosque-imams', 'mosque-filters'],
  },
  {
    id: 'profile',
    title: t('ملف الإمام وتلاوته'),
    text: t('اضغطوا على بطاقة الإمام لفتح ملفه الكامل: معلوماته، ومؤهلاته، وشواهده، وخبراته، ونبذته.'),
    points: [
      t('استمعوا لعيّنة التلاوة قبل الاختيار.'),
      t('بيانات التواصل تظهر للحسابات الموثقة، ويمكنكم تحميل سيرته صورةً أو PDF.'),
      t('زر «إرسال طلب تواصل للشيخ» يرسل إليه موعداً ووسيلة تواصل.'),
    ],
    images: ['mosque-imam', 'mosque-imam-cv'],
  },
  {
    id: 'applications',
    title: t('طلبات الترشيح'),
    text: t('كل إمام يتقدم لإعلانكم يظهر في «طلبات الترشيح» مع رسالته.'),
    points: [
      t('غيّروا حالة كل طلب لتنظيم المتابعة.'),
      t('«عرض الملف» يفتح ملف الإمام الكامل.'),
      t('«تواصل مباشر» لتحديد موعد للتواصل أو المقابلة.'),
    ],
    images: ['mosque-applications'],
  },
  {
    id: 'contact',
    title: t('طلب التواصل والمقابلة'),
    text: t('حدّدوا التاريخ والتوقيت ووسيلة التواصل (واتساب، هاتف، بريد) والرقم الذي سيتواصل عليه الإمام، وأضيفوا رسالة قصيرة.'),
    points: [t('تصل الرسالة إلى علبة رسائل الإمام، ويمكنه الرد عليكم من المنصة.')],
    example: {
      label: t('مثال على رسالة للإمام'),
      text: t('السلام عليكم شيخنا الكريم، اطّلعنا على ملفكم واستمعنا لتلاوتكم، ونودّ إجراء مقابلة قصيرة عبر الهاتف يوم السبت بعد صلاة العصر، فهل يناسبكم ذلك؟'),
    },
    images: ['mosque-contact'],
  },
];

const faq = (): [string, string][] => [
  [t('لماذا لا يظهر ملفي أو إعلاني بعد؟'), t('لأن الإدارة تراجع كل ملف وإعلان قبل نشره، حفاظاً على جودة المنصة وثقة مستعمليها. تابع حالته في «حسابي»، وإن تأخّر فراسل الإدارة.')],
  [t('من يرى رقم هاتفي وبريدي؟'), t('بيانات تواصل الإمام لا تراها إلا المساجد التي وثّقتها الإدارة. وبيانات تواصل المسجد لا يراها إلا الأئمة الذين وافقت الإدارة على ملفاتهم. ولا يرى الزوار أياً منها.')],
  [t('هل المنصة مجانية؟'), t('نعم، التسجيل ونشر الملفات والإعلانات والتواصل مجاني للأئمة والمساجد.')],
  [t('هل تساعد المنصة في التأشيرة أو العقد؟'), t('لا. المنصة بوابة تواصل بين الأئمة والمساجد، وليست وكالة توظيف ولا جهة هجرة؛ والاتفاق والإجراءات الرسمية مسؤولية الطرفين.')],
  [t('كيف أغيّر لغة الموقع؟'), t('من زر اللغة أعلى الصفحة (أو من القائمة على الهاتف): العربية، الإنجليزية، الفرنسية، الألمانية، التركية.')],
  [t('هل يمكنني تثبيت المنصة كتطبيق على هاتفي؟'), t('نعم، من القائمة اختر «ثبّت التطبيق على هاتفك» واتبع الخطوات.')],
  [t('كيف أحذف حسابي؟'), t('من «حسابي» اختر «حذف حسابي وبياناتي». يمكنك استرجاعه خلال أسبوع، ثم يُحذف نهائياً.')],
  [t('واجهتني مشكلة أو لدي اقتراح'), t('اضغط «مراسلة الإدارة» من حسابك أو من أسفل الصفحة، ويصلك الرد في علبة رسائلك.')],
];

const StepCard: React.FC<{ step: Step; n: number }> = ({ step, n }) => (
  <article id={`guide-${step.id}`} className="scroll-mt-24 bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 grid md:grid-cols-[1fr_auto] gap-6 items-start">
    <div className="space-y-3 text-slate-700 leading-relaxed min-w-0">
      <h3 className="text-xl font-black text-slate-900 flex items-center gap-3">
        <span className="w-9 h-9 shrink-0 rounded-xl bg-emerald-700 text-white flex items-center justify-center text-base">{n}</span>
        <span>{step.title}</span>
      </h3>
      <p>{step.text}</p>
      <ul className="space-y-1.5">
        {step.points.map((p) => (
          <li key={p} className="flex gap-2 text-sm">
            <span className="mt-2 w-1.5 h-1.5 shrink-0 rounded-full bg-amber-500" />
            <span>{p}</span>
          </li>
        ))}
      </ul>
      {step.example && (
        <figure className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-1.5">
          <figcaption className="text-xs font-black text-amber-800 flex items-center gap-1.5">
            <Quote className="w-3.5 h-3.5" />
            {step.example.label}
          </figcaption>
          <p className="text-sm text-amber-950">{step.example.text}</p>
        </figure>
      )}
      {step.tip && (
        <p className="bg-sky-50 border border-sky-200 rounded-2xl p-3 text-sm text-sky-950 flex gap-2">
          <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-sky-700" />
          <span>
            <b>{t('نصيحة')}: </b>
            {step.tip}
          </span>
        </p>
      )}
    </div>
    <div className="flex gap-3 justify-center">
      {step.images.map((f) => (
        <a key={f} href={img(f)} target="_blank" rel="noopener noreferrer" title={t('تكبير الصورة')}
          className={step.images.length === 1 ? 'w-[70%] max-w-[260px] md:w-[260px]' : 'w-[46%] max-w-[230px] md:w-[230px]'}>
          <img
            src={img(f)}
            alt={step.title}
            loading="lazy"
            width={300}
            height={600}
            className="w-full h-auto rounded-[1.6rem] border-[6px] border-slate-900 shadow-xl bg-slate-900 hover:scale-[1.02] transition"
          />
        </a>
      ))}
    </div>
  </article>
);

export const GuidePage: React.FC<{
  tab?: GuideTab;
  onBack: () => void;
  onOpenContact: () => void;
  /** Main next step for the tab: create the imam profile / publish a mosque ad. */
  onStartImam: () => void;
  onStartMosque: () => void;
}> = ({ tab: initialTab = 'imam', onBack, onOpenContact, onStartImam, onStartMosque }) => {
  const [tab, setTab] = useState<GuideTab>(initialTab);
  useEffect(() => setTab(initialTab), [initialTab]);

  const choose = (next: GuideTab) => {
    setTab(next);
    const h = `#/guide/${next}`;
    if (window.location.hash !== h) window.history.replaceState(null, '', h);
  };

  const steps = tab === 'imam' ? imamSteps() : tab === 'mosque' ? mosqueSteps() : [];
  const tabBtn = (id: GuideTab, label: React.ReactNode) => (
    <button
      type="button"
      onClick={() => choose(id)}
      aria-pressed={tab === id}
      className={`px-4 py-2.5 rounded-full text-sm font-black flex items-center gap-2 cursor-pointer transition ${
        tab === id ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white hover:bg-white/20'
      }`}
    >
      {label}
    </button>
  );

  return (
    <section className="flex-1 py-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full space-y-6">
      <button onClick={onBack} className="text-brass-300 hover:text-brass-200 font-bold text-xs flex items-center gap-1 cursor-pointer">
        <ArrowRight className="w-4 h-4" />
        <span>{t('العودة للرئيسية')}</span>
      </button>

      <header className="space-y-3 text-white">
        <p className="text-xs font-black text-amber-300 flex items-center gap-1.5">
          <BookOpen className="w-4 h-4" />
          {t('دليل الاستعمال')}
        </p>
        <h1 className="text-3xl sm:text-4xl font-black font-amiri">{t('كيف تستعمل منصة أئمة، خطوة بخطوة')}</h1>
        <p className="text-white/75 text-sm">{t('اختر ما يناسبك: دليل الأئمة والقرّاء، أو دليل المساجد والجمعيات. لكل خطوة شرح وصورة، ومثال حين يفيد.')}</p>
        <div className="flex flex-wrap gap-2 pt-1" role="group" aria-label={t('دليل الاستعمال')}>
          {tabBtn('imam', t('للأئمة والقرّاء'))}
          {tabBtn('mosque', <><MosqueIcon className="w-4 h-4" />{t('للمساجد والجمعيات')}</>)}
          {tabBtn('faq', t('أسئلة شائعة'))}
        </div>
      </header>

      {steps.length > 0 && (
        <nav aria-label={t('محتويات الدليل')} className="flex flex-wrap gap-2">
          {steps.map((s, i) => (
            <a key={s.id} href={`#guide-${s.id}`}
              onClick={(e) => { e.preventDefault(); document.getElementById(`guide-${s.id}`)?.scrollIntoView({ behavior: 'smooth' }); }}
              className="text-xs font-bold text-white/85 bg-white/10 hover:bg-white/20 rounded-full px-3 py-1.5">
              {i + 1}. {s.title}
            </a>
          ))}
        </nav>
      )}

      {steps.map((s, i) => <StepCard key={`${tab}-${s.id}`} step={s} n={i + 1} />)}

      {steps.length > 0 && (
        <p className="text-xs text-white/55 text-center">{t('الصور من الواجهة العربية، والأسماء والمساجد فيها افتراضية للتوضيح.')}</p>
      )}

      {tab === 'faq' && (
        <div className="space-y-3">
          {faq().map(([q, a]) => (
            <details key={q} className="group bg-white border border-slate-200 rounded-2xl p-4 open:shadow-sm">
              <summary className="font-black text-slate-900 cursor-pointer list-none flex items-center justify-between gap-3">
                <span>{q}</span>
                <ChevronDown className="w-4 h-4 shrink-0 transition group-open:rotate-180" />
              </summary>
              <p className="mt-2 text-sm text-slate-700 leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 bg-white/5 border border-white/15 rounded-3xl p-5">
        {tab !== 'faq' && (
          <button type="button" onClick={tab === 'imam' ? onStartImam : onStartMosque}
            className="px-5 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm cursor-pointer">
            {tab === 'imam' ? t('أنشئ ملفك الآن') : t('انشر إعلان مسجدك')}
          </button>
        )}
        <p className="flex-1 min-w-48 text-sm text-white/75">{t('لم تجد جواب سؤالك؟ راسل الإدارة ويصلك الرد في علبة رسائلك.')}</p>
        <button type="button" onClick={onOpenContact}
          className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-black flex items-center gap-1.5 cursor-pointer">
          <MessageSquarePlus className="w-4 h-4" />
          {t('راسل الإدارة')}
        </button>
      </div>
    </section>
  );
};

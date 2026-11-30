/**
 * «أخبار الأئمة»: short news items written by the platform from public sources.
 * Each one has its own page (#/news/<id>, open to visitors), a slide in the home carousel for SLIDE_DAYS after
 * its date, and a card in «ملتقى الأئمة». Pictures: the platform's own photos of imams and mosques (public/*.jpg);
 * photos of news sites are not copied here (their rights belong to them).
 * Newest first. Keep each item very short and always name the source.
 */

export interface NewsItem {
  id: string;
  /** ISO date of the event (YYYY-MM-DD). */
  date: string;
  /** Country / theme shown as a small label. */
  chip: string;
  title: string;
  /** One line for the slide and the cards. */
  summary: string;
  /** The article: two or three short paragraphs. */
  body: string[];
  image: string;
  source: { name: string; url: string };
}

/** How long a news item stays in the home carousel. */
export const SLIDE_DAYS = 30;

export const NEWS: NewsItem[] = [
  {
    id: 'egypt-nujaba-season-3',
    date: '2026-11-29',
    chip: 'مصر',
    title: 'الغربية تحصد لقب الموسم الثالث من «دوري الأئمة النجباء»',
    summary: 'اختتمت وزارة الأوقاف المصرية الموسم الثالث من المسابقة العلمية بين أئمتها، وتوّجت مديرية أوقاف الغربية بالمركز الأول.',
    body: [
      'شهد وزير الأوقاف المصري الدكتور أسامة الأزهري ختام الموسم الثالث من «دوري الأئمة النجباء» بمسجد مصر الكبير بالعاصمة الجديدة، بعد منافسة نهائية بين فرق مديريات القاهرة والشرقية والغربية.',
      'فازت مديرية أوقاف الغربية بالمركز الأول (453 درجة)، تلتها الشرقية (446)، ثم القاهرة (403). وتنافس الأئمة في 11 علماً من العلوم الشرعية والعربية والثقافية، وسلّم الوزير كأس الدوري للفريق الفائز.',
    ],
    image: 'hero-khateeb.jpg',
    source: { name: 'بوابة الأهرام', url: 'https://gate.ahram.org.eg/News/5993882.aspx' },
  },
  {
    id: 'egypt-postgraduate-imams',
    date: '2026-11-30',
    chip: 'مصر',
    title: 'برامج خاصة لتأهيل الأئمة من حملة الماجستير والدكتوراه',
    summary: 'أكدت وزارة الأوقاف المصرية أن تدريب الأئمة صار من محاور عملها الأساسية، مع برامج متخصصة لحملة الدراسات العليا.',
    body: [
      'قال المتحدث الرسمي باسم وزارة الأوقاف المصرية، الدكتور أسامة رسلان، إن تدريب الأئمة أصبح محوراً أساسياً في عمل الوزارة، وإن لديها برامج متخصصة لتأهيل الحاصلين على الماجستير والدكتوراه من أبنائها.',
      'وأضاف أن الوزارة توسّع نشاطها التوعوي ليشمل المدارس والجامعات عبر مبادرة «جسور»، ومحطات مترو الأنفاق بالتعاون مع وزارة النقل.',
    ],
    image: 'hero-community.jpg',
    source: {
      name: 'اليوم السابع',
      url: 'https://www.youm7.com/story/2026/11/30/%D9%85%D8%AA%D8%AD%D8%AF%D8%AB-%D8%A7%D9%84%D8%A3%D9%88%D9%82%D8%A7%D9%81-%D8%AA%D8%A3%D9%87%D9%8A%D9%84-%D8%A7%D9%84%D8%A3%D8%A6%D9%85%D8%A9-%D8%B1%D9%83%D9%8A%D8%B2%D8%A9-%D8%A3%D8%B3%D8%A7%D8%B3%D9%8A%D8%A9-%D9%84%D8%AA%D8%AC%D8%AF%D9%8A%D8%AF-%D8%A7%D9%84%D8%AE%D8%B7%D8%A7%D8%A8-%D8%A7%D9%84%D8%AF%D9%8A%D9%86%D9%8A/7638566',
    },
  },
  {
    id: 'japan-imams-course-2',
    date: '2026-11-29',
    chip: 'اليابان',
    title: 'دورة لتأهيل الأئمة والخطباء في طوكيو بمشاركة 70 داعية وداعية',
    summary: 'نظّمت وزارة الشؤون الإسلامية السعودية مع جمعية مسلمي اليابان الدورة العلمية الثانية لتأهيل الأئمة والخطباء.',
    body: [
      'أقامت وزارة الشؤون الإسلامية والدعوة والإرشاد السعودية، بالتعاون مع جمعية مسلمي اليابان، الدورة العلمية الثانية لتأهيل الأئمة والخطباء في اليابان، بمقر المدرسة الإسلامية الدولية «أوتسوكا» في طوكيو، بمشاركة 70 من الدعاة والداعيات.',
      'وتضمّن برنامج الدورة ثماني محاضرات علمية في موضوعات شرعية ودعوية، تهدف إلى رفع المستوى العلمي للمشاركين ومساعدتهم على أداء رسالتهم في مجتمع غير مسلم.',
    ],
    image: 'hero-tarawih.jpg',
    source: { name: 'وكالة الأنباء السعودية (واس)', url: 'https://twaslnews1.twaslnews.com/8567838/' },
  },
  {
    id: 'morocco-mosques-day-2026',
    date: '2026-11-12',
    chip: 'المغرب',
    title: 'المغرب يحتفل بـ«يوم المساجد» في دورته الثامنة عشرة',
    summary: 'نظّمت وزارة الأوقاف والشؤون الإسلامية المغربية حفل «يوم المساجد» السنوي بمعهد محمد السادس لتكوين الأئمة في الرباط.',
    body: [
      'نظّمت وزارة الأوقاف والشؤون الإسلامية المغربية يوم الخميس 12 نونبر 2026 حفلاً دينياً بمناسبة «يوم المساجد» في دورته الثامنة عشرة، بالمدرج الكبير لمعهد محمد السادس لتكوين الأئمة المرشدين والمرشدات بالرباط.',
      'ويُعدّ يوم المساجد مناسبة سنوية لعرض حصيلة العناية بالمساجد والقائمين عليها، وتكريم بناة المساجد خلال السنة والصنّاع التقليديين.',
    ],
    image: 'card-mosques.jpg',
    source: { name: 'وزارة الأوقاف والشؤون الإسلامية (المغرب)', url: 'https://www.habous.gov.ma/' },
  },
];

export const newsById = (id: string) => NEWS.find((n) => n.id === id);

/** Newest first. */
export const sortedNews = () => [...NEWS].sort((a, b) => b.date.localeCompare(a.date));

/** News still recent enough for the home carousel. */
export const recentNews = (now = new Date()) =>
  sortedNews().filter((n) => (now.getTime() - new Date(n.date).getTime()) / 86400000 <= SLIDE_DAYS);

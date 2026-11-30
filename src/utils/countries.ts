/**
 * Turns a nationality as the imam typed it («مصري», «Égyptienne», «Egyptian», «مصر»…) into one country name,
 * so the statistics count «Égyptien», «Égyptienne» and «مصري» as the same country: مصر.
 * Anything not recognised is kept as written.
 */

// Canonical Arabic name → the ways it is written (Arabic adjective forms, French m/f, English, German, Turkish…).
const COUNTRIES: Record<string, string[]> = {
  'مصر': ['مصر', 'مصري', 'مصريه', 'egypte', 'egyptien', 'egyptienne', 'egypt', 'egyptian', 'agypten', 'agyptisch', 'agypter', 'misir', 'misirli'],
  'المغرب': ['المغرب', 'مغرب', 'مغربي', 'مغربيه', 'maroc', 'marocain', 'marocaine', 'morocco', 'moroccan', 'marokko', 'marokkaner', 'marokkanisch', 'fas', 'fasli'],
  'الجزائر': ['الجزائر', 'جزائر', 'جزائري', 'جزائريه', 'algerie', 'algerien', 'algerienne', 'algeria', 'algerian', 'algerier', 'algerisch', 'cezayir', 'cezayirli'],
  'تونس': ['تونس', 'تونسي', 'تونسيه', 'tunisie', 'tunisien', 'tunisienne', 'tunisia', 'tunisian', 'tunesien', 'tunesier', 'tunesisch', 'tunus', 'tunuslu'],
  'ليبيا': ['ليبيا', 'ليبي', 'ليبيه', 'libye', 'libyen', 'libyenne', 'libya', 'libyan', 'libyer', 'libysch'],
  'موريتانيا': ['موريتانيا', 'موريتاني', 'موريتانيه', 'mauritanie', 'mauritanien', 'mauritanienne', 'mauritania', 'mauritanian', 'mauretanien'],
  'السودان': ['السودان', 'سودان', 'سوداني', 'سودانيه', 'soudan', 'soudanais', 'soudanaise', 'sudan', 'sudanese', 'sudanesisch'],
  'سوريا': ['سوريا', 'سوريه', 'سوري', 'syrie', 'syrien', 'syrienne', 'syria', 'syrian', 'syrer', 'syrisch', 'suriye', 'suriyeli'],
  'فلسطين': ['فلسطين', 'فلسطيني', 'فلسطينيه', 'palestine', 'palestinien', 'palestinienne', 'palestinian', 'palastina', 'palastinenser', 'filistin', 'filistinli'],
  'الأردن': ['الاردن', 'اردن', 'اردني', 'اردنيه', 'jordanie', 'jordanien', 'jordanienne', 'jordan', 'jordanian', 'urdun', 'urdunlu'],
  'لبنان': ['لبنان', 'لبناني', 'لبنانيه', 'liban', 'libanais', 'libanaise', 'lebanon', 'lebanese', 'libanon', 'libanese', 'lubnan'],
  'العراق': ['العراق', 'عراق', 'عراقي', 'عراقيه', 'irak', 'irakien', 'irakienne', 'iraq', 'iraqi', 'iraker', 'irakisch', 'irakli'],
  'السعودية': ['السعوديه', 'سعوديه', 'سعودي', 'المملكه العربيه السعوديه', 'arabie saoudite', 'saoudien', 'saoudienne', 'saudi arabia', 'saudi', 'saudi-arabien', 'suudi arabistan'],
  'اليمن': ['اليمن', 'يمن', 'يمني', 'يمنيه', 'yemen', 'yemenite', 'yemenite', 'yemeni', 'jemen', 'jemenitisch'],
  'تركيا': ['تركيا', 'تركي', 'تركيه', 'turquie', 'turc', 'turque', 'turkey', 'turkish', 'turkei', 'turke', 'turkisch', 'turkiye', 'turk'],
  'البوسنة والهرسك': ['البوسنه', 'البوسنه والهرسك', 'بوسني', 'بوسنيه', 'bosnie', 'bosniaque', 'bosnia', 'bosnian', 'bosnien', 'bosnier', 'bosna'],
  'ألبانيا': ['البانيا', 'الباني', 'البانيه', 'albanie', 'albanais', 'albanaise', 'albania', 'albanian', 'albanien', 'albaner', 'arnavutluk'],
  'كوسوفو': ['كوسوفو', 'كوسوفي', 'kosovo', 'kosovar', 'kosovare'],
  'باكستان': ['باكستان', 'باكستاني', 'pakistan', 'pakistanais', 'pakistanaise', 'pakistani', 'pakistaner'],
  'أفغانستان': ['افغانستان', 'افغاني', 'afghanistan', 'afghan', 'afghane', 'afghanisch'],
  'بنغلاديش': ['بنغلاديش', 'بنغالي', 'bangladesh', 'bangladais', 'bangladeshi', 'bangladesch'],
  'الهند': ['الهند', 'هندي', 'inde', 'indien', 'indienne', 'india', 'indian'],
  'إندونيسيا': ['اندونيسيا', 'اندونيسي', 'indonesie', 'indonesien', 'indonesienne', 'indonesia', 'indonesian'],
  'ماليزيا': ['ماليزيا', 'ماليزي', 'malaisie', 'malaisien', 'malaysia', 'malaysian'],
  'السنغال': ['السنغال', 'سنغالي', 'senegal', 'senegalais', 'senegalaise', 'senegalese'],
  'مالي': ['مالي', 'malien', 'malienne', 'malian'],
  'النيجر': ['النيجر', 'nigerien', 'nigerienne'],
  'نيجيريا': ['نيجيريا', 'نيجيري', 'nigeria', 'nigerian', 'nigerianer'],
  'الصومال': ['الصومال', 'صومالي', 'somalie', 'somalien', 'somalienne', 'somalia', 'somali'],
  'تشاد': ['تشاد', 'تشادي', 'tchad', 'tchadien', 'tchadienne', 'chad', 'chadian', 'tschad'],
  'غينيا': ['غينيا', 'غيني', 'guinee', 'guineen', 'guineenne', 'guinea', 'guinean'],
  'ساحل العاج': ['ساحل العاج', 'كوت ديفوار', 'cote divoire', 'ivoirien', 'ivoirienne', 'ivory coast', 'ivorian', 'elfenbeinkuste'],
  'الكويت': ['الكويت', 'كويتي', 'koweit', 'koweitien', 'kuwait', 'kuwaiti'],
  'الإمارات': ['الامارات', 'اماراتي', 'emirats arabes unis', 'emirati', 'uae', 'united arab emirates'],
  'قطر': ['قطر', 'قطري', 'qatar', 'qatari', 'katar'],
  'البحرين': ['البحرين', 'بحريني', 'bahrein', 'bahrain', 'bahraini'],
  'عُمان': ['عمان', 'عماني', 'oman', 'omanais', 'omani'],
  'إيران': ['ايران', 'ايراني', 'iran', 'iranien', 'iranienne', 'iranian', 'iraner'],
  'الشيشان': ['الشيشان', 'شيشاني', 'tchetchenie', 'tchetchene', 'chechnya', 'chechen', 'tschetschenien'],
  'روسيا': ['روسيا', 'روسي', 'russie', 'russe', 'russia', 'russian', 'russland', 'russe', 'rusya'],
  'ألمانيا': ['المانيا', 'الماني', 'المانيه', 'allemagne', 'allemand', 'allemande', 'germany', 'german', 'deutschland', 'deutsch', 'deutscher', 'deutsche', 'almanya', 'alman'],
  'فرنسا': ['فرنسا', 'فرنسي', 'فرنسيه', 'france', 'francais', 'francaise', 'french', 'frankreich', 'franzose', 'franzosisch', 'fransa', 'fransiz'],
  'بلجيكا': ['بلجيكا', 'بلجيكي', 'belgique', 'belge', 'belgium', 'belgian', 'belgien', 'belgier', 'belcika'],
  'هولندا': ['هولندا', 'هولندي', 'pays-bas', 'pays bas', 'neerlandais', 'neerlandaise', 'hollandais', 'netherlands', 'dutch', 'niederlande', 'niederlander', 'hollanda'],
  'إسبانيا': ['اسبانيا', 'اسباني', 'espagne', 'espagnol', 'espagnole', 'spain', 'spanish', 'spanien', 'spanier', 'ispanya'],
  'إيطاليا': ['ايطاليا', 'ايطالي', 'italie', 'italien', 'italienne', 'italy', 'italian', 'italiener', 'italya'],
  'المملكة المتحدة': ['المملكه المتحده', 'بريطانيا', 'بريطاني', 'انجلترا', 'royaume-uni', 'royaume uni', 'britannique', 'united kingdom', 'uk', 'british', 'england', 'grossbritannien', 'brite', 'ingiltere'],
  'سويسرا': ['سويسرا', 'سويسري', 'suisse', 'switzerland', 'swiss', 'schweiz', 'schweizer', 'isvicre'],
  'النمسا': ['النمسا', 'نمساوي', 'autriche', 'autrichien', 'autrichienne', 'austria', 'austrian', 'osterreich', 'osterreicher', 'avusturya'],
  'السويد': ['السويد', 'سويدي', 'suede', 'suedois', 'suedoise', 'sweden', 'swedish', 'schweden', 'isvec'],
  'الدنمارك': ['الدنمارك', 'دنماركي', 'danemark', 'danois', 'denmark', 'danish', 'danemark', 'danimarka'],
  'النرويج': ['النرويج', 'نرويجي', 'norvege', 'norvegien', 'norway', 'norwegian', 'norwegen', 'norvec'],
  'كندا': ['كندا', 'كندي', 'canada', 'canadien', 'canadienne', 'canadian', 'kanada'],
  'الولايات المتحدة': ['الولايات المتحده', 'امريكا', 'امريكي', 'etats-unis', 'etats unis', 'americain', 'americaine', 'usa', 'united states', 'american', 'usa', 'amerika', 'amerikaner'],
};

/** Lower case, no accents or Arabic diacritics, one spelling for alif / ta marbuta / ya. */
function simplify(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // Latin accents (É → E)
    .replace(/[ً-ْٰـ]/g, '') // Arabic diacritics and tatweel
    .toLowerCase()
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/['’`´]/g, '')
    .replace(/\b(الجنسيه|جنسيه|nationalite|nationality|staatsangehorigkeit)\b/g, '')
    .replace(/(الجنسيه|جنسيه)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const LOOKUP = new Map<string, string>();
for (const [country, names] of Object.entries(COUNTRIES)) {
  for (const n of [country, ...names]) LOOKUP.set(simplify(n), country);
}

export function normalizeCountry(raw?: string): string {
  // «مغربي / ألماني»: the first nationality written counts.
  const first = (raw || '').split(/[\/,،|;+&]| - /)[0].trim().replace(/\s+/g, ' ');
  if (!first) return '';
  const key = simplify(first);
  return LOOKUP.get(key) || LOOKUP.get(key.replace(/^ال/, '')) || first;
}

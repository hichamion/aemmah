/* eslint-disable */
// Translations of the site's Arabic texts (the Arabic text is the key). Keep the {placeholders} as they are.
// Languages: en English, fr Français, de Deutsch, tr Türkçe.
export type Entry = Partial<Record<'en' | 'fr' | 'de' | 'tr', string>>;

export const DICT: Record<string, Entry> = {
 "شكراً، ربما لاحقاً": {"en": "Maybe later, thanks", "fr": "Merci, peut-être plus tard", "de": "Danke, vielleicht später", "tr": "Teşekkürler, belki sonra"},
 "بارك الله لكم في اختياركم. أُغلق الإعلان دون رسوم. يمكنكم دعم المنصة إن شئتم.": {"en": "May Allah bless your choice. The listing is closed free of charge. Support is optional.", "fr": "Qu’Allah bénisse votre choix. L’annonce a été clôturée sans frais. Votre soutien est facultatif.", "de": "Möge Allah Ihre Wahl segnen. Die Anzeige wurde kostenfrei geschlossen. Unterstützung ist freiwillig.", "tr": "Allah seçiminizi hayırlı kılsın. İlan ücretsiz kapatıldı. Dilerseniz platformu destekleyebilirsiniz."},
 "وجدنا الإمام المناسب": {"en": "We found an imam", "fr": "Nous avons trouvé un imam", "de": "Wir haben einen Imam gefunden", "tr": "Uygun imamı bulduk"},
 "هل تريد إغلاق الإعلان بعد العثور على الإمام المناسب؟": {"en": "Close the listing now that you have found an imam?", "fr": "Fermer l’annonce maintenant que vous avez trouvé un imam ?", "de": "Sie haben einen Imam gefunden. Anzeige schließen?", "tr": "İmam bulduğunuza göre ilanı kapatmak istiyor musunuz?"},
 "المبلغ باليورو (1–9999)": {"en": "Amount in euros (1–9999)", "fr": "Montant en euros (1–9999)", "de": "Betrag in Euro (1–9999)", "tr": "Avro cinsinden tutar (1–9999)"},
 "الدعم المالي غير متاح حالياً": {"en": "Financial contributions are currently unavailable", "fr": "Les contributions financières sont indisponibles pour le moment", "de": "Finanzielle Unterstützung ist derzeit nicht möglich", "tr": "Şu anda maddi destek kabul edilmiyor"},
 "أئمة مبادرة فردية. يمكنك دعمها بمشاركة الموقع مع الأئمة ومسؤولي المساجد. لا يترتب على أي اتفاق رسوم أو أولوية للداعمين.": {"en": "Aemmah is an individual initiative. Share it with imams and mosque leaders. Agreements are free and supporters receive no priority.", "fr": "Aemmah est une initiative individuelle. Partagez le site avec les imams et les responsables de mosquées. Aucun accord n’entraîne de frais et les contributeurs ne sont pas prioritaires.", "de": "Aemmah ist eine private Initiative. Teilen Sie die Seite mit Imamen und Moscheevorständen. Vereinbarungen sind kostenfrei. Unterstützer werden nicht bevorzugt.", "tr": "Aemmah bireysel bir girişimdir. Siteyi imamlarla ve cami yöneticileriyle paylaşabilirsiniz. Anlaşmalar ücretsizdir ve destekçilere öncelik verilmez."},
 "بانتظار الاتصال بالخادم": {"en": "Waiting for the server", "fr": "En attente du serveur", "de": "Warten auf den Server", "tr": "Sunucu bekleniyor"},
 "تعذر حفظ إعدادات الدعم": {"en": "Could not save settings", "fr": "Échec de l’enregistrement", "de": "Speichern fehlgeschlagen", "tr": "Ayarlar kaydedilemedi"},
 "تم حفظ إعدادات الدعم": {"en": "Settings saved", "fr": "Paramètres enregistrés", "de": "Einstellungen gespeichert", "tr": "Ayarlar kaydedildi"},
 "حفظ إعدادات الدعم": {"en": "Save support settings", "fr": "Enregistrer les paramètres", "de": "Einstellungen speichern", "tr": "Destek ayarlarını kaydet"},
 "تحقق من اسم PayPal.Me وأدخل حتى 6 مبالغ صحيحة بين 1 و9999 مفصولة بفواصل.": {"en": "Check the PayPal.Me name and enter up to 6 whole amounts from 1 to 9999 separated by commas.", "fr": "Vérifiez le nom PayPal.Me et saisissez jusqu’à 6 montants entiers de 1 à 9999 séparés par des virgules.", "de": "PayPal.Me-Namen prüfen und bis zu 6 ganze Beträge von 1 bis 9999 durch Kommas trennen.", "tr": "PayPal.Me adını kontrol edin ve virgülle ayrılmış 1 ile 9999 arasında en fazla 6 tam sayı girin."},
 "تفعيل الدفع عبر PayPal": {"en": "Enable PayPal payments", "fr": "Activer les paiements PayPal", "de": "PayPal-Zahlungen aktivieren", "tr": "PayPal ödemelerini etkinleştir"},
 "مبالغ المساجد باليورو": {"en": "Mosques (€)", "fr": "Mosquées (€)", "de": "Moscheen (€)", "tr": "Camiler (€)"},
 "مبالغ الأفراد باليورو": {"en": "Individuals (€)", "fr": "Particuliers (€)", "de": "Privatpersonen (€)", "tr": "Bireyler (€)"},
 "فعّل الدفع فقط بعد التأكد من أهلية الحساب والوضع الضريبي. اسم PayPal.Me علني.": {"en": "Only enable payments after checking account eligibility and tax obligations. The PayPal.Me name is public.", "fr": "Avant activation, vérifiez l’éligibilité du compte et les obligations fiscales. Le nom PayPal.Me est public.", "de": "Zahlungen erst nach Prüfung der Kontoeignung und der steuerlichen Pflichten aktivieren. Der PayPal.Me-Name ist öffentlich.", "tr": "Ödemeleri yalnızca hesap uygunluğunu ve vergi yükümlülüklerini kontrol ettikten sonra açın. PayPal.Me adı herkese açıktır."},
 "إعدادات الدعم": {"en": "Support settings", "fr": "Paramètres de soutien", "de": "Unterstützung verwalten", "tr": "Destek ayarları"},
 "منصة أئمة": {
  "en": "Aemmah",
  "fr": "Aemmah",
  "de": "Aemmah",
  "tr": "Aemmah"
 },
 "منصة تربط الأئمة والقرّاء بالمساجد والجمعيات الإسلامية في أوروبا.": {
  "en": "A platform connecting imams and Quran reciters with mosques and Islamic associations in Europe.",
  "fr": "Une plateforme qui relie les imams et récitants du Coran aux mosquées et associations islamiques en Europe.",
  "de": "Eine Plattform, die Imame und Koranrezitatoren mit Moscheen und islamischen Vereinen in Europa verbindet.",
  "tr": "İmamları ve kurraları Avrupa'daki camiler ve İslami derneklerle buluşturan bir platform."
 },
 "تراجع الإدارة كل ملف وإعلان قبل نشره": {
  "en": "Every profile and ad is reviewed before it is published",
  "fr": "Chaque profil et annonce est vérifié avant publication",
  "de": "Jedes Profil und jede Anzeige wird vor der Veröffentlichung geprüft",
  "tr": "Her profil ve ilan yayınlanmadan önce incelenir"
 },
 "للأئمة والقرّاء": {
  "en": "For imams and reciters",
  "fr": "Pour les imams et récitants",
  "de": "Für Imame und Rezitatoren",
  "tr": "İmamlar ve kurralar için"
 },
 "تصفح إعلانات المساجد": {
  "en": "Browse mosque ads",
  "fr": "Voir les annonces des mosquées",
  "de": "Moschee-Anzeigen ansehen",
  "tr": "Cami ilanlarına göz at"
 },
 "تعديل ملفي كإمام": {
  "en": "Edit my imam profile",
  "fr": "Modifier mon profil d'imam",
  "de": "Mein Imam-Profil bearbeiten",
  "tr": "İmam profilimi düzenle"
 },
 "أنشئ ملفك كإمام": {
  "en": "Create your imam profile",
  "fr": "Créez votre profil d'imam",
  "de": "Erstellen Sie Ihr Imam-Profil",
  "tr": "İmam profilinizi oluşturun"
 },
 "للمساجد والجمعيات": {
  "en": "For mosques and associations",
  "fr": "Pour les mosquées et associations",
  "de": "Für Moscheen und Vereine",
  "tr": "Camiler ve dernekler için"
 },
 "تصفح الأئمة المتاحين": {
  "en": "Browse available imams",
  "fr": "Voir les imams disponibles",
  "de": "Verfügbare Imame ansehen",
  "tr": "Müsait imamlara göz at"
 },
 "انشر إعلان مسجدك": {
  "en": "Post your mosque's ad",
  "fr": "Publiez l'annonce de votre mosquée",
  "de": "Anzeige Ihrer Moschee veröffentlichen",
  "tr": "Caminizin ilanını yayınlayın"
 },
 "عن المنصة": {
  "en": "About",
  "fr": "À propos",
  "de": "Über uns",
  "tr": "Hakkında"
 },
 "كيف تعمل المنصة؟": {
  "en": "How does it work?",
  "fr": "Comment ça marche ?",
  "de": "Wie funktioniert es?",
  "tr": "Nasıl çalışır?"
 },
 "راسل الإدارة / أرسل اقتراحاً": {
  "en": "Contact us / send a suggestion",
  "fr": "Nous contacter / suggestion",
  "de": "Kontakt / Vorschlag senden",
  "tr": "Bize yazın / öneri gönderin"
 },
 "ادعم المنصة": {
  "en": "Support us",
  "fr": "Nous soutenir",
  "de": "Unterstützen",
  "tr": "Bize destek olun"
 },
 "سياسة الخصوصية": {
  "en": "Privacy policy",
  "fr": "Politique de confidentialité",
  "de": "Datenschutzerklärung",
  "tr": "Gizlilik politikası"
 },
 "شروط الاستخدام": {
  "en": "Terms of use",
  "fr": "Conditions d'utilisation",
  "de": "Nutzungsbedingungen",
  "tr": "Kullanım koşulları"
 },
 "تواصل معنا": {
  "en": "Contact",
  "fr": "Contact",
  "de": "Kontakt",
  "tr": "İletişim"
 },
 "تنبيه وإخلاء مسؤولية": {
  "en": "Notice and disclaimer",
  "fr": "Avertissement",
  "de": "Hinweis und Haftungsausschluss",
  "tr": "Uyarı ve sorumluluk reddi"
 },
 "منصة أئمة ليست وكالة توظيف أو جهة للهجرة، ولا تتولى إصدار التأشيرات أو تقديم طلباتها أو متابعة إجراءاتها، كما أنها لا تبحث نيابةً عن المستخدمين عن مسجد أو وظيفة، ولا تضمن الحصول على فرصة عمل أو عقد أو تأشيرة.": {
  "en": "Aemmah is not a recruitment agency or an immigration service. It does not issue visas, file applications or follow up procedures, does not search for a mosque or a job on users' behalf, and does not guarantee a job, a contract or a visa.",
  "fr": "Aemmah n'est ni une agence de recrutement ni un service d'immigration. Elle ne délivre pas de visas, ne dépose pas de demandes et ne suit pas les démarches, ne cherche pas de mosquée ou d'emploi à la place des utilisateurs et ne garantit ni emploi, ni contrat, ni visa.",
  "de": "Aemmah ist weder eine Arbeitsvermittlung noch eine Einwanderungsbehörde. Sie stellt keine Visa aus, reicht keine Anträge ein und begleitet keine Verfahren, sucht nicht im Auftrag der Nutzer nach einer Moschee oder Stelle und garantiert weder Arbeit noch Vertrag noch Visum.",
  "tr": "Aemmah bir iş bulma ajansı veya göç kurumu değildir. Vize vermez, başvuru yapmaz veya işlemleri takip etmez, kullanıcılar adına cami veya iş aramaz ve iş, sözleşme ya da vize garantisi vermez."
 },
 "يقتصر دور المنصة على أن تكون بوابة للتواصل وجسرًا للتعارف والربط بين الأئمة والمساجد، وتيسير تبادل المعلومات والخبرات بينهم.": {
  "en": "Its role is limited to being a gateway for contact and a bridge between imams and mosques, making it easier to exchange information and experience.",
  "fr": "Son rôle se limite à être un lieu de contact et un pont entre imams et mosquées, pour faciliter l'échange d'informations et d'expériences.",
  "de": "Ihre Rolle beschränkt sich darauf, ein Ort der Kontaktaufnahme und eine Brücke zwischen Imamen und Moscheen zu sein und den Austausch von Informationen und Erfahrungen zu erleichtern.",
  "tr": "Rolü, imamlar ile camiler arasında bir iletişim kapısı ve köprü olmak, bilgi ve tecrübe paylaşımını kolaylaştırmakla sınırlıdır."
 },
 "وتبقى مسؤولية التحقق من المعلومات والبيانات والاتفاقات والإجراءات الرسمية على الأطراف المعنية.": {
  "en": "Checking information, agreements and official procedures remains the responsibility of the parties involved.",
  "fr": "La vérification des informations, des accords et des démarches officielles reste de la responsabilité des parties concernées.",
  "de": "Die Prüfung von Angaben, Vereinbarungen und behördlichen Verfahren bleibt Sache der Beteiligten.",
  "tr": "Bilgilerin, anlaşmaların ve resmî işlemlerin kontrolü ilgili tarafların sorumluluğundadır."
 },
 "منصة أئمة (Aemmah). جميع الحقوق محفوظة.": {
  "en": "Aemmah. All rights reserved.",
  "fr": "Aemmah. Tous droits réservés.",
  "de": "Aemmah. Alle Rechte vorbehalten.",
  "tr": "Aemmah. Tüm hakları saklıdır."
 },
 "سجّل دخولك أو أنشئ حساباً": {
  "en": "Sign in or create an account",
  "fr": "Connexion ou inscription",
  "de": "Anmelden oder registrieren",
  "tr": "Giriş yap veya hesap oluştur"
 },
 "لوحة الإدارة": {
  "en": "Admin panel",
  "fr": "Administration",
  "de": "Verwaltung",
  "tr": "Yönetim paneli"
 },
 "{n} طلب جديد": {
  "en": "{n} new requests",
  "fr": "{n} nouvelles demandes",
  "de": "{n} neue Anfragen",
  "tr": "{n} yeni talep"
 },
 "ملفي الشخصي كإمام": {
  "en": "My imam profile",
  "fr": "Mon profil d'imam",
  "de": "Mein Imam-Profil",
  "tr": "İmam profilim"
 },
 "إعلانات مسجدي": {
  "en": "My mosque's ads",
  "fr": "Annonces de ma mosquée",
  "de": "Anzeigen meiner Moschee",
  "tr": "Camimin ilanları"
 },
 "إحصائيات المنصة": {
  "en": "Platform statistics",
  "fr": "Statistiques",
  "de": "Statistiken",
  "tr": "Platform istatistikleri"
 },
 "رمضان والعقود الدائمة": {
  "en": "Ramadan and permanent posts",
  "fr": "Ramadan et postes permanents",
  "de": "Ramadan und feste Stellen",
  "tr": "Ramazan ve kadrolu görevler"
 },
 "مساجد تبحث عن": {
  "en": "Mosques looking for",
  "fr": "Des mosquées cherchent",
  "de": "Moscheen suchen",
  "tr": "Camiler arıyor:"
 },
 "أئمة وقرّاء": {
  "en": "imams and reciters",
  "fr": "imams et récitants",
  "de": "Imame und Rezitatoren",
  "tr": "imam ve kurra"
 },
 "أنشئ ملفك مرة واحدة ليصل إلى المساجد والجمعيات في أوروبا بعد مراجعة الإدارة.": {
  "en": "Create your profile once and, after review, it reaches mosques and associations across Europe.",
  "fr": "Créez votre profil une seule fois : après vérification, il est visible par les mosquées et associations en Europe.",
  "de": "Erstellen Sie Ihr Profil einmal – nach der Prüfung sehen es Moscheen und Vereine in ganz Europa.",
  "tr": "Profilinizi bir kez oluşturun; incelendikten sonra Avrupa'daki camilere ve derneklere ulaşsın."
 },
 "تصفح الإعلانات": {
  "en": "Browse ads",
  "fr": "Voir les annonces",
  "de": "Anzeigen ansehen",
  "tr": "İlanlara göz at"
 },
 "سجّل ملفك كإمام": {
  "en": "Register as an imam",
  "fr": "Inscrivez-vous comme imam",
  "de": "Als Imam registrieren",
  "tr": "İmam olarak kaydolun"
 },
 "جديد": {
  "en": "New",
  "fr": "Nouveau",
  "de": "Neu",
  "tr": "Yeni"
 },
 "ملتقى الأئمة": {
  "en": "Imams' Forum",
  "fr": "Forum des imams",
  "de": "Imam-Forum",
  "tr": "İmamlar Forumu"
 },
 "علمٌ يُتبادل": {
  "en": "knowledge shared",
  "fr": "le savoir partagé",
  "de": "Wissen teilen",
  "tr": "paylaşılan ilim"
 },
 "خطب ودروس ومقالات ونقاشات وتجارب ميدانية بين الأئمة المعتمدين.": {
  "en": "Sermons, lessons, articles, discussions and field experience between verified imams.",
  "fr": "Sermons, cours, articles, discussions et retours d'expérience entre imams vérifiés.",
  "de": "Predigten, Lektionen, Artikel, Diskussionen und Erfahrungen unter geprüften Imamen.",
  "tr": "Onaylı imamlar arasında hutbeler, dersler, makaleler, tartışmalar ve saha tecrübeleri."
 },
 "ادخل الملتقى": {
  "en": "Enter the forum",
  "fr": "Entrer dans le forum",
  "de": "Zum Forum",
  "tr": "Foruma gir"
 },
 "ابحث عن": {
  "en": "Find",
  "fr": "Trouvez",
  "de": "Finden Sie",
  "tr": "Bulun:"
 },
 "إمامك لرمضان": {
  "en": "your imam for Ramadan",
  "fr": "votre imam pour le Ramadan",
  "de": "Ihren Imam für Ramadan",
  "tr": "Ramazan imamınızı"
 },
 "انشر إعلان مسجدك بالشروط والمدينة، واستقبل طلبات الأئمة المعتمدين.": {
  "en": "Post your mosque's ad with the city and requirements, and receive applications from verified imams.",
  "fr": "Publiez l'annonce de votre mosquée avec la ville et les conditions, et recevez les candidatures d'imams vérifiés.",
  "de": "Veröffentlichen Sie die Anzeige Ihrer Moschee mit Stadt und Anforderungen und erhalten Sie Bewerbungen geprüfter Imame.",
  "tr": "Caminizin ilanını şehir ve şartlarıyla yayınlayın, onaylı imamlardan başvuru alın."
 },
 "تصفح المساجد": {
  "en": "Browse mosques",
  "fr": "Voir les mosquées",
  "de": "Moscheen ansehen",
  "tr": "Camilere göz at"
 },
 "انشر إعلانك": {
  "en": "Post your ad",
  "fr": "Publier une annonce",
  "de": "Anzeige aufgeben",
  "tr": "İlan verin"
 },
 "عيّنة التلاوة": {
  "en": "Recitation sample",
  "fr": "Extrait de récitation",
  "de": "Rezitationsprobe",
  "tr": "Kıraat örneği"
 },
 "دع المساجد": {
  "en": "Let mosques",
  "fr": "Laissez les mosquées",
  "de": "Lassen Sie Moscheen",
  "tr": "Camilere"
 },
 "تسمع تلاوتك": {
  "en": "hear your recitation",
  "fr": "écouter votre récitation",
  "de": "Ihre Rezitation hören",
  "tr": "kıraatinizi dinletin"
 },
 "سجّل الفاتحة أو سورة قصيرة (دقيقة واحدة) وأضفها إلى ملفك.": {
  "en": "Record al-Fatiha or a short surah (one minute) and add it to your profile.",
  "fr": "Enregistrez al-Fatiha ou une courte sourate (une minute) et ajoutez-la à votre profil.",
  "de": "Nehmen Sie al-Fatiha oder eine kurze Sure (eine Minute) auf und fügen Sie sie Ihrem Profil hinzu.",
  "tr": "Fatiha'yı veya kısa bir sureyi (bir dakika) kaydedip profilinize ekleyin."
 },
 "أضف تلاوتك": {
  "en": "Add your recitation",
  "fr": "Ajouter ma récitation",
  "de": "Rezitation hinzufügen",
  "tr": "Kıraatinizi ekleyin"
 },
 "استمع إلى الأئمة": {
  "en": "Listen to the imams",
  "fr": "Écouter les imams",
  "de": "Imame anhören",
  "tr": "İmamları dinleyin"
 },
 "إعلان للخطباء": {
  "en": "For Friday preachers",
  "fr": "Pour les prédicateurs",
  "de": "Für Freitagsprediger",
  "tr": "Hatiplere duyuru"
 },
 "أيها الخطباء:": {
  "en": "Preachers:",
  "fr": "Prédicateurs :",
  "de": "Prediger:",
  "tr": "Hatipler:"
 },
 "سجّلوا للخطابة": {
  "en": "sign up to preach",
  "fr": "inscrivez-vous",
  "de": "jetzt registrieren",
  "tr": "hutbe için kaydolun"
 },
 "مساجد تبحث عن خطيب جمعة مؤقت أو دائم. إن كنت مقيماً في أوروبا فاختر صفة «خطيب فقط» في ملفك، وحدّد مناطقك أو المسافة، وهل عندك سيارة.": {
  "en": "Mosques are looking for temporary or permanent Friday preachers. If you live in Europe, choose «Preacher only» in your profile and set your areas or distance, and whether you have a car.",
  "fr": "Des mosquées cherchent un prédicateur du vendredi, ponctuel ou permanent. Si vous résidez en Europe, choisissez « Prédicateur uniquement » dans votre profil et indiquez vos régions ou la distance, et si vous avez une voiture.",
  "de": "Moscheen suchen befristete oder feste Freitagsprediger. Wenn Sie in Europa wohnen, wählen Sie im Profil „Nur Prediger“ und geben Sie Ihre Regionen oder die Entfernung an und ob Sie ein Auto haben.",
  "tr": "Camiler geçici veya kalıcı Cuma hatibi arıyor. Avrupa'da yaşıyorsanız profilinizde «Sadece hatip» seçeneğini işaretleyin; bölgelerinizi veya mesafeyi ve arabanız olup olmadığını belirtin."
 },
 "رشّح نفسك كخطيب": {
  "en": "Apply as a preacher",
  "fr": "Postuler comme prédicateur",
  "de": "Als Prediger bewerben",
  "tr": "Hatip olarak başvurun"
 },
 "سجّل كخطيب": {
  "en": "Register as a preacher",
  "fr": "S'inscrire comme prédicateur",
  "de": "Als Prediger registrieren",
  "tr": "Hatip olarak kaydolun"
 },
 "خطب ودروس": {
  "en": "Sermons & lessons",
  "fr": "Sermons et cours",
  "de": "Predigten & Lektionen",
  "tr": "Hutbe ve dersler"
 },
 "تلاوتي": {
  "en": "My recitation",
  "fr": "Ma récitation",
  "de": "Meine Rezitation",
  "tr": "Kıraatim"
 },
 "تلاوات الأئمة": {
  "en": "Imams' recitations",
  "fr": "Récitations des imams",
  "de": "Rezitationen der Imame",
  "tr": "İmamların kıraatleri"
 },
 "التقدّم لإمامة": {
  "en": "Apply for a post",
  "fr": "Postuler",
  "de": "Bewerben",
  "tr": "Göreve başvur"
 },
 "طلب إمام": {
  "en": "Request an imam",
  "fr": "Demander un imam",
  "de": "Imam anfragen",
  "tr": "İmam talep et"
 },
 "الإحصائيات": {
  "en": "Statistics",
  "fr": "Statistiques",
  "de": "Statistiken",
  "tr": "İstatistikler"
 },
 "راسل الإدارة": {
  "en": "Contact us",
  "fr": "Nous écrire",
  "de": "Kontakt",
  "tr": "Bize yazın"
 },
 "السلام عليكم ورحمة الله": {
  "en": "Peace be upon you",
  "fr": "Que la paix soit sur vous",
  "de": "Friede sei mit Ihnen",
  "tr": "Esselâmü aleyküm"
 },
 "جسر تواصل وربط بين الأئمة والمساجد": {
  "en": "A bridge between imams and mosques",
  "fr": "Un pont entre imams et mosquées",
  "de": "Eine Brücke zwischen Imamen und Moscheen",
  "tr": "İmamlar ile camiler arasında bir köprü"
 },
 "مرحباً بك يا": {
  "en": "Welcome,",
  "fr": "Bienvenue,",
  "de": "Willkommen,",
  "tr": "Hoş geldiniz,"
 },
 "في منصة أئمة": {
  "en": "to Aemmah",
  "fr": "sur Aemmah",
  "de": "bei Aemmah",
  "tr": "Aemmah'ya"
 },
 "مرحباً بك في": {
  "en": "Welcome to",
  "fr": "Bienvenue sur",
  "de": "Willkommen bei",
  "tr": "Hoş geldiniz:"
 },
 "إمام أو قارئ يبحث عن مسجد، أو مسجد يبحث عن إمام لرمضان أو لعقد دائم: ابحث عن إمامك أو مسجدك بخطوات بسيطة.": {
  "en": "An imam or reciter looking for a mosque, or a mosque looking for an imam for Ramadan or a permanent post: find your imam or mosque in a few simple steps.",
  "fr": "Imam ou récitant à la recherche d'une mosquée, ou mosquée à la recherche d'un imam pour le Ramadan ou un poste permanent : trouvez votre imam ou votre mosquée en quelques étapes.",
  "de": "Imam oder Rezitator auf der Suche nach einer Moschee, oder Moschee auf der Suche nach einem Imam für Ramadan oder eine feste Stelle: finden Sie Ihren Imam oder Ihre Moschee in wenigen Schritten.",
  "tr": "Cami arayan bir imam veya kurra, ya da Ramazan veya kadrolu görev için imam arayan bir cami misiniz? İmamınızı veya caminizi birkaç basit adımda bulun."
 },
 "إمام متاح": {
  "en": "imams available",
  "fr": "imams disponibles",
  "de": "verfügbare Imame",
  "tr": "müsait imam"
 },
 "مسجد يبحث عن إمام": {
  "en": "mosques looking for an imam",
  "fr": "mosquées cherchent un imam",
  "de": "Moscheen suchen einen Imam",
  "tr": "imam arayan cami"
 },
 "{n} إمام متاح": {
  "en": "{n} imams available",
  "fr": "{n} imams disponibles",
  "de": "{n} verfügbare Imame",
  "tr": "{n} müsait imam"
 },
 "كن أول إمام يسجّل": {
  "en": "Be the first imam to register",
  "fr": "Soyez le premier imam inscrit",
  "de": "Seien Sie der erste Imam",
  "tr": "İlk kaydolan imam siz olun"
 },
 "اختر إماماً لمسجدك": {
  "en": "Choose an imam for your mosque",
  "fr": "Choisissez un imam pour votre mosquée",
  "de": "Wählen Sie einen Imam für Ihre Moschee",
  "tr": "Caminiz için imam seçin"
 },
 "الأئمة والقرّاء المتاحون ومؤهلاتهم": {
  "en": "Available imams and reciters and their qualifications",
  "fr": "Imams et récitants disponibles et leurs qualifications",
  "de": "Verfügbare Imame und Rezitatoren mit Qualifikationen",
  "tr": "Müsait imamlar, kurralar ve nitelikleri"
 },
 "تصفّح ملفات الأئمة والقرّاء المتاحين: الرواية، والخبرات، والشهادات، وعيّنة التلاوة.": {
  "en": "Browse profiles of available imams and reciters: riwaya, experience, certificates and a recitation sample.",
  "fr": "Parcourez les profils des imams et récitants disponibles : lecture (riwaya), expérience, diplômes et extrait de récitation.",
  "de": "Durchsuchen Sie Profile verfügbarer Imame und Rezitatoren: Lesart (Riwaya), Erfahrung, Zeugnisse und Rezitationsprobe.",
  "tr": "Müsait imam ve kurraların profillerine göz atın: kıraat (rivayet), tecrübe, belgeler ve kıraat örneği."
 },
 "تصفّح الأئمة": {
  "en": "Browse imams",
  "fr": "Voir les imams",
  "de": "Imame ansehen",
  "tr": "İmamlara göz at"
 },
 "تعديل ملفي": {
  "en": "Edit my profile",
  "fr": "Modifier mon profil",
  "de": "Profil bearbeiten",
  "tr": "Profilimi düzenle"
 },
 "التسجيل كإمام": {
  "en": "Register as an imam",
  "fr": "S'inscrire comme imam",
  "de": "Als Imam registrieren",
  "tr": "İmam olarak kaydol"
 },
 "{n} مسجد يبحث عن إمام": {
  "en": "{n} mosques looking for an imam",
  "fr": "{n} mosquées cherchent un imam",
  "de": "{n} Moscheen suchen einen Imam",
  "tr": "{n} cami imam arıyor"
 },
 "انشر أول إعلان": {
  "en": "Post the first ad",
  "fr": "Publiez la première annonce",
  "de": "Erste Anzeige aufgeben",
  "tr": "İlk ilanı verin"
 },
 "ابحث عن مسجد مناسب": {
  "en": "Find the right mosque",
  "fr": "Trouvez la bonne mosquée",
  "de": "Die passende Moschee finden",
  "tr": "Uygun camiyi bulun"
 },
 "مساجد وجمعيات تبحث عن إمام": {
  "en": "Mosques and associations looking for an imam",
  "fr": "Mosquées et associations qui cherchent un imam",
  "de": "Moscheen und Vereine suchen einen Imam",
  "tr": "İmam arayan camiler ve dernekler"
 },
 "استعرض المساجد والجمعيات التي تبحث عن إمام، وشروطها، ومدنها، ثم تقدّم إليها.": {
  "en": "See which mosques and associations are looking for an imam, their requirements and cities, and apply.",
  "fr": "Découvrez les mosquées et associations qui cherchent un imam, leurs conditions et leurs villes, puis postulez.",
  "de": "Sehen Sie, welche Moscheen und Vereine einen Imam suchen, ihre Anforderungen und Städte – und bewerben Sie sich.",
  "tr": "İmam arayan camileri ve dernekleri, şartlarını ve şehirlerini inceleyin, ardından başvurun."
 },
 "تصفّح المساجد": {
  "en": "Browse mosques",
  "fr": "Voir les mosquées",
  "de": "Moscheen ansehen",
  "tr": "Camilere göz at"
 },
 "إضافة إعلان مسجد": {
  "en": "Add a mosque ad",
  "fr": "Ajouter une annonce",
  "de": "Moschee-Anzeige hinzufügen",
  "tr": "Cami ilanı ekle"
 },
 "إعلانات المنصة": {
  "en": "Announcements",
  "fr": "Annonces",
  "de": "Ankündigungen",
  "tr": "Duyurular"
 },
 "{a} من {b}": {
  "en": "{a} of {b}",
  "fr": "{a} sur {b}",
  "de": "{a} von {b}",
  "tr": "{a} / {b}"
 },
 "الإعلان السابق": {
  "en": "Previous",
  "fr": "Précédent",
  "de": "Zurück",
  "tr": "Önceki"
 },
 "الإعلان التالي": {
  "en": "Next",
  "fr": "Suivant",
  "de": "Weiter",
  "tr": "Sonraki"
 },
 "اختر إعلاناً": {
  "en": "Choose a slide",
  "fr": "Choisir une annonce",
  "de": "Ankündigung wählen",
  "tr": "Duyuru seç"
 },
 "الإعلان {n}": {
  "en": "Slide {n}",
  "fr": "Annonce {n}",
  "de": "Ankündigung {n}",
  "tr": "Duyuru {n}"
 },
 "خدمات سريعة": {
  "en": "Quick links",
  "fr": "Accès rapide",
  "de": "Schnellzugriff",
  "tr": "Hızlı erişim"
 },
 "خطب ودروس ونقاشات وتجارب بين الأئمة المعتمدين": {
  "en": "Sermons, lessons, discussions and experience between verified imams",
  "fr": "Sermons, cours, discussions et expériences entre imams vérifiés",
  "de": "Predigten, Lektionen, Diskussionen und Erfahrungen unter geprüften Imamen",
  "tr": "Onaylı imamlar arasında hutbe, ders, tartışma ve tecrübeler"
 },
 "ادخل": {
  "en": "Enter",
  "fr": "Entrer",
  "de": "Öffnen",
  "tr": "Gir"
 },
 "أسئلة شائعة": {
  "en": "Frequently asked questions",
  "fr": "Questions fréquentes",
  "de": "Häufige Fragen",
  "tr": "Sık sorulan sorular"
 },
 "لم تجد جواب سؤالك؟": {
  "en": "Didn't find your answer?",
  "fr": "Vous n'avez pas trouvé de réponse ?",
  "de": "Keine Antwort gefunden?",
  "tr": "Cevabınızı bulamadınız mı?"
 },
 "راسل الإدارة أو أرسل اقتراحاً": {
  "en": "Write to us or send a suggestion",
  "fr": "Écrivez-nous ou envoyez une suggestion",
  "de": "Schreiben Sie uns oder senden Sie einen Vorschlag",
  "tr": "Bize yazın veya öneri gönderin"
 },
 "ثبّت منصة أئمة على هاتفك": {
  "en": "Install Aemmah on your phone",
  "fr": "Installer Aemmah sur votre téléphone",
  "de": "Aemmah auf dem Handy installieren",
  "tr": "Aemmah'yı telefonunuza yükleyin"
 },
 "إغلاق": {
  "en": "Close",
  "fr": "Fermer",
  "de": "Schließen",
  "tr": "Kapat"
 },
 "ثبّت منصة أئمة": {
  "en": "Install Aemmah",
  "fr": "Installer Aemmah",
  "de": "Aemmah installieren",
  "tr": "Aemmah'yı yükleyin"
 },
 "كتطبيق على هاتفك: أيقونة على الشاشة الرئيسية، وفتح بملء الشاشة، دون متجر تطبيقات.": {
  "en": "As an app on your phone: an icon on your home screen, full-screen, no app store needed.",
  "fr": "Comme une application : une icône sur l'écran d'accueil, en plein écran, sans magasin d'applications.",
  "de": "Als App auf dem Handy: ein Symbol auf dem Startbildschirm, im Vollbild, ohne App-Store.",
  "tr": "Telefonunuzda uygulama gibi: ana ekranda bir simge, tam ekran, uygulama mağazasına gerek yok."
 },
 "آيفون (iPhone)": {
  "en": "iPhone",
  "fr": "iPhone",
  "de": "iPhone",
  "tr": "iPhone"
 },
 "أندرويد (Android)": {
  "en": "Android",
  "fr": "Android",
  "de": "Android",
  "tr": "Android"
 },
 "افتح الموقع في متصفح": {
  "en": "Open the site in",
  "fr": "Ouvrez le site dans",
  "de": "Öffnen Sie die Seite in",
  "tr": "Siteyi şu tarayıcıda açın:"
 },
 "اضغط زر المشاركة": {
  "en": "Tap the share button",
  "fr": "Touchez le bouton Partager",
  "de": "Tippen Sie auf Teilen",
  "tr": "Paylaş düğmesine dokunun"
 },
 "أسفل الشاشة (أو أعلاها في الآيباد).": {
  "en": "at the bottom of the screen (at the top on iPad).",
  "fr": "en bas de l'écran (en haut sur iPad).",
  "de": "unten auf dem Bildschirm (oben auf dem iPad).",
  "tr": "ekranın altında (iPad'de üstte)."
 },
 "انزل في القائمة واختر": {
  "en": "Scroll down and choose",
  "fr": "Faites défiler et choisissez",
  "de": "Nach unten scrollen und wählen",
  "tr": "Aşağı kaydırıp seçin:"
 },
 "إضافة إلى الشاشة الرئيسية": {
  "en": "Add to Home Screen",
  "fr": "Sur l'écran d'accueil",
  "de": "Zum Home-Bildschirm",
  "tr": "Ana Ekrana Ekle"
 },
 "اضغط": {
  "en": "Tap",
  "fr": "Touchez",
  "de": "Tippen Sie auf",
  "tr": "Dokunun:"
 },
 "إضافة": {
  "en": "Add",
  "fr": "Ajouter",
  "de": "Hinzufügen",
  "tr": "Ekle"
 },
 "أعلى الشاشة. تظهر أيقونة «أئمة» بين تطبيقاتك.": {
  "en": "at the top. The «Aemmah» icon appears with your apps.",
  "fr": "en haut. L'icône « Aemmah » apparaît parmi vos applications.",
  "de": "oben. Das Symbol „Aemmah“ erscheint bei Ihren Apps.",
  "tr": "üstte. «Aemmah» simgesi uygulamalarınız arasında görünür."
 },
 "تثبيت التطبيق الآن": {
  "en": "Install the app now",
  "fr": "Installer l'application",
  "de": "App jetzt installieren",
  "tr": "Uygulamayı şimdi yükle"
 },
 "اضغط زر القائمة": {
  "en": "Tap the menu button",
  "fr": "Touchez le bouton menu",
  "de": "Tippen Sie auf das Menü",
  "tr": "Menü düğmesine dokunun"
 },
 "أعلى الشاشة.": {
  "en": "at the top of the screen.",
  "fr": "en haut de l'écran.",
  "de": "oben auf dem Bildschirm.",
  "tr": "ekranın üstünde."
 },
 "اختر": {
  "en": "Choose",
  "fr": "Choisissez",
  "de": "Wählen Sie",
  "tr": "Seçin:"
 },
 "تثبيت التطبيق": {
  "en": "Install app",
  "fr": "Installer l'application",
  "de": "App installieren",
  "tr": "Uygulamayı yükle"
 },
 "أو": {
  "en": "or",
  "fr": "ou",
  "de": "oder",
  "tr": "veya"
 },
 "تثبيت": {
  "en": "Install",
  "fr": "Installer",
  "de": "Installieren",
  "tr": "Yükle"
 },
 ". تظهر أيقونة «أئمة» بين تطبيقاتك.": {
  "en": ". The «Aemmah» icon appears with your apps.",
  "fr": ". L'icône « Aemmah » apparaît parmi vos applications.",
  "de": ". Das Symbol „Aemmah“ erscheint bei Ihren Apps.",
  "tr": ". «Aemmah» simgesi uygulamalarınız arasında görünür."
 },
 "فهمت": {
  "en": "Got it",
  "fr": "Compris",
  "de": "Verstanden",
  "tr": "Anladım"
 },
 "لاحقاً": {
  "en": "Later",
  "fr": "Plus tard",
  "de": "Später",
  "tr": "Sonra"
 },
 "تجد هذا الشرح دائماً في القائمة ← «ثبّت التطبيق على هاتفك».": {
  "en": "You can always find this in the menu → «Install the app on your phone».",
  "fr": "Vous retrouverez ces explications dans le menu → « Installer l'application ».",
  "de": "Diese Anleitung finden Sie jederzeit im Menü → „App auf dem Handy installieren“.",
  "tr": "Bu açıklamayı her zaman menüde bulabilirsiniz → «Uygulamayı telefonuna yükle»."
 },
 "اللغة": {
  "en": "Language",
  "fr": "Langue",
  "de": "Sprache",
  "tr": "Dil"
 },
 "التنقل الرئيسي": {
  "en": "Main navigation",
  "fr": "Navigation principale",
  "de": "Hauptnavigation",
  "tr": "Ana gezinme"
 },
 "الرئيسية": {
  "en": "Home",
  "fr": "Accueil",
  "de": "Start",
  "tr": "Ana sayfa"
 },
 "الأئمة": {
  "en": "Imams",
  "fr": "Imams",
  "de": "Imame",
  "tr": "İmamlar"
 },
 "المساجد": {
  "en": "Mosques",
  "fr": "Mosquées",
  "de": "Moscheen",
  "tr": "Camiler"
 },
 "دخول": {
  "en": "Sign in",
  "fr": "Connexion",
  "de": "Anmelden",
  "tr": "Giriş"
 },
 "حسابي": {
  "en": "Account",
  "fr": "Compte",
  "de": "Konto",
  "tr": "Hesabım"
 },
 "ملتقى الأئمة ({n} إشعار جديد)": {
  "en": "Imams' Forum ({n} new notifications)",
  "fr": "Forum des imams ({n} nouvelles notifications)",
  "de": "Imam-Forum ({n} neue Benachrichtigungen)",
  "tr": "İmamlar Forumu ({n} yeni bildirim)"
 },
 "الملتقى": {
  "en": "Forum",
  "fr": "Forum",
  "de": "Forum",
  "tr": "Forum"
 },
 "مدير المنصة": {
  "en": "Administrator",
  "fr": "Administrateur",
  "de": "Administrator",
  "tr": "Yönetici"
 },
 "حساب إمام": {
  "en": "Imam account",
  "fr": "Compte imam",
  "de": "Imam-Konto",
  "tr": "İmam hesabı"
 },
 "حساب مسجد/جمعية": {
  "en": "Mosque / association account",
  "fr": "Compte mosquée / association",
  "de": "Moschee-/Vereinskonto",
  "tr": "Cami / dernek hesabı"
 },
 "زائر": {
  "en": "Visitor",
  "fr": "Visiteur",
  "de": "Besucher",
  "tr": "Ziyaretçi"
 },
 "الأئمة المتاحون": {
  "en": "Available imams",
  "fr": "Imams disponibles",
  "de": "Verfügbare Imame",
  "tr": "Müsait imamlar"
 },
 "إعلانات المساجد": {
  "en": "Mosque ads",
  "fr": "Annonces des mosquées",
  "de": "Moschee-Anzeigen",
  "tr": "Cami ilanları"
 },
 "المجتمع": {
  "en": "Community",
  "fr": "Communauté",
  "de": "Community",
  "tr": "Topluluk"
 },
 "ملفي الشخصي وإدارة حسابي": {
  "en": "My profile and account",
  "fr": "Mon profil et mon compte",
  "de": "Mein Profil und Konto",
  "tr": "Profilim ve hesabım"
 },
 "تعديل بيانات ملفي ومعلوماتي": {
  "en": "Edit my profile details",
  "fr": "Modifier mes informations",
  "de": "Meine Angaben bearbeiten",
  "tr": "Profil bilgilerimi düzenle"
 },
 "علبة الرسائل والمراسلات": {
  "en": "Messages",
  "fr": "Messages",
  "de": "Nachrichten",
  "tr": "Mesajlar"
 },
 "{n} جديد": {
  "en": "{n} new",
  "fr": "{n} nouveaux",
  "de": "{n} neu",
  "tr": "{n} yeni"
 },
 "لوحة الإدارة والطلبات المعلقة": {
  "en": "Admin panel and pending requests",
  "fr": "Administration et demandes en attente",
  "de": "Verwaltung und offene Anfragen",
  "tr": "Yönetim paneli ve bekleyen talepler"
 },
 "تسجيل الخروج من الحساب": {
  "en": "Sign out",
  "fr": "Se déconnecter",
  "de": "Abmelden",
  "tr": "Çıkış yap"
 },
 "حذف حسابي وبياناتي": {
  "en": "Delete my account and data",
  "fr": "Supprimer mon compte et mes données",
  "de": "Konto und Daten löschen",
  "tr": "Hesabımı ve verilerimi sil"
 },
 "تسجيل الدخول": {
  "en": "Sign in",
  "fr": "Connexion",
  "de": "Anmelden",
  "tr": "Giriş yap"
 },
 "الإعدادات": {
  "en": "Settings",
  "fr": "Paramètres",
  "de": "Einstellungen",
  "tr": "Ayarlar"
 },
 "القائمة": {
  "en": "Menu",
  "fr": "Menu",
  "de": "Menü",
  "tr": "Menü"
 },
 "الصفحة الرئيسية": {
  "en": "Home",
  "fr": "Accueil",
  "de": "Startseite",
  "tr": "Ana sayfa"
 },
 "قائمة الأئمة المتوفرين": {
  "en": "Available imams",
  "fr": "Imams disponibles",
  "de": "Verfügbare Imame",
  "tr": "Müsait imamlar"
 },
 "قائمة المساجد والجمعيات المتوفرة": {
  "en": "Mosques and associations",
  "fr": "Mosquées et associations",
  "de": "Moscheen und Vereine",
  "tr": "Camiler ve dernekler"
 },
 "المجتمع — ملتقى الأئمة": {
  "en": "Community — Imams' Forum",
  "fr": "Communauté — Forum des imams",
  "de": "Community – Imam-Forum",
  "tr": "Topluluk — İmamlar Forumu"
 },
 "لوحة الإحصائيات": {
  "en": "Statistics",
  "fr": "Statistiques",
  "de": "Statistiken",
  "tr": "İstatistikler"
 },
 "لوحة الإدارة (المدير)": {
  "en": "Admin panel",
  "fr": "Administration",
  "de": "Verwaltung",
  "tr": "Yönetim paneli"
 },
 "ثبّت التطبيق على هاتفك": {
  "en": "Install the app on your phone",
  "fr": "Installer l'application",
  "de": "App auf dem Handy installieren",
  "tr": "Uygulamayı telefonuna yükle"
 },
 "المظهر، حجم الخط…": {
  "en": "Theme, text size…",
  "fr": "Thème, taille du texte…",
  "de": "Design, Schriftgröße…",
  "tr": "Tema, yazı boyutu…"
 },
 "فاتح": {
  "en": "Light",
  "fr": "Clair",
  "de": "Hell",
  "tr": "Açık"
 },
 "داكن": {
  "en": "Dark",
  "fr": "Sombre",
  "de": "Dunkel",
  "tr": "Koyu"
 },
 "تلقائي": {
  "en": "Auto",
  "fr": "Auto",
  "de": "Automatisch",
  "tr": "Otomatik"
 },
 "عادي": {
  "en": "Normal",
  "fr": "Normal",
  "de": "Normal",
  "tr": "Normal"
 },
 "كبير": {
  "en": "Large",
  "fr": "Grand",
  "de": "Groß",
  "tr": "Büyük"
 },
 "أكبر": {
  "en": "Larger",
  "fr": "Plus grand",
  "de": "Größer",
  "tr": "Daha büyük"
 },
 "المظهر": {
  "en": "Theme",
  "fr": "Thème",
  "de": "Design",
  "tr": "Tema"
 },
 "«تلقائي» يتبع إعداد جهازك (فاتح نهاراً أو داكن حسب نظام الهاتف أو الحاسوب).": {
  "en": "«Auto» follows your device setting (light or dark, depending on your phone or computer).",
  "fr": "« Auto » suit le réglage de votre appareil (clair ou sombre selon votre téléphone ou ordinateur).",
  "de": "„Automatisch“ folgt der Einstellung Ihres Geräts (hell oder dunkel je nach Handy oder Computer).",
  "tr": "«Otomatik», cihazınızın ayarını izler (telefon veya bilgisayara göre açık ya da koyu)."
 },
 "حجم الخط": {
  "en": "Text size",
  "fr": "Taille du texte",
  "de": "Schriftgröße",
  "tr": "Yazı boyutu"
 },
 "تقليل الحركة": {
  "en": "Reduce motion",
  "fr": "Réduire les animations",
  "de": "Bewegung reduzieren",
  "tr": "Hareketi azalt"
 },
 "إيقاف الحركات والانتقالات وتبديل الإعلانات التلقائي.": {
  "en": "Turns off animations, transitions and the automatic slideshow.",
  "fr": "Désactive les animations, transitions et le défilement automatique.",
  "de": "Schaltet Animationen, Übergänge und die automatische Diashow aus.",
  "tr": "Animasyonları, geçişleri ve otomatik slaytları kapatır."
 },
 "المقدمة عند فتح الموقع": {
  "en": "Intro screen",
  "fr": "Écran d'accueil animé",
  "de": "Startanimation",
  "tr": "Açılış ekranı"
 },
 "عرض شاشة «منصة أئمة» الترحيبية عند أول فتح في كل جلسة.": {
  "en": "Show the «Aemmah» welcome screen the first time you open the site in a session.",
  "fr": "Afficher l'écran d'accueil « Aemmah » à la première ouverture de chaque session.",
  "de": "Den Willkommensbildschirm „Aemmah“ beim ersten Öffnen jeder Sitzung zeigen.",
  "tr": "Her oturumda siteyi ilk açtığınızda «Aemmah» karşılama ekranını göster."
 },
 "إحصاء الزوار المميزين": {
  "en": "Count unique visitors",
  "fr": "Compter les visiteurs uniques",
  "de": "Eindeutige Besucher zählen",
  "tr": "Tekil ziyaretçileri say"
 },
 "حفظ رقم عشوائي في متصفحك لعدّ الزوار تقريبياً.": {
  "en": "Stores a random number in your browser to estimate the number of visitors.",
  "fr": "Enregistre un numéro aléatoire dans votre navigateur pour estimer le nombre de visiteurs.",
  "de": "Speichert eine Zufallszahl in Ihrem Browser, um die Besucherzahl zu schätzen.",
  "tr": "Ziyaretçi sayısını tahmin etmek için tarayıcınıza rastgele bir numara kaydeder."
 },
 "التفاصيل": {
  "en": "Details",
  "fr": "Détails",
  "de": "Details",
  "tr": "Ayrıntılar"
 },
 "ثبّت منصة أئمة كتطبيق على هاتفك": {
  "en": "Install Aemmah as an app on your phone",
  "fr": "Installer Aemmah comme application",
  "de": "Aemmah als App installieren",
  "tr": "Aemmah'yı uygulama olarak yükleyin"
 },
 "استعادة الإعدادات الافتراضية": {
  "en": "Reset to defaults",
  "fr": "Rétablir les paramètres par défaut",
  "de": "Auf Standard zurücksetzen",
  "tr": "Varsayılanlara dön"
 },
 "تُحفظ هذه الإعدادات في هذا الجهاز فقط.": {
  "en": "These settings are saved on this device only.",
  "fr": "Ces paramètres sont enregistrés sur cet appareil uniquement.",
  "de": "Diese Einstellungen werden nur auf diesem Gerät gespeichert.",
  "tr": "Bu ayarlar yalnızca bu cihazda saklanır."
 },
 "إحصاء الزوار": {
  "en": "Visitor statistics",
  "fr": "Statistiques de visites",
  "de": "Besucherstatistik",
  "tr": "Ziyaretçi istatistiği"
 },
 "نحصي عدد الزيارات دون أي بيانات شخصية. هل تسمح بحفظ رقم عشوائي في متصفحك لمعرفة عدد الزوار المميزين تقريبياً؟": {
  "en": "We count visits without any personal data. May we store a random number in your browser to estimate the number of unique visitors?",
  "fr": "Nous comptons les visites sans aucune donnée personnelle. Acceptez-vous l'enregistrement d'un numéro aléatoire dans votre navigateur pour estimer le nombre de visiteurs uniques ?",
  "de": "Wir zählen Besuche ohne personenbezogene Daten. Dürfen wir eine Zufallszahl in Ihrem Browser speichern, um die Zahl eindeutiger Besucher zu schätzen?",
  "tr": "Ziyaretleri kişisel veri olmadan sayıyoruz. Tekil ziyaretçi sayısını tahmin etmek için tarayıcınıza rastgele bir numara kaydetmemize izin veriyor musunuz?"
 },
 "لا، شكراً": {
  "en": "No, thanks",
  "fr": "Non merci",
  "de": "Nein, danke",
  "tr": "Hayır, teşekkürler"
 },
 "موافق": {
  "en": "OK",
  "fr": "D'accord",
  "de": "Einverstanden",
  "tr": "Tamam"
 },
 "منصة أئمة | جسر تواصل بين الأئمة والمساجد": {
  "en": "Aemmah | Connecting imams and mosques",
  "fr": "Aemmah | Relier imams et mosquées",
  "de": "Aemmah | Imame und Moscheen verbinden",
  "tr": "Aemmah | İmamlar ve camiler arasında köprü"
 },
 "سجّل دخولك واختر نوع حسابك": {
  "en": "Sign in and choose your account type",
  "fr": "Connectez-vous et choisissez votre type de compte",
  "de": "Anmelden und Kontotyp wählen",
  "tr": "Giriş yapın ve hesap türünüzü seçin"
 },
 "بحساب جوجل أو بالبريد الإلكتروني. اختر «إمام / قارئ» أو «مسجد / جمعية».": {
  "en": "With Google or by e-mail. Choose «Imam / reciter» or «Mosque / association».",
  "fr": "Avec Google ou par e-mail. Choisissez « Imam / récitant » ou « Mosquée / association ».",
  "de": "Mit Google oder per E-Mail. Wählen Sie „Imam / Rezitator“ oder „Moschee / Verein“.",
  "tr": "Google veya e-posta ile. «İmam / kurra» ya da «Cami / dernek» seçin."
 },
 "أنشئ ملفك أو إعلانك": {
  "en": "Create your profile or ad",
  "fr": "Créez votre profil ou annonce",
  "de": "Profil oder Anzeige erstellen",
  "tr": "Profilinizi veya ilanınızı oluşturun"
 },
 "الإمام: السيرة والرواية وعيّنة التلاوة وحالة التأشيرة. المسجد: المدينة ونوع الإمام المطلوب والشروط.": {
  "en": "Imam: CV, riwaya, recitation sample and visa status. Mosque: city, the kind of imam needed and requirements.",
  "fr": "Imam : CV, lecture (riwaya), extrait de récitation et situation de visa. Mosquée : ville, type d'imam recherché et conditions.",
  "de": "Imam: Lebenslauf, Lesart, Rezitationsprobe und Visastatus. Moschee: Stadt, gesuchter Imam und Anforderungen.",
  "tr": "İmam: özgeçmiş, kıraat, kıraat örneği ve vize durumu. Cami: şehir, aranan imam ve şartlar."
 },
 "تراجعه الإدارة ثم يُنشر": {
  "en": "We review it, then it is published",
  "fr": "Vérification, puis publication",
  "de": "Prüfung, dann Veröffentlichung",
  "tr": "İncelenir, sonra yayınlanır"
 },
 "لا يظهر أي ملف أو إعلان للعموم قبل موافقة الإدارة، حفاظاً على جدية المنصة.": {
  "en": "No profile or ad is public before it is approved, to keep the platform trustworthy.",
  "fr": "Aucun profil ni annonce n'est public avant validation, pour garantir le sérieux de la plateforme.",
  "de": "Kein Profil und keine Anzeige ist vor der Freigabe öffentlich – für eine seriöse Plattform.",
  "tr": "Platformun güvenilirliği için hiçbir profil veya ilan onaylanmadan yayınlanmaz."
 },
 "تواصلوا مباشرة": {
  "en": "Get in touch directly",
  "fr": "Échangez directement",
  "de": "Direkt Kontakt aufnehmen",
  "tr": "Doğrudan iletişime geçin"
 },
 "يتقدم الإمام للإعلان، أو يطلب المسجد مقابلة. أرقام الأئمة لا تظهر إلا للمساجد الموثقة.": {
  "en": "The imam applies to an ad, or the mosque requests an interview. Imams' numbers are shown only to verified mosques.",
  "fr": "L'imam postule à une annonce, ou la mosquée demande un entretien. Les numéros des imams ne sont visibles que par les mosquées vérifiées.",
  "de": "Der Imam bewirbt sich auf eine Anzeige oder die Moschee bittet um ein Gespräch. Telefonnummern der Imame sehen nur geprüfte Moscheen.",
  "tr": "İmam ilana başvurur ya da cami görüşme talep eder. İmamların numaralarını yalnızca onaylı camiler görür."
 },
 "هل التسجيل مجاني؟": {
  "en": "Is registration free?",
  "fr": "L'inscription est-elle gratuite ?",
  "de": "Ist die Registrierung kostenlos?",
  "tr": "Kayıt ücretsiz mi?"
 },
 "نعم، التسجيل ونشر الملفات والإعلانات مجاني.": {
  "en": "Yes, registering and publishing profiles and ads is free.",
  "fr": "Oui, l'inscription et la publication de profils et d'annonces sont gratuites.",
  "de": "Ja, Registrierung und Veröffentlichung von Profilen und Anzeigen sind kostenlos.",
  "tr": "Evet, kayıt ve profil ile ilan yayınlamak ücretsizdir."
 },
 "من يرى رقم هاتفي كإمام؟": {
  "en": "Who can see my phone number as an imam?",
  "fr": "Qui voit mon numéro en tant qu'imam ?",
  "de": "Wer sieht meine Telefonnummer als Imam?",
  "tr": "İmam olarak telefon numaramı kim görür?"
 },
 "لا يظهر رقمك ولا بريدك للزوار. تراه فقط حسابات المساجد التي وثقتها الإدارة، والإدارة نفسها.": {
  "en": "Visitors never see your number or e-mail. Only mosque accounts verified by us, and our team, can see them.",
  "fr": "Les visiteurs ne voient ni votre numéro ni votre e-mail. Seuls les comptes de mosquées vérifiés et l'équipe peuvent les voir.",
  "de": "Besucher sehen weder Nummer noch E-Mail. Nur von uns geprüfte Moschee-Konten und das Team sehen sie.",
  "tr": "Ziyaretçiler numaranızı ve e-postanızı görmez. Yalnızca onaylı cami hesapları ve yönetim görür."
 },
 "متى يصبح حساب المسجد موثقاً؟": {
  "en": "When is a mosque account verified?",
  "fr": "Quand un compte de mosquée est-il vérifié ?",
  "de": "Wann ist ein Moschee-Konto geprüft?",
  "tr": "Cami hesabı ne zaman onaylanır?"
 },
 "عندما توافق الإدارة على أول إعلان له. عندها يمكنه رؤية بيانات تواصل الأئمة المعتمدين.": {
  "en": "When its first ad is approved. From then on it can see the contact details of verified imams.",
  "fr": "Lorsque sa première annonce est validée. Il peut alors voir les coordonnées des imams vérifiés.",
  "de": "Sobald die erste Anzeige freigegeben ist. Dann sieht es die Kontaktdaten geprüfter Imame.",
  "tr": "İlk ilanı onaylandığında. Bundan sonra onaylı imamların iletişim bilgilerini görebilir."
 },
 "هل يمكنني حذف حسابي؟": {
  "en": "Can I delete my account?",
  "fr": "Puis-je supprimer mon compte ?",
  "de": "Kann ich mein Konto löschen?",
  "tr": "Hesabımı silebilir miyim?"
 },
 "نعم، في أي وقت من قائمة الحساب. يختفي ملفك وإعلاناتك العامة عادة خلال ساعة، وقد يستغرق ذلك وقتاً أطول أثناء الأعطال. يُحذف كل شيء نهائياً بعد سبعة أيام، ويمكنك استرجاع حسابك قبل ذلك بتسجيل الدخول.": {
  "en": "Yes, from the account menu. Your public profile and ads normally disappear within an hour, but may take longer during outages. Everything is deleted permanently after seven days; you can restore your account before then by signing in.",
  "fr": "Oui, depuis le menu du compte. Votre profil public et vos annonces disparaissent normalement en une heure, mais cela peut prendre plus longtemps en cas de panne. Tout est supprimé après sept jours ; vous pouvez restaurer votre compte avant en vous connectant.",
  "de": "Ja, über das Kontomenü. Ihr öffentliches Profil und Ihre Anzeigen verschwinden normalerweise innerhalb einer Stunde, bei Störungen kann es länger dauern. Nach sieben Tagen wird alles endgültig gelöscht; bis dahin können Sie Ihr Konto wiederherstellen.",
  "tr": "Evet, hesap menüsünden. Herkese açık profiliniz ve ilanlarınız normalde bir saat içinde kaybolur, ancak kesintilerde daha uzun sürebilir. Her şey yedi gün sonra kalıcı olarak silinir; öncesinde hesabınızı geri yükleyebilirsiniz."
 },
 "السلام عليكم ورحمة الله وبركاته، أتشرف بالتقدم بملفي لشغل هذه الإمامة لدى جمعيتكم الموقرة.": {
  "en": "Peace be upon you. I am honoured to submit my profile for this imam position at your esteemed association.",
  "fr": "Que la paix soit sur vous. J'ai l'honneur de présenter mon profil pour ce poste d'imam au sein de votre association.",
  "de": "Friede sei mit Ihnen. Ich bewerbe mich hiermit mit meinem Profil um diese Imamstelle in Ihrem geschätzten Verein.",
  "tr": "Esselâmü aleyküm. Derneğinizdeki bu imamlık görevi için profilimle başvurmaktan onur duyarım."
 },
 "تأكيد التقديم": {
  "en": "Confirm application",
  "fr": "Confirmer la candidature",
  "de": "Bewerbung bestätigen",
  "tr": "Başvuruyu onayla"
 },
 "إرسال ملفك إلى لجنة المسجد": {
  "en": "Send your profile to the mosque committee",
  "fr": "Envoyer votre profil au comité de la mosquée",
  "de": "Profil an den Moscheevorstand senden",
  "tr": "Profilinizi cami yönetimine gönderin"
 },
 "المسجد والجهة المعلنة:": {
  "en": "Mosque and advertiser:",
  "fr": "Mosquée et annonceur :",
  "de": "Moschee und Anbieter:",
  "tr": "Cami ve ilan sahibi:"
 },
 "نوع الاحتياج:": {
  "en": "Type of need:",
  "fr": "Type de besoin :",
  "de": "Art des Bedarfs:",
  "tr": "İhtiyaç türü:"
 },
 "الرواية:": {
  "en": "Riwaya:",
  "fr": "Lecture (riwaya) :",
  "de": "Lesart:",
  "tr": "Kıraat:"
 },
 "رواية {name}": {
  "en": "{name} riwaya",
  "fr": "Lecture {name}",
  "de": "Lesart {name}",
  "tr": "{name} kıraati"
 },
 "سيطّلع المسجد على ملفك العام (السيرة، التلاوة) وبيانات تواصلك بعد توثيقه.": {
  "en": "The mosque will see your public profile (CV, recitation) and, once verified, your contact details.",
  "fr": "La mosquée verra votre profil public (CV, récitation) et, une fois vérifiée, vos coordonnées.",
  "de": "Die Moschee sieht Ihr öffentliches Profil (Lebenslauf, Rezitation) und nach ihrer Prüfung Ihre Kontaktdaten.",
  "tr": "Cami herkese açık profilinizi (özgeçmiş, kıraat) ve onaylandıktan sonra iletişim bilgilerinizi görür."
 },
 "رسالة إلى لجنة المسجد (اختياري):": {
  "en": "Message to the mosque committee (optional):",
  "fr": "Message au comité de la mosquée (facultatif) :",
  "de": "Nachricht an den Moscheevorstand (optional):",
  "tr": "Cami yönetimine mesaj (isteğe bağlı):"
 },
 "إلغاء": {
  "en": "Cancel",
  "fr": "Annuler",
  "de": "Abbrechen",
  "tr": "İptal"
 },
 "إرسال طلب الترشح": {
  "en": "Send application",
  "fr": "Envoyer la candidature",
  "de": "Bewerbung senden",
  "tr": "Başvuruyu gönder"
 },
 "جاري تحميل بيانات التواصل…": {
  "en": "Loading contact details…",
  "fr": "Chargement des coordonnées…",
  "de": "Kontaktdaten werden geladen…",
  "tr": "İletişim bilgileri yükleniyor…"
 },
 "لم تُضف بيانات تواصل بعد.": {
  "en": "No contact details added yet.",
  "fr": "Aucune coordonnée pour l'instant.",
  "de": "Noch keine Kontaktdaten.",
  "tr": "Henüz iletişim bilgisi eklenmedi."
 },
 "المسؤول:": {
  "en": "Contact person:",
  "fr": "Responsable :",
  "de": "Ansprechpartner:",
  "tr": "Sorumlu:"
 },
 "واتساب": {
  "en": "WhatsApp",
  "fr": "WhatsApp",
  "de": "WhatsApp",
  "tr": "WhatsApp"
 },
 "هاتف": {
  "en": "Phone",
  "fr": "Téléphone",
  "de": "Telefon",
  "tr": "Telefon"
 },
 "إيميل": {
  "en": "E-mail",
  "fr": "E-mail",
  "de": "E-Mail",
  "tr": "E-posta"
 },
 "تعذرت المشاركة. استعمل زر «فتح الملف» ثم احفظه.": {
  "en": "Sharing failed. Use «Open file» and save it.",
  "fr": "Le partage a échoué. Utilisez « Ouvrir le fichier » puis enregistrez-le.",
  "de": "Teilen fehlgeschlagen. Nutzen Sie „Datei öffnen“ und speichern Sie sie.",
  "tr": "Paylaşılamadı. «Dosyayı aç» düğmesini kullanıp kaydedin."
 },
 "الملف جاهز": {
  "en": "The file is ready",
  "fr": "Le fichier est prêt",
  "de": "Die Datei ist fertig",
  "tr": "Dosya hazır"
 },
 "حفظ أو مشاركة": {
  "en": "Save or share",
  "fr": "Enregistrer ou partager",
  "de": "Speichern oder teilen",
  "tr": "Kaydet veya paylaş"
 },
 "فتح ملف PDF": {
  "en": "Open PDF",
  "fr": "Ouvrir le PDF",
  "de": "PDF öffnen",
  "tr": "PDF'yi aç"
 },
 "فتح الصورة": {
  "en": "Open image",
  "fr": "Ouvrir l'image",
  "de": "Bild öffnen",
  "tr": "Görseli aç"
 },
 "اختر «حفظ في الملفات» أو «حفظ الصورة»، أو أرسله مباشرة عبر واتساب.": {
  "en": "Choose «Save to Files» or «Save image», or send it straight via WhatsApp.",
  "fr": "Choisissez « Enregistrer dans Fichiers » ou « Enregistrer l'image », ou envoyez-le directement par WhatsApp.",
  "de": "Wählen Sie „In Dateien sichern“ oder „Bild sichern“ – oder senden Sie es direkt per WhatsApp.",
  "tr": "«Dosyalara kaydet» ya da «Görseli kaydet»i seçin veya doğrudan WhatsApp ile gönderin."
 },
 "يُفتح الملف في صفحة جديدة؛ اضغط زر المشاركة في المتصفح ثم «حفظ».": {
  "en": "The file opens in a new page; tap the browser's share button, then «Save».",
  "fr": "Le fichier s'ouvre dans une nouvelle page ; touchez le bouton Partager du navigateur puis « Enregistrer ».",
  "de": "Die Datei öffnet sich in einer neuen Seite; tippen Sie auf Teilen im Browser und dann auf „Sichern“.",
  "tr": "Dosya yeni sayfada açılır; tarayıcının paylaş düğmesine, ardından «Kaydet»e dokunun."
 },
 "تربط الأئمة والقرّاء بالمساجد في أوروبا": {
  "en": "Connecting imams and reciters with mosques in Europe",
  "fr": "Relie imams et récitants aux mosquées en Europe",
  "de": "Verbindet Imame und Rezitatoren mit Moscheen in Europa",
  "tr": "İmam ve kurraları Avrupa'daki camilerle buluşturur"
 },
 "حتى الآن": {
  "en": "present",
  "fr": "aujourd'hui",
  "de": "heute",
  "tr": "halen"
 },
 "حاصل على شواهد / إجازات": {
  "en": "Holds certificates / ijazas",
  "fr": "Titulaire de diplômes / ijazas",
  "de": "Besitzt Zeugnisse / Idschazas",
  "tr": "Belge / icazet sahibi"
 },
 "✓ موثق": {
  "en": "✓ Verified",
  "fr": "✓ Vérifié",
  "de": "✓ Geprüft",
  "tr": "✓ Onaylı"
 },
 "المعلومات الشخصية": {
  "en": "Personal details",
  "fr": "Informations personnelles",
  "de": "Persönliche Angaben",
  "tr": "Kişisel bilgiler"
 },
 "{n} سنة": {
  "en": "{n} years",
  "fr": "{n} ans",
  "de": "{n} Jahre",
  "tr": "{n} yaş"
 },
 "الجنسية: {v}": {
  "en": "Nationality: {v}",
  "fr": "Nationalité : {v}",
  "de": "Staatsangehörigkeit: {v}",
  "tr": "Uyruk: {v}"
 },
 "مقيم في: {v}": {
  "en": "Lives in: {v}",
  "fr": "Réside à : {v}",
  "de": "Wohnort: {v}",
  "tr": "İkamet: {v}"
 },
 "المؤهلات القرآنية": {
  "en": "Quranic qualifications",
  "fr": "Qualifications coraniques",
  "de": "Koran-Qualifikationen",
  "tr": "Kur'an nitelikleri"
 },
 "اللغات": {
  "en": "Languages",
  "fr": "Langues",
  "de": "Sprachen",
  "tr": "Diller"
 },
 "(اللغة الأم)": {
  "en": "(mother tongue)",
  "fr": "(langue maternelle)",
  "de": "(Muttersprache)",
  "tr": "(ana dil)"
 },
 "المستوى {n} من 5": {
  "en": "Level {n} of 5",
  "fr": "Niveau {n} sur 5",
  "de": "Stufe {n} von 5",
  "tr": "Seviye {n} / 5"
 },
 "يفضّل الإمامة في": {
  "en": "Would like to serve in",
  "fr": "Souhaite exercer en",
  "de": "Möchte tätig sein in",
  "tr": "Görev yapmak istediği yer"
 },
 "رمز QR لملف الإمام على منصة أئمة": {
  "en": "QR code of the imam's profile on Aemmah",
  "fr": "Code QR du profil de l'imam sur Aemmah",
  "de": "QR-Code des Imam-Profils auf Aemmah",
  "tr": "İmamın Aemmah profilinin QR kodu"
 },
 "امسح الرمز لعرض الملف كاملاً على منصة أئمة": {
  "en": "Scan the code to see the full profile on Aemmah",
  "fr": "Scannez le code pour voir le profil complet sur Aemmah",
  "de": "Code scannen, um das ganze Profil auf Aemmah zu sehen",
  "tr": "Profilin tamamını Aemmah'da görmek için kodu okutun"
 },
 "الخبرات العملية": {
  "en": "Work experience",
  "fr": "Expérience",
  "de": "Berufserfahrung",
  "tr": "İş tecrübesi"
 },
 "الوظيفة الحالية": {
  "en": "Current position",
  "fr": "Poste actuel",
  "de": "Aktuelle Tätigkeit",
  "tr": "Mevcut görev"
 },
 "المؤهل العلمي": {
  "en": "Education",
  "fr": "Formation",
  "de": "Ausbildung",
  "tr": "Eğitim"
 },
 "المؤهل": {
  "en": "Qualification",
  "fr": "Diplôme",
  "de": "Abschluss",
  "tr": "Diploma"
 },
 "الرواية": {
  "en": "Riwaya",
  "fr": "Lecture (riwaya)",
  "de": "Lesart",
  "tr": "Kıraat"
 },
 "الشواهد والإجازات": {
  "en": "Certificates and ijazas",
  "fr": "Diplômes et ijazas",
  "de": "Zeugnisse und Idschazas",
  "tr": "Belgeler ve icazetler"
 },
 "نعم": {
  "en": "Yes",
  "fr": "Oui",
  "de": "Ja",
  "tr": "Evet"
 },
 "لا": {
  "en": "No",
  "fr": "Non",
  "de": "Nein",
  "tr": "Hayır"
 },
 "الشهادات والإجازات": {
  "en": "Certificates and ijazas",
  "fr": "Diplômes et ijazas",
  "de": "Zeugnisse und Idschazas",
  "tr": "Belgeler ve icazetler"
 },
 "الإقامة والتأشيرة": {
  "en": "Residence and visa",
  "fr": "Séjour et visa",
  "de": "Aufenthalt und Visum",
  "tr": "İkamet ve vize"
 },
 "الوضع": {
  "en": "Status",
  "fr": "Situation",
  "de": "Status",
  "tr": "Durum"
 },
 "الدول المفضلة": {
  "en": "Preferred countries",
  "fr": "Pays souhaités",
  "de": "Bevorzugte Länder",
  "tr": "Tercih edilen ülkeler"
 },
 "التفرغ": {
  "en": "Availability",
  "fr": "Disponibilité",
  "de": "Verfügbarkeit",
  "tr": "Müsaitlik"
 },
 "الحالة": {
  "en": "Status",
  "fr": "Statut",
  "de": "Status",
  "tr": "Durum"
 },
 "الالتزام في رمضان": {
  "en": "Ramadan commitment",
  "fr": "Engagement pendant le Ramadan",
  "de": "Verpflichtung im Ramadan",
  "tr": "Ramazan taahhüdü"
 },
 "متاح للتعاقد ابتداءً من": {
  "en": "Available for a contract from",
  "fr": "Disponible pour un contrat à partir du",
  "de": "Für einen Vertrag verfügbar ab",
  "tr": "Sözleşme için müsait olduğu tarih"
 },
 "خطيب جمعة": {
  "en": "Friday preacher",
  "fr": "Prédicateur du vendredi",
  "de": "Freitagsprediger",
  "tr": "Cuma hatibi"
 },
 "نوع الخطابة": {
  "en": "Type of preaching",
  "fr": "Type de prédication",
  "de": "Art der Predigttätigkeit",
  "tr": "Hatiplik türü"
 },
 "مكان الخطابة": {
  "en": "Where he preaches",
  "fr": "Lieux de prédication",
  "de": "Predigtorte",
  "tr": "Hutbe okuyacağı yerler"
 },
 "السيارة": {
  "en": "Car",
  "fr": "Voiture",
  "de": "Auto",
  "tr": "Araba"
 },
 "عنده سيارة": {
  "en": "Has a car",
  "fr": "Dispose d'une voiture",
  "de": "Hat ein Auto",
  "tr": "Arabası var"
 },
 "ليس عنده سيارة": {
  "en": "No car",
  "fr": "Pas de voiture",
  "de": "Kein Auto",
  "tr": "Arabası yok"
 },
 "نموذج من التلاوة": {
  "en": "Recitation sample",
  "fr": "Exemple de récitation",
  "de": "Rezitationsbeispiel",
  "tr": "Kıraat örneği"
 },
 "السيرة الذاتية للشيخ {name} — إمام وقارئ ({riwaya}).": {
  "en": "CV of Sheikh {name} — imam and reciter ({riwaya}).",
  "fr": "CV de Cheikh {name} — imam et récitant ({riwaya}).",
  "de": "Lebenslauf von Scheich {name} – Imam und Rezitator ({riwaya}).",
  "tr": "Şeyh {name} özgeçmişi — imam ve kurra ({riwaya})."
 },
 "منصة أئمة تربط الأئمة والقرّاء بالمساجد في أوروبا:": {
  "en": "Aemmah connects imams and reciters with mosques in Europe:",
  "fr": "Aemmah relie imams et récitants aux mosquées en Europe :",
  "de": "Aemmah verbindet Imame und Rezitatoren mit Moscheen in Europa:",
  "tr": "Aemmah, imam ve kurraları Avrupa'daki camilerle buluşturur:"
 },
 "تعذر إنشاء ملف السيرة الذاتية. حاول مرة أخرى.": {
  "en": "Could not create the CV file. Please try again.",
  "fr": "Impossible de créer le CV. Réessayez.",
  "de": "Der Lebenslauf konnte nicht erstellt werden. Bitte erneut versuchen.",
  "tr": "Özgeçmiş dosyası oluşturulamadı. Lütfen tekrar deneyin."
 },
 "تعذر تحميل بيانات التواصل": {
  "en": "Could not load the contact details",
  "fr": "Impossible de charger les coordonnées",
  "de": "Kontaktdaten konnten nicht geladen werden",
  "tr": "İletişim bilgileri yüklenemedi"
 },
 "تواصل من إدارة مسجد عبر منصة أئمة - {name}": {
  "en": "Contact from a mosque committee via Aemmah - {name}",
  "fr": "Contact d'une mosquée via Aemmah - {name}",
  "de": "Kontakt eines Moscheevorstands über Aemmah - {name}",
  "tr": "Aemmah üzerinden cami yönetiminden iletişim - {name}"
 },
 "بيانات التواصل محمية": {
  "en": "Contact details are protected",
  "fr": "Coordonnées protégées",
  "de": "Kontaktdaten sind geschützt",
  "tr": "İletişim bilgileri korunuyor"
 },
 "ستظهر لك أرقام التواصل بعد أن توافق الإدارة على إعلان مسجدك.": {
  "en": "You will see the contact details once your mosque's ad is approved.",
  "fr": "Les coordonnées s'afficheront dès que l'annonce de votre mosquée sera validée.",
  "de": "Die Kontaktdaten erscheinen, sobald die Anzeige Ihrer Moschee freigegeben ist.",
  "tr": "Caminizin ilanı onaylandığında iletişim bilgilerini göreceksiniz."
 },
 "لا تظهر أرقام الهاتف والبريد إلا للمساجد التي وثقتها الإدارة.": {
  "en": "Phone numbers and e-mails are shown only to mosques verified by us.",
  "fr": "Les numéros et e-mails ne sont visibles que par les mosquées vérifiées.",
  "de": "Telefonnummern und E-Mails sehen nur von uns geprüfte Moscheen.",
  "tr": "Telefon ve e-postalar yalnızca onaylı camilere gösterilir."
 },
 "تلاوة {name}": {
  "en": "Recitation by {name}",
  "fr": "Récitation de {name}",
  "de": "Rezitation von {name}",
  "tr": "{name} kıraati"
 },
 "فتح في يوتيوب": {
  "en": "Open on YouTube",
  "fr": "Ouvrir sur YouTube",
  "de": "Auf YouTube öffnen",
  "tr": "YouTube'da aç"
 },
 "جاري تحميل التسجيل…": {
  "en": "Loading the recording…",
  "fr": "Chargement de l'enregistrement…",
  "de": "Aufnahme wird geladen…",
  "tr": "Kayıt yükleniyor…"
 },
 "التسجيل متاح لـ «{who}» حسب اختيار الإمام.": {
  "en": "The recording is available to «{who}», as chosen by the imam.",
  "fr": "L'enregistrement est accessible à « {who} », selon le choix de l'imam.",
  "de": "Die Aufnahme ist laut Wahl des Imams für „{who}“ verfügbar.",
  "tr": "Kayıt, imamın tercihine göre «{who}» için açık."
 },
 " سجّل دخولك للاستماع.": {
  "en": " Sign in to listen.",
  "fr": " Connectez-vous pour écouter.",
  "de": " Melden Sie sich an, um zuzuhören.",
  "tr": " Dinlemek için giriş yapın."
 },
 "السيرة الذاتية: {name}": {
  "en": "CV: {name}",
  "fr": "CV : {name}",
  "de": "Lebenslauf: {name}",
  "tr": "Özgeçmiş: {name}"
 },
 "مشاركة": {
  "en": "Share",
  "fr": "Partager",
  "de": "Teilen",
  "tr": "Paylaş"
 },
 "تحميل كصورة": {
  "en": "Download as image",
  "fr": "Télécharger en image",
  "de": "Als Bild herunterladen",
  "tr": "Görsel olarak indir"
 },
 "صورة": {
  "en": "Image",
  "fr": "Image",
  "de": "Bild",
  "tr": "Görsel"
 },
 "تحميل PDF": {
  "en": "Download PDF",
  "fr": "Télécharger le PDF",
  "de": "PDF herunterladen",
  "tr": "PDF indir"
 },
 "نسخ رابط الملف": {
  "en": "Copy profile link",
  "fr": "Copier le lien du profil",
  "de": "Profil-Link kopieren",
  "tr": "Profil bağlantısını kopyala"
 },
 "نسخ الرابط": {
  "en": "Copy link",
  "fr": "Copier le lien",
  "de": "Link kopieren",
  "tr": "Bağlantıyı kopyala"
 },
 "هذا الملف قيد المراجعة ولا يظهر للعموم بعد.": {
  "en": "This profile is under review and not public yet.",
  "fr": "Ce profil est en cours de vérification et n'est pas encore public.",
  "de": "Dieses Profil wird geprüft und ist noch nicht öffentlich.",
  "tr": "Bu profil inceleniyor ve henüz herkese açık değil."
 },
 "هذا الملف غير معتمد.": {
  "en": "This profile is not approved.",
  "fr": "Ce profil n'est pas validé.",
  "de": "Dieses Profil ist nicht freigegeben.",
  "tr": "Bu profil onaylanmadı."
 },
 "الوثائق المرفوعة (لا يراها غيرك والإدارة):": {
  "en": "Uploaded documents (only you and our team can see them):",
  "fr": "Documents envoyés (visibles par vous et l'équipe uniquement) :",
  "de": "Hochgeladene Dokumente (nur für Sie und das Team sichtbar):",
  "tr": "Yüklenen belgeler (yalnızca siz ve yönetim görebilir):"
 },
 "، ": {
  "en": ", ",
  "fr": ", ",
  "de": ", ",
  "tr": ", "
 },
 "تعديل الملف": {
  "en": "Edit profile",
  "fr": "Modifier le profil",
  "de": "Profil bearbeiten",
  "tr": "Profili düzenle"
 },
 "إبلاغ الإدارة": {
  "en": "Report to the team",
  "fr": "Signaler",
  "de": "Melden",
  "tr": "Yönetime bildir"
 },
 "إرسال طلب تواصل للشيخ": {
  "en": "Send a contact request to the sheikh",
  "fr": "Envoyer une demande de contact",
  "de": "Kontaktanfrage an den Scheich senden",
  "tr": "Şeyhe iletişim talebi gönder"
 },
 "تسجيل الدخول للتواصل": {
  "en": "Sign in to get in touch",
  "fr": "Connectez-vous pour contacter",
  "de": "Zum Kontaktieren anmelden",
  "tr": "İletişim için giriş yapın"
 },
 "المساجد والجمعيات التي تبحث عن إمام — تقدّم إليها": {
  "en": "Mosques and associations looking for an imam — apply to them",
  "fr": "Mosquées et associations qui cherchent un imam — postulez",
  "de": "Moscheen und Vereine, die einen Imam suchen – bewerben Sie sich",
  "tr": "İmam arayan camiler ve dernekler — başvurun"
 },
 "ملفك كإمام، وطلباتك، ورسائلك": {
  "en": "Your imam profile, your applications and your messages",
  "fr": "Votre profil d'imam, vos candidatures et vos messages",
  "de": "Ihr Imam-Profil, Ihre Bewerbungen und Nachrichten",
  "tr": "İmam profiliniz, başvurularınız ve mesajlarınız"
 },
 "طلباتي ({n})": {
  "en": "My applications ({n})",
  "fr": "Mes candidatures ({n})",
  "de": "Meine Bewerbungen ({n})",
  "tr": "Başvurularım ({n})"
 },
 "علبة الرسائل": {
  "en": "Messages",
  "fr": "Messages",
  "de": "Nachrichten",
  "tr": "Mesajlar"
 },
 "انشر ملفك كإمام للمساجد": {
  "en": "Publish your imam profile for mosques",
  "fr": "Publiez votre profil d'imam pour les mosquées",
  "de": "Veröffentlichen Sie Ihr Imam-Profil für Moscheen",
  "tr": "İmam profilinizi camiler için yayınlayın"
 },
 "أنشئ سيرتك (الرواية، الخبرات، الشهادات، عيّنة التلاوة) لتراها المساجد والجمعيات بعد مراجعة الإدارة، وتستطيع التقديم على إعلاناتها.": {
  "en": "Create your CV (riwaya, experience, certificates, recitation sample) so that mosques and associations can see it after review, and apply to their ads.",
  "fr": "Créez votre CV (lecture, expérience, diplômes, extrait de récitation) pour que les mosquées et associations le voient après vérification, et postulez à leurs annonces.",
  "de": "Erstellen Sie Ihren Lebenslauf (Lesart, Erfahrung, Zeugnisse, Rezitationsprobe), damit Moscheen und Vereine ihn nach der Prüfung sehen, und bewerben Sie sich auf ihre Anzeigen.",
  "tr": "Özgeçmişinizi (kıraat, tecrübe, belgeler, kıraat örneği) oluşturun; inceleme sonrası camiler ve dernekler görsün, ilanlarına başvurun."
 },
 "إنشاء ملفي ونشره": {
  "en": "Create and publish my profile",
  "fr": "Créer et publier mon profil",
  "de": "Profil erstellen und veröffentlichen",
  "tr": "Profilimi oluştur ve yayınla"
 },
 "ملفك منشور للمساجد": {
  "en": "Your profile is published for mosques",
  "fr": "Votre profil est publié pour les mosquées",
  "de": "Ihr Profil ist für Moscheen veröffentlicht",
  "tr": "Profiliniz camiler için yayında"
 },
 "ملفك محفوظ لكنه مخفي عن المساجد. اضغط «نشر ملفي» ليظهر من جديد.": {
  "en": "Your profile is saved but hidden from mosques. Press «Publish my profile» to show it again.",
  "fr": "Votre profil est enregistré mais masqué. Appuyez sur « Publier mon profil » pour le réafficher.",
  "de": "Ihr Profil ist gespeichert, aber für Moscheen ausgeblendet. Tippen Sie auf „Profil veröffentlichen“, um es wieder anzuzeigen.",
  "tr": "Profiliniz kayıtlı ama camilerden gizli. Yeniden göstermek için «Profilimi yayınla»ya basın."
 },
 "تراه المساجد والجمعيات في قائمة الأئمة المتاحين، ويمكنها التواصل معك.": {
  "en": "Mosques and associations see it in the list of available imams and can contact you.",
  "fr": "Les mosquées et associations le voient dans la liste des imams disponibles et peuvent vous contacter.",
  "de": "Moscheen und Vereine sehen es in der Liste verfügbarer Imame und können Sie kontaktieren.",
  "tr": "Camiler ve dernekler onu müsait imamlar listesinde görür ve sizinle iletişime geçebilir."
 },
 "راسل الإدارة لمعرفة السبب، ثم عدّل ملفك.": {
  "en": "Contact the team to find out why, then edit your profile.",
  "fr": "Contactez l'équipe pour en connaître la raison, puis modifiez votre profil.",
  "de": "Schreiben Sie dem Team, um den Grund zu erfahren, und bearbeiten Sie dann Ihr Profil.",
  "tr": "Nedenini öğrenmek için yönetime yazın, ardından profilinizi düzenleyin."
 },
 "سيظهر ملفك للمساجد فور موافقة الإدارة عليه.": {
  "en": "Your profile will be shown to mosques as soon as the team approves it.",
  "fr": "Votre profil sera visible par les mosquées dès sa validation par l'équipe.",
  "de": "Ihr Profil wird Moscheen angezeigt, sobald das Team es freigibt.",
  "tr": "Profiliniz yönetim onaylar onaylamaz camilere gösterilecek."
 },
 "نشر ملفي للمساجد": {
  "en": "Publish my profile",
  "fr": "Publier mon profil",
  "de": "Profil veröffentlichen",
  "tr": "Profilimi yayınla"
 },
 "إيقاف النشر مؤقتاً": {
  "en": "Pause publishing",
  "fr": "Suspendre la publication",
  "de": "Veröffentlichung pausieren",
  "tr": "Yayını duraklat"
 },
 "ملفي الشخصي كإمام ({name})": {
  "en": "My imam profile ({name})",
  "fr": "Mon profil d'imam ({name})",
  "de": "Mein Imam-Profil ({name})",
  "tr": "İmam profilim ({name})"
 },
 "تحكم في بياناتك وسيرتك الذاتية وحالة تفرغك أمام المساجد": {
  "en": "Manage your details, CV and availability shown to mosques",
  "fr": "Gérez vos informations, votre CV et votre disponibilité visibles par les mosquées",
  "de": "Verwalten Sie Ihre Daten, Ihren Lebenslauf und Ihre Verfügbarkeit für Moscheen",
  "tr": "Camilerin gördüğü bilgilerinizi, özgeçmişinizi ve müsaitliğinizi yönetin"
 },
 "العمر: {n} سنة": {
  "en": "Age: {n} years",
  "fr": "Âge : {n} ans",
  "de": "Alter: {n} Jahre",
  "tr": "Yaş: {n}"
 },
 "تعديل بيانات ملفي": {
  "en": "Edit my profile details",
  "fr": "Modifier mon profil",
  "de": "Profildaten bearbeiten",
  "tr": "Profil bilgilerimi düzenle"
 },
 "معاينة الملف": {
  "en": "Preview profile",
  "fr": "Aperçu du profil",
  "de": "Profilvorschau",
  "tr": "Profili önizle"
 },
 "حالة التفرغ التي تراها المساجد:": {
  "en": "Availability shown to mosques:",
  "fr": "Disponibilité visible par les mosquées :",
  "de": "Verfügbarkeit, die Moscheen sehen:",
  "tr": "Camilerin gördüğü müsaitlik:"
 },
 "متاح حالياً": {
  "en": "Available now",
  "fr": "Disponible maintenant",
  "de": "Jetzt verfügbar",
  "tr": "Şu an müsait"
 },
 "للإمامة الدائمة أو لرمضان": {
  "en": "For a permanent post or for Ramadan",
  "fr": "Pour un poste permanent ou le Ramadan",
  "de": "Für eine feste Stelle oder den Ramadan",
  "tr": "Daimi görev veya Ramazan için"
 },
 "متاح لرمضان فقط": {
  "en": "Ramadan only",
  "fr": "Ramadan uniquement",
  "de": "Nur für Ramadan",
  "tr": "Yalnızca Ramazan"
 },
 "صلاة التراويح وشهر رمضان": {
  "en": "Tarawih prayer and the month of Ramadan",
  "fr": "Prière de Tarawih et mois de Ramadan",
  "de": "Tarawih-Gebet und Monat Ramadan",
  "tr": "Teravih namazı ve Ramazan ayı"
 },
 "ملتزم في رمضان ومتاح بعده": {
  "en": "Committed in Ramadan, available afterwards",
  "fr": "Engagé pendant le Ramadan, disponible ensuite",
  "de": "Im Ramadan gebunden, danach verfügbar",
  "tr": "Ramazan'da görevli, sonrasında müsait"
 },
 "للتعاقد الرسمي بعد العيد": {
  "en": "For a formal contract after Eid",
  "fr": "Pour un contrat après l'Aïd",
  "de": "Für einen festen Vertrag nach dem Fest",
  "tr": "Bayramdan sonra resmi sözleşme için"
 },
 "أين أنت ملتزم في رمضان؟": {
  "en": "Where are you committed during Ramadan?",
  "fr": "Où êtes-vous engagé pendant le Ramadan ?",
  "de": "Wo sind Sie im Ramadan gebunden?",
  "tr": "Ramazan'da nerede görevlisiniz?"
 },
 "مكان الالتزام في رمضان": {
  "en": "Ramadan commitment location",
  "fr": "Lieu de l'engagement pendant le Ramadan",
  "de": "Ort der Ramadan-Verpflichtung",
  "tr": "Ramazan görev yeri"
 },
 "تاريخ التفرغ بعد رمضان": {
  "en": "Available from (after Ramadan)",
  "fr": "Disponible à partir du (après le Ramadan)",
  "de": "Verfügbar ab (nach Ramadan)",
  "tr": "Ramazan sonrası müsaitlik tarihi"
 },
 "حفظ التفاصيل": {
  "en": "Save details",
  "fr": "Enregistrer",
  "de": "Details speichern",
  "tr": "Ayrıntıları kaydet"
 },
 "حذف ملفي نهائياً": {
  "en": "Delete my profile permanently",
  "fr": "Supprimer définitivement mon profil",
  "de": "Profil endgültig löschen",
  "tr": "Profilimi kalıcı olarak sil"
 },
 "المساجد المتاحة حالياً للتقديم ({n})": {
  "en": "Mosques currently open for applications ({n})",
  "fr": "Mosquées ouvertes aux candidatures ({n})",
  "de": "Moscheen, die aktuell Bewerbungen annehmen ({n})",
  "tr": "Şu an başvuru alan camiler ({n})"
 },
 "الدولة:": {
  "en": "Country:",
  "fr": "Pays :",
  "de": "Land:",
  "tr": "Ülke:"
 },
 "جميع الدول ({n})": {
  "en": "All countries ({n})",
  "fr": "Tous les pays ({n})",
  "de": "Alle Länder ({n})",
  "tr": "Tüm ülkeler ({n})"
 },
 "لا توجد إعلانات مساجد منشورة بعد. إن كنت تمثّل مسجداً، انشر أول إعلان.": {
  "en": "No mosque ads published yet. If you represent a mosque, publish the first ad.",
  "fr": "Aucune annonce de mosquée pour l'instant. Si vous représentez une mosquée, publiez la première.",
  "de": "Noch keine Moschee-Anzeigen. Wenn Sie eine Moschee vertreten, veröffentlichen Sie die erste Anzeige.",
  "tr": "Henüz cami ilanı yok. Bir camiyi temsil ediyorsanız ilk ilanı siz yayınlayın."
 },
 "لا توجد إعلانات في هذه الدولة حالياً.": {
  "en": "No ads in this country at the moment.",
  "fr": "Aucune annonce dans ce pays pour le moment.",
  "de": "Derzeit keine Anzeigen in diesem Land.",
  "tr": "Bu ülkede şu an ilan yok."
 },
 "تم التقديم": {
  "en": "Applied",
  "fr": "Candidature envoyée",
  "de": "Beworben",
  "tr": "Başvuruldu"
 },
 "التقديم": {
  "en": "Apply",
  "fr": "Postuler",
  "de": "Bewerben",
  "tr": "Başvur"
 },
 "سجّل دخولك للتقديم": {
  "en": "Sign in to apply",
  "fr": "Connectez-vous pour postuler",
  "de": "Zum Bewerben anmelden",
  "tr": "Başvurmak için giriş yapın"
 },
 "بيانات تواصل المسجد تظهر للأئمة الذين اعتمدت الإدارة ملفاتهم": {
  "en": "Mosque contact details are shown to imams whose profiles the team has approved",
  "fr": "Les coordonnées des mosquées sont visibles par les imams dont le profil est validé",
  "de": "Kontaktdaten der Moscheen sehen nur Imame mit freigegebenem Profil",
  "tr": "Cami iletişim bilgileri profili onaylanmış imamlara gösterilir"
 },
 "سجّل دخولك كإمام لإظهار بيانات تواصل المسجد": {
  "en": "Sign in as an imam to see the mosque's contact details",
  "fr": "Connectez-vous en tant qu'imam pour voir les coordonnées de la mosquée",
  "de": "Melden Sie sich als Imam an, um die Kontaktdaten der Moschee zu sehen",
  "tr": "Caminin iletişim bilgilerini görmek için imam olarak giriş yapın"
 },
 "طلبات الترشح المرسلة ({n})": {
  "en": "Applications sent ({n})",
  "fr": "Candidatures envoyées ({n})",
  "de": "Gesendete Bewerbungen ({n})",
  "tr": "Gönderilen başvurular ({n})"
 },
 "لم ترسل أي طلبات ترشح بعد.": {
  "en": "You have not sent any applications yet.",
  "fr": "Vous n'avez encore envoyé aucune candidature.",
  "de": "Sie haben noch keine Bewerbungen gesendet.",
  "tr": "Henüz başvuru göndermediniz."
 },
 "طلب تواصل رسمي مع الشيخ": {
  "en": "Formal contact request to the sheikh",
  "fr": "Demande de contact officielle au cheikh",
  "de": "Offizielle Kontaktanfrage an den Scheich",
  "tr": "Şeyhe resmi iletişim talebi"
 },
 "المرشح:": {
  "en": "Candidate:",
  "fr": "Candidat :",
  "de": "Kandidat:",
  "tr": "Aday:"
 },
 "يجب أن يكون لديك إعلان مسجد معتمد من الإدارة لإرسال طلبات التواصل.": {
  "en": "You need a mosque ad approved by the team to send contact requests.",
  "fr": "Il faut une annonce de mosquée validée par l'équipe pour envoyer des demandes de contact.",
  "de": "Für Kontaktanfragen brauchen Sie eine vom Team freigegebene Moschee-Anzeige.",
  "tr": "İletişim talebi göndermek için yönetimce onaylanmış bir cami ilanınız olmalı."
 },
 "باسم أي مسجد؟ *": {
  "en": "On behalf of which mosque? *",
  "fr": "Au nom de quelle mosquée ? *",
  "de": "Im Namen welcher Moschee? *",
  "tr": "Hangi cami adına? *"
 },
 "التاريخ المقترح *": {
  "en": "Proposed date *",
  "fr": "Date proposée *",
  "de": "Vorgeschlagenes Datum *",
  "tr": "Önerilen tarih *"
 },
 "التوقيت المقترح *": {
  "en": "Proposed time *",
  "fr": "Heure proposée *",
  "de": "Vorgeschlagene Uhrzeit *",
  "tr": "Önerilen saat *"
 },
 "وسيلة التواصل المفضلة *": {
  "en": "Preferred contact method *",
  "fr": "Moyen de contact préféré *",
  "de": "Bevorzugter Kontaktweg *",
  "tr": "Tercih edilen iletişim yolu *"
 },
 "بريد المسجد الذي سيتواصل عليه الشيخ *": {
  "en": "Mosque e-mail the sheikh will use *",
  "fr": "E-mail de la mosquée pour le cheikh *",
  "de": "E-Mail der Moschee für den Scheich *",
  "tr": "Şeyhin yazacağı cami e-postası *"
 },
 "رقم المسجد الذي سيتواصل عليه الشيخ *": {
  "en": "Mosque number the sheikh will call *",
  "fr": "Numéro de la mosquée pour le cheikh *",
  "de": "Telefonnummer der Moschee für den Scheich *",
  "tr": "Şeyhin arayacağı cami numarası *"
 },
 "رسالة للإمام": {
  "en": "Message to the imam",
  "fr": "Message à l'imam",
  "de": "Nachricht an den Imam",
  "tr": "İmama mesaj"
 },
 "سيتم إرسال الموعد ووسيلة التواصل إلى علبة رسائل الإمام داخل المنصة.": {
  "en": "The appointment and contact method will be sent to the imam's inbox on the platform.",
  "fr": "Le rendez-vous et le moyen de contact seront envoyés dans la messagerie de l'imam sur la plateforme.",
  "de": "Termin und Kontaktweg werden in das Postfach des Imams auf der Plattform gesendet.",
  "tr": "Randevu ve iletişim yolu, imamın platformdaki mesaj kutusuna gönderilecek."
 },
 "إرسال طلب التواصل": {
  "en": "Send contact request",
  "fr": "Envoyer la demande",
  "de": "Kontaktanfrage senden",
  "tr": "İletişim talebini gönder"
 },
 "🎧 عيّنة تلاوة": {
  "en": "🎧 Recitation sample",
  "fr": "🎧 Extrait de récitation",
  "de": "🎧 Rezitationsprobe",
  "tr": "🎧 Kıraat örneği"
 },
 "الجنسية": {
  "en": "Nationality",
  "fr": "Nationalité",
  "de": "Staatsangehörigkeit",
  "tr": "Uyruk"
 },
 "الإقامة": {
  "en": "Residence",
  "fr": "Résidence",
  "de": "Wohnort",
  "tr": "İkamet"
 },
 "يفضّل": {
  "en": "Prefers",
  "fr": "Préfère",
  "de": "Bevorzugt",
  "tr": "Tercih"
 },
 "الإقامة في أوروبا": {
  "en": "Lives in Europe",
  "fr": "Réside en Europe",
  "de": "Wohnt in Europa",
  "tr": "Avrupa'da ikamet"
 },
 "متاح لرمضان فقط (صلاة التراويح)": {
  "en": "Ramadan only (Tarawih prayer)",
  "fr": "Ramadan uniquement (prière de Tarawih)",
  "de": "Nur für Ramadan (Tarawih-Gebet)",
  "tr": "Yalnızca Ramazan (Teravih namazı)"
 },
 "ملتزم في رمضان — متاح للتعاقد: {date}": {
  "en": "Committed in Ramadan — available for a contract: {date}",
  "fr": "Engagé pendant le Ramadan — disponible pour un contrat : {date}",
  "de": "Im Ramadan gebunden – verfügbar für einen Vertrag: {date}",
  "tr": "Ramazan'da görevli — sözleşme için müsait: {date}"
 },
 "بعد العيد": {
  "en": "after Eid",
  "fr": "après l'Aïd",
  "de": "nach dem Fest",
  "tr": "bayramdan sonra"
 },
 "غير متاح حالياً": {
  "en": "Not available at the moment",
  "fr": "Indisponible pour le moment",
  "de": "Derzeit nicht verfügbar",
  "tr": "Şu an müsait değil"
 },
 "متاح حالياً لصلاة التراويح أو التعاقد الدائم": {
  "en": "Available now for Tarawih or a permanent contract",
  "fr": "Disponible pour le Tarawih ou un contrat permanent",
  "de": "Jetzt verfügbar für Tarawih oder eine feste Stelle",
  "tr": "Teravih veya daimi sözleşme için şu an müsait"
 },
 "السيرة الكاملة والتلاوة": {
  "en": "Full CV and recitation",
  "fr": "CV complet et récitation",
  "de": "Vollständiger Lebenslauf und Rezitation",
  "tr": "Tam özgeçmiş ve kıraat"
 },
 "إبلاغ": {
  "en": "Report",
  "fr": "Signaler",
  "de": "Melden",
  "tr": "Bildir"
 },
 "إعلان {name}": {
  "en": "Ad: {name}",
  "fr": "Annonce : {name}",
  "de": "Anzeige: {name}",
  "tr": "İlan: {name}"
 },
 "الرواية المطلوبة": {
  "en": "Required riwaya",
  "fr": "Lecture requise",
  "de": "Gewünschte Lesart",
  "tr": "İstenen kıraat"
 },
 "السكن": {
  "en": "Housing",
  "fr": "Logement",
  "de": "Unterkunft",
  "tr": "Konut"
 },
 "متوفر": {
  "en": "Provided",
  "fr": "Fourni",
  "de": "Vorhanden",
  "tr": "Var"
 },
 "غير متوفر": {
  "en": "Not provided",
  "fr": "Non fourni",
  "de": "Nicht vorhanden",
  "tr": "Yok"
 },
 "الراتب والمزايا": {
  "en": "Salary and benefits",
  "fr": "Salaire et avantages",
  "de": "Gehalt und Leistungen",
  "tr": "Maaş ve imkânlar"
 },
 "الإعلان الكامل": {
  "en": "Full ad",
  "fr": "Annonce complète",
  "de": "Vollständige Anzeige",
  "tr": "İlanın tamamı"
 },
 "يتوفر سكن للإمام": {
  "en": "Housing provided for the imam",
  "fr": "Logement fourni à l'imam",
  "de": "Unterkunft für den Imam vorhanden",
  "tr": "İmama konut sağlanıyor"
 },
 "✓ معتمد": {
  "en": "✓ Approved",
  "fr": "✓ Validé",
  "de": "✓ Freigegeben",
  "tr": "✓ Onaylı"
 },
 "الإعلان مغلق حالياً": {
  "en": "This ad is currently closed",
  "fr": "Cette annonce est actuellement fermée",
  "de": "Diese Anzeige ist derzeit geschlossen",
  "tr": "Bu ilan şu an kapalı"
 },
 "الموقع": {
  "en": "Location",
  "fr": "Lieu",
  "de": "Ort",
  "tr": "Konum"
 },
 "التواصل": {
  "en": "Contact",
  "fr": "Contact",
  "de": "Kontakt",
  "tr": "İletişim"
 },
 "بيانات التواصل متاحة للأئمة المعتمدين على منصة أئمة.": {
  "en": "Contact details are available to approved imams on Aemmah.",
  "fr": "Les coordonnées sont accessibles aux imams validés sur Aemmah.",
  "de": "Kontaktdaten sind für freigegebene Imame auf Aemmah sichtbar.",
  "tr": "İletişim bilgileri Aemmah'taki onaylı imamlara açıktır."
 },
 "ما يقدمه المسجد": {
  "en": "What the mosque offers",
  "fr": "Ce que propose la mosquée",
  "de": "Was die Moschee bietet",
  "tr": "Caminin sundukları"
 },
 "رمز QR لإعلان المسجد على منصة أئمة": {
  "en": "QR code of the mosque's ad on Aemmah",
  "fr": "Code QR de l'annonce de la mosquée sur Aemmah",
  "de": "QR-Code der Moschee-Anzeige auf Aemmah",
  "tr": "Caminin Aemmah ilanının QR kodu"
 },
 "امسح الرمز للتقديم على الإعلان عبر منصة أئمة": {
  "en": "Scan the code to apply via Aemmah",
  "fr": "Scannez le code pour postuler via Aemmah",
  "de": "Code scannen, um sich über Aemmah zu bewerben",
  "tr": "Aemmah üzerinden başvurmak için kodu okutun"
 },
 "تفاصيل الإعلان": {
  "en": "Ad details",
  "fr": "Détails de l'annonce",
  "de": "Anzeigendetails",
  "tr": "İlan ayrıntıları"
 },
 "المطلوب": {
  "en": "Required",
  "fr": "Recherché",
  "de": "Gesucht",
  "tr": "Aranan"
 },
 "المدينة": {
  "en": "City",
  "fr": "Ville",
  "de": "Stadt",
  "tr": "Şehir"
 },
 "غير متوفر (أو بدل سكن)": {
  "en": "Not provided (or housing allowance)",
  "fr": "Non fourni (ou indemnité de logement)",
  "de": "Nicht vorhanden (oder Wohngeld)",
  "tr": "Yok (veya konut yardımı)"
 },
 "الشروط والمؤهلات المطلوبة": {
  "en": "Requirements and qualifications",
  "fr": "Conditions et qualifications",
  "de": "Anforderungen und Qualifikationen",
  "tr": "Şartlar ve nitelikler"
 },
 "للتقديم عبر منصة أئمة التي تربط الأئمة بالمساجد في أوروبا:": {
  "en": "Apply via Aemmah, which connects imams with mosques in Europe:",
  "fr": "Postulez via Aemmah, qui relie les imams aux mosquées en Europe :",
  "de": "Bewerben über Aemmah, das Imame mit Moscheen in Europa verbindet:",
  "tr": "İmamları Avrupa'daki camilerle buluşturan Aemmah üzerinden başvurun:"
 },
 "تعذر إنشاء ملف الإعلان. حاول مرة أخرى.": {
  "en": "Could not create the ad file. Please try again.",
  "fr": "Impossible de créer le fichier de l'annonce. Réessayez.",
  "de": "Die Anzeigendatei konnte nicht erstellt werden. Bitte erneut versuchen.",
  "tr": "İlan dosyası oluşturulamadı. Lütfen tekrar deneyin."
 },
 "تظهر لك أرقام المسجد ومسؤول التواصل بعد أن توافق الإدارة على ملفك كإمام.": {
  "en": "You will see the mosque's numbers and contact person once the team approves your imam profile.",
  "fr": "Les numéros et le responsable de la mosquée s'afficheront dès que votre profil d'imam sera validé.",
  "de": "Telefonnummern und Ansprechpartner der Moschee sehen Sie, sobald Ihr Imam-Profil freigegeben ist.",
  "tr": "Caminin numaralarını ve sorumlusunu imam profiliniz onaylandıktan sonra göreceksiniz."
 },
 "لا تظهر أرقام المسجد ومسؤول التواصل إلا للأئمة الذين اعتمدت الإدارة ملفاتهم.": {
  "en": "Mosque numbers and contact persons are shown only to imams with approved profiles.",
  "fr": "Les numéros et responsables des mosquées ne sont visibles que par les imams validés.",
  "de": "Nummern und Ansprechpartner der Moscheen sehen nur Imame mit freigegebenem Profil.",
  "tr": "Cami numaraları ve sorumluları yalnızca profili onaylı imamlara gösterilir."
 },
 "نسخ رابط الإعلان": {
  "en": "Copy ad link",
  "fr": "Copier le lien de l'annonce",
  "de": "Anzeigen-Link kopieren",
  "tr": "İlan bağlantısını kopyala"
 },
 "هذا الإعلان قيد المراجعة ولا يظهر للعموم بعد.": {
  "en": "This ad is under review and not public yet.",
  "fr": "Cette annonce est en cours de vérification et n'est pas encore publique.",
  "de": "Diese Anzeige wird geprüft und ist noch nicht öffentlich.",
  "tr": "Bu ilan inceleniyor ve henüz herkese açık değil."
 },
 "هذا الإعلان غير معتمد.": {
  "en": "This ad is not approved.",
  "fr": "Cette annonce n'est pas validée.",
  "de": "Diese Anzeige ist nicht freigegeben.",
  "tr": "Bu ilan onaylanmadı."
 },
 "تعديل الإعلان": {
  "en": "Edit ad",
  "fr": "Modifier l'annonce",
  "de": "Anzeige bearbeiten",
  "tr": "İlanı düzenle"
 },
 "التقديم لهذا المسجد": {
  "en": "Apply to this mosque",
  "fr": "Postuler à cette mosquée",
  "de": "Bei dieser Moschee bewerben",
  "tr": "Bu camiye başvur"
 },
 "الأئمة والقرّاء المتاحون — استمع لتلاواتهم واطّلع على سيرهم": {
  "en": "Available imams and reciters — listen to their recitations and read their CVs",
  "fr": "Imams et récitants disponibles — écoutez leurs récitations et consultez leurs CV",
  "de": "Verfügbare Imame und Rezitatoren – hören Sie ihre Rezitationen und lesen Sie ihre Lebensläufe",
  "tr": "Müsait imam ve kurralar — kıraatlerini dinleyin, özgeçmişlerini inceleyin"
 },
 "إعلانات مسجدك، وطلبات الأئمة، ورسائلك": {
  "en": "Your mosque's ads, imam applications and your messages",
  "fr": "Les annonces de votre mosquée, les candidatures et vos messages",
  "de": "Anzeigen Ihrer Moschee, Bewerbungen von Imamen und Ihre Nachrichten",
  "tr": "Caminizin ilanları, imam başvuruları ve mesajlarınız"
 },
 "إضافة إمام": {
  "en": "Add an imam",
  "fr": "Ajouter un imam",
  "de": "Imam hinzufügen",
  "tr": "İmam ekle"
 },
 "إعلاناتي ({n})": {
  "en": "My ads ({n})",
  "fr": "Mes annonces ({n})",
  "de": "Meine Anzeigen ({n})",
  "tr": "İlanlarım ({n})"
 },
 "طلبات الترشيح ({n})": {
  "en": "Applications ({n})",
  "fr": "Candidatures ({n})",
  "de": "Bewerbungen ({n})",
  "tr": "Başvurular ({n})"
 },
 "أرقام هواتف الأئمة وبريدهم تظهر فقط لحسابات المساجد الموثقة من الإدارة.": {
  "en": "Imams' phone numbers and e-mails are shown only to mosque accounts verified by the team.",
  "fr": "Les numéros et e-mails des imams ne sont visibles que par les comptes de mosquée vérifiés.",
  "de": "Telefonnummern und E-Mails der Imame sehen nur vom Team geprüfte Moschee-Konten.",
  "tr": "İmamların telefon ve e-postaları yalnızca yönetimce doğrulanmış cami hesaplarına gösterilir."
 },
 "ابحث بالاسم أو الجنسية أو المدينة أو الصفة...": {
  "en": "Search by name, nationality, city or title...",
  "fr": "Rechercher par nom, nationalité, ville ou titre...",
  "de": "Suche nach Name, Nationalität, Stadt oder Titel...",
  "tr": "Ad, uyruk, şehir veya unvana göre ara..."
 },
 "بحث": {
  "en": "Search",
  "fr": "Rechercher",
  "de": "Suchen",
  "tr": "Ara"
 },
 "بحث متقدم": {
  "en": "Advanced search",
  "fr": "Recherche avancée",
  "de": "Erweiterte Suche",
  "tr": "Gelişmiş arama"
 },
 "حالة التفرغ": {
  "en": "Availability",
  "fr": "Disponibilité",
  "de": "Verfügbarkeit",
  "tr": "Müsaitlik"
 },
 "جميع حالات التفرغ": {
  "en": "All availability states",
  "fr": "Toutes les disponibilités",
  "de": "Alle Verfügbarkeiten",
  "tr": "Tüm müsaitlik durumları"
 },
 "متاح فوراً (رمضان أو عقد دائم)": {
  "en": "Available now (Ramadan or permanent contract)",
  "fr": "Disponible maintenant (Ramadan ou contrat permanent)",
  "de": "Sofort verfügbar (Ramadan oder feste Stelle)",
  "tr": "Hemen müsait (Ramazan veya daimi sözleşme)"
 },
 "متاح لرمضان فقط (التراويح)": {
  "en": "Ramadan only (Tarawih)",
  "fr": "Ramadan uniquement (Tarawih)",
  "de": "Nur Ramadan (Tarawih)",
  "tr": "Yalnızca Ramazan (Teravih)"
 },
 "خطباء الجمعة فقط": {
  "en": "Friday preachers only",
  "fr": "Prédicateurs du vendredi uniquement",
  "de": "Nur Freitagsprediger",
  "tr": "Yalnızca Cuma hatipleri"
 },
 "حالة التأشيرة": {
  "en": "Visa status",
  "fr": "Situation de visa",
  "de": "Visumstatus",
  "tr": "Vize durumu"
 },
 "جميع حالات التأشيرة": {
  "en": "All visa states",
  "fr": "Toutes les situations de visa",
  "de": "Alle Visumstatus",
  "tr": "Tüm vize durumları"
 },
 "مقيم في أوروبا أو لديه فيزا / إقامة": {
  "en": "Lives in Europe or has a visa / residence permit",
  "fr": "Réside en Europe ou a un visa / titre de séjour",
  "de": "Wohnt in Europa oder hat Visum / Aufenthaltstitel",
  "tr": "Avrupa'da ikamet ediyor veya vizesi / oturumu var"
 },
 "يحتاج إجراءات استقدام إلى أوروبا": {
  "en": "Needs to be brought to Europe (visa process)",
  "fr": "Doit être fait venir en Europe (démarches de visa)",
  "de": "Muss nach Europa geholt werden (Visumverfahren)",
  "tr": "Avrupa'ya getirilmesi gerekiyor (vize işlemleri)"
 },
 "جميع الروايات القرآنية": {
  "en": "All Quranic riwayas",
  "fr": "Toutes les lectures coraniques",
  "de": "Alle Koran-Lesarten",
  "tr": "Tüm kıraatler"
 },
 "رواية ورش عن نافع": {
  "en": "Warsh from Nafi'",
  "fr": "Warsh d'après Nâfi'",
  "de": "Warsch nach Nafi'",
  "tr": "Nâfi' kıraati, Verş rivayeti"
 },
 "رواية حفص عن عاصم": {
  "en": "Hafs from 'Asim",
  "fr": "Hafs d'après 'Âsim",
  "de": "Hafs nach 'Asim",
  "tr": "Âsım kıraati, Hafs rivayeti"
 },
 "رواية قالون عن نافع": {
  "en": "Qalun from Nafi'",
  "fr": "Qâloun d'après Nâfi'",
  "de": "Qalun nach Nafi'",
  "tr": "Nâfi' kıraati, Kālûn rivayeti"
 },
 "القراءات العشر": {
  "en": "The ten qira'at",
  "fr": "Les dix lectures",
  "de": "Die zehn Lesarten",
  "tr": "Kıraat-i aşere (on kıraat)"
 },
 "الدولة": {
  "en": "Country",
  "fr": "Pays",
  "de": "Land",
  "tr": "Ülke"
 },
 "جميع الدول (الإقامة أو الدول المفضلة)": {
  "en": "All countries (residence or preferred)",
  "fr": "Tous les pays (résidence ou souhaités)",
  "de": "Alle Länder (Wohnort oder bevorzugt)",
  "tr": "Tüm ülkeler (ikamet veya tercih)"
 },
 "المدينة أو المنطقة (مثل: كولونيا، ليون…)": {
  "en": "City or region (e.g. Cologne, Lyon…)",
  "fr": "Ville ou région (ex. Cologne, Lyon…)",
  "de": "Stadt oder Region (z. B. Köln, Lyon…)",
  "tr": "Şehir veya bölge (ör. Köln, Lyon…)"
 },
 "المدينة أو المنطقة": {
  "en": "City or region",
  "fr": "Ville ou région",
  "de": "Stadt oder Region",
  "tr": "Şehir veya bölge"
 },
 "مسح الفلاتر": {
  "en": "Clear filters",
  "fr": "Effacer les filtres",
  "de": "Filter zurücksetzen",
  "tr": "Filtreleri temizle"
 },
 "لا توجد ملفات أئمة منشورة بعد. سجّل ملفك ليكون من أوائل الأئمة على المنصة.": {
  "en": "No imam profiles published yet. Register yours to be among the first imams on the platform.",
  "fr": "Aucun profil d'imam pour l'instant. Inscrivez-vous pour être parmi les premiers.",
  "de": "Noch keine Imam-Profile. Legen Sie Ihres an und seien Sie unter den Ersten.",
  "tr": "Henüz imam profili yok. Platformdaki ilk imamlardan olmak için kaydolun."
 },
 "لا يوجد أئمة مطابقون لهذا البحث. جرّب تغيير عوامل التصفية.": {
  "en": "No imams match this search. Try changing the filters.",
  "fr": "Aucun imam ne correspond à cette recherche. Modifiez les filtres.",
  "de": "Keine passenden Imame. Ändern Sie die Filter.",
  "tr": "Bu aramaya uyan imam yok. Filtreleri değiştirmeyi deneyin."
 },
 "تظهر الأرقام بعد توثيق حسابك": {
  "en": "Numbers appear once your account is verified",
  "fr": "Les numéros s'affichent une fois votre compte vérifié",
  "de": "Nummern erscheinen nach Prüfung Ihres Kontos",
  "tr": "Numaralar hesabınız doğrulandıktan sonra görünür"
 },
 "أرقام التواصل للمساجد الموثقة فقط": {
  "en": "Contact numbers for verified mosques only",
  "fr": "Numéros réservés aux mosquées vérifiées",
  "de": "Kontaktnummern nur für geprüfte Moscheen",
  "tr": "İletişim numaraları yalnızca doğrulanmış camiler için"
 },
 "إعلانات مسجدي ({n})": {
  "en": "My mosque's ads ({n})",
  "fr": "Les annonces de ma mosquée ({n})",
  "de": "Anzeigen meiner Moschee ({n})",
  "tr": "Camimin ilanları ({n})"
 },
 "راجع الأئمة المتقدمين لكل إعلان أو أضف إعلاناً جديداً": {
  "en": "Review the imams who applied to each ad, or add a new ad",
  "fr": "Consultez les imams candidats pour chaque annonce, ou ajoutez-en une",
  "de": "Sehen Sie die Bewerber je Anzeige oder fügen Sie eine neue Anzeige hinzu",
  "tr": "Her ilana başvuran imamları inceleyin veya yeni ilan ekleyin"
 },
 "إضافة إعلان جديد": {
  "en": "Add a new ad",
  "fr": "Ajouter une annonce",
  "de": "Neue Anzeige hinzufügen",
  "tr": "Yeni ilan ekle"
 },
 "انشر ملف مسجدك للأئمة": {
  "en": "Publish your mosque's profile for imams",
  "fr": "Publiez le profil de votre mosquée pour les imams",
  "de": "Veröffentlichen Sie das Profil Ihrer Moschee für Imame",
  "tr": "Caminizin ilanını imamlar için yayınlayın"
 },
 "مسجد شاغر يبحث عن إمام دائم، أو عن إمام لصلاة التراويح فقط؟ انشر إعلانك ليراه الأئمة المعتمدون ويتقدموا إليه بعد مراجعة الإدارة.": {
  "en": "Vacant mosque looking for a permanent imam, or an imam for Tarawih only? Publish your ad so approved imams can see it and apply after review by the team.",
  "fr": "Mosquée sans imam permanent, ou besoin d'un imam pour le Tarawih seulement ? Publiez votre annonce : après vérification, les imams validés pourront la voir et postuler.",
  "de": "Moschee sucht einen festen Imam oder nur einen Imam für Tarawih? Veröffentlichen Sie Ihre Anzeige – nach Prüfung durch das Team sehen freigegebene Imame sie und können sich bewerben.",
  "tr": "Daimi imam ya da yalnızca Teravih için imam mı arıyorsunuz? İlanınızı yayınlayın; yönetim incelemesinden sonra onaylı imamlar görüp başvurabilir."
 },
 "نشر إعلان مسجدي": {
  "en": "Publish my mosque's ad",
  "fr": "Publier l'annonce de ma mosquée",
  "de": "Anzeige meiner Moschee veröffentlichen",
  "tr": "Cami ilanımı yayınla"
 },
 "غير منشور — لا يراه الأئمة": {
  "en": "Not published — imams cannot see it",
  "fr": "Non publiée — invisible pour les imams",
  "de": "Nicht veröffentlicht – für Imame unsichtbar",
  "tr": "Yayında değil — imamlar göremez"
 },
 "الأئمة المتقدمون ({n}):": {
  "en": "Imams who applied ({n}):",
  "fr": "Imams candidats ({n}) :",
  "de": "Bewerbende Imame ({n}):",
  "tr": "Başvuran imamlar ({n}):"
 },
 "لم يتقدم أئمة بعد لهذا الإعلان.": {
  "en": "No imams have applied to this ad yet.",
  "fr": "Aucun imam n'a encore postulé à cette annonce.",
  "de": "Noch keine Bewerbungen auf diese Anzeige.",
  "tr": "Bu ilana henüz başvuran imam yok."
 },
 "الملف": {
  "en": "Profile",
  "fr": "Profil",
  "de": "Profil",
  "tr": "Profil"
 },
 "تواصل": {
  "en": "Contact",
  "fr": "Contacter",
  "de": "Kontakt",
  "tr": "İletişim"
 },
 "تعديل": {
  "en": "Edit",
  "fr": "Modifier",
  "de": "Bearbeiten",
  "tr": "Düzenle"
 },
 "📢 نشر الإعلان للأئمة": {
  "en": "📢 Publish the ad for imams",
  "fr": "📢 Publier l'annonce pour les imams",
  "de": "📢 Anzeige für Imame veröffentlichen",
  "tr": "📢 İlanı imamlar için yayınla"
 },
 "إيقاف النشر": {
  "en": "Unpublish",
  "fr": "Dépublier",
  "de": "Veröffentlichung beenden",
  "tr": "Yayından kaldır"
 },
 "حذف الإعلان": {
  "en": "Delete ad",
  "fr": "Supprimer l'annonce",
  "de": "Anzeige löschen",
  "tr": "İlanı sil"
 },
 "طلبات الترشيح الواردة ({n})": {
  "en": "Incoming applications ({n})",
  "fr": "Candidatures reçues ({n})",
  "de": "Eingegangene Bewerbungen ({n})",
  "tr": "Gelen başvurular ({n})"
 },
 "لا توجد طلبات بعد.": {
  "en": "No applications yet.",
  "fr": "Aucune candidature pour l'instant.",
  "de": "Noch keine Bewerbungen.",
  "tr": "Henüz başvuru yok."
 },
 "متقدم إلى:": {
  "en": "Applied to:",
  "fr": "Candidature pour :",
  "de": "Beworben auf:",
  "tr": "Başvurduğu ilan:"
 },
 "حالة الطلب": {
  "en": "Application status",
  "fr": "Statut de la candidature",
  "de": "Bewerbungsstatus",
  "tr": "Başvuru durumu"
 },
 "عرض الملف": {
  "en": "View profile",
  "fr": "Voir le profil",
  "de": "Profil ansehen",
  "tr": "Profili gör"
 },
 "تواصل مباشر": {
  "en": "Direct contact",
  "fr": "Contact direct",
  "de": "Direkter Kontakt",
  "tr": "Doğrudan iletişim"
 },
 "ملف الإمام غير منشور حالياً (موقوف أو محذوف).": {
  "en": "This imam's profile is not published at the moment (paused or deleted).",
  "fr": "Le profil de cet imam n'est pas publié actuellement (suspendu ou supprimé).",
  "de": "Das Profil dieses Imams ist derzeit nicht veröffentlicht (pausiert oder gelöscht).",
  "tr": "Bu imamın profili şu an yayında değil (durdurulmuş veya silinmiş)."
 },
 "إيقاف مؤقت": {
  "en": "Pause",
  "fr": "Pause",
  "de": "Pause",
  "tr": "Duraklat"
 },
 "تشغيل التلاوة": {
  "en": "Play recitation",
  "fr": "Écouter la récitation",
  "de": "Rezitation abspielen",
  "tr": "Kıraati oynat"
 },
 "موضع التلاوة": {
  "en": "Recitation position",
  "fr": "Position dans la récitation",
  "de": "Wiedergabeposition",
  "tr": "Kıraat konumu"
 },
 "أُضيفت في {date}": {
  "en": "Added on {date}",
  "fr": "Ajoutée le {date}",
  "de": "Hinzugefügt am {date}",
  "tr": "{date} tarihinde eklendi"
 },
 "تعذر معالجة التسجيل.": {
  "en": "Could not process the recording.",
  "fr": "Impossible de traiter l'enregistrement.",
  "de": "Die Aufnahme konnte nicht verarbeitet werden.",
  "tr": "Kayıt işlenemedi."
 },
 "التسجيل المباشر غير مدعوم في هذا المتصفح. يمكنك رفع ملف صوتي بدلاً منه.": {
  "en": "Live recording is not supported in this browser. You can upload an audio file instead.",
  "fr": "L'enregistrement direct n'est pas pris en charge par ce navigateur. Vous pouvez envoyer un fichier audio.",
  "de": "Direktaufnahme wird in diesem Browser nicht unterstützt. Sie können stattdessen eine Audiodatei hochladen.",
  "tr": "Bu tarayıcı doğrudan kaydı desteklemiyor. Bunun yerine ses dosyası yükleyebilirsiniz."
 },
 "لم يُسمح باستعمال الميكروفون. اسمح به من إعدادات المتصفح ثم أعد المحاولة.": {
  "en": "Microphone access was denied. Allow it in the browser settings and try again.",
  "fr": "L'accès au micro a été refusé. Autorisez-le dans les réglages du navigateur et réessayez.",
  "de": "Mikrofonzugriff wurde verweigert. Erlauben Sie ihn in den Browser-Einstellungen und versuchen Sie es erneut.",
  "tr": "Mikrofon izni verilmedi. Tarayıcı ayarlarından izin verip tekrar deneyin."
 },
 "لم يُعثر على ميكروفون في هذا الجهاز. يمكنك رفع ملف صوتي بدلاً منه.": {
  "en": "No microphone found on this device. You can upload an audio file instead.",
  "fr": "Aucun micro trouvé sur cet appareil. Vous pouvez envoyer un fichier audio.",
  "de": "Kein Mikrofon auf diesem Gerät gefunden. Sie können eine Audiodatei hochladen.",
  "tr": "Bu cihazda mikrofon bulunamadı. Bunun yerine ses dosyası yükleyebilirsiniz."
 },
 "تعذر بدء التسجيل. أعد المحاولة أو ارفع ملفاً صوتياً.": {
  "en": "Could not start recording. Try again or upload an audio file.",
  "fr": "Impossible de démarrer l'enregistrement. Réessayez ou envoyez un fichier audio.",
  "de": "Aufnahme konnte nicht gestartet werden. Erneut versuchen oder Audiodatei hochladen.",
  "tr": "Kayıt başlatılamadı. Tekrar deneyin veya ses dosyası yükleyin."
 },
 "اكتب اسم السورة أو المقطع.": {
  "en": "Enter the surah or passage name.",
  "fr": "Indiquez la sourate ou le passage.",
  "de": "Geben Sie die Sure oder den Abschnitt an.",
  "tr": "Sure veya bölüm adını yazın."
 },
 "سورة الفاتحة": {
  "en": "Surah Al-Fatiha",
  "fr": "Sourate Al-Fatiha",
  "de": "Sure Al-Fatiha",
  "tr": "Fâtiha Suresi"
 },
 "تم حفظ عيّنة التلاوة.": {
  "en": "Recitation sample saved.",
  "fr": "Extrait de récitation enregistré.",
  "de": "Rezitationsprobe gespeichert.",
  "tr": "Kıraat örneği kaydedildi."
 },
 "تعذر حفظ التسجيل. تأكد من الاتصال وحاول مجدداً.": {
  "en": "Could not save the recording. Check your connection and try again.",
  "fr": "Impossible d'enregistrer. Vérifiez votre connexion et réessayez.",
  "de": "Aufnahme konnte nicht gespeichert werden. Prüfen Sie die Verbindung und versuchen Sie es erneut.",
  "tr": "Kayıt kaydedilemedi. Bağlantınızı kontrol edip tekrar deneyin."
 },
 "حذف عيّنة التلاوة الحالية؟": {
  "en": "Delete the current recitation sample?",
  "fr": "Supprimer l'extrait de récitation actuel ?",
  "de": "Aktuelle Rezitationsprobe löschen?",
  "tr": "Mevcut kıraat örneği silinsin mi?"
 },
 "تم حذف عيّنة التلاوة.": {
  "en": "Recitation sample deleted.",
  "fr": "Extrait de récitation supprimé.",
  "de": "Rezitationsprobe gelöscht.",
  "tr": "Kıraat örneği silindi."
 },
 "تعذر حذف التسجيل.": {
  "en": "Could not delete the recording.",
  "fr": "Impossible de supprimer l'enregistrement.",
  "de": "Aufnahme konnte nicht gelöscht werden.",
  "tr": "Kayıt silinemedi."
 },
 "تم تحديث من يستطيع سماع التلاوة.": {
  "en": "Updated who can listen to the recitation.",
  "fr": "Visibilité de la récitation mise à jour.",
  "de": "Wer die Rezitation hören darf, wurde aktualisiert.",
  "tr": "Kıraati kimlerin dinleyebileceği güncellendi."
 },
 "تعذر تحديث الخصوصية.": {
  "en": "Could not update privacy.",
  "fr": "Impossible de mettre à jour la confidentialité.",
  "de": "Datenschutz konnte nicht aktualisiert werden.",
  "tr": "Gizlilik güncellenemedi."
 },
 "(اختيارية)": {
  "en": "(optional)",
  "fr": "(facultatif)",
  "de": "(optional)",
  "tr": "(isteğe bağlı)"
 },
 "سجّل أو ارفع مقطعاً قصيراً من تلاوتك ({n} ثانية كحد أقصى) لتستمع إليه المساجد عند فتح ملفك.": {
  "en": "Record or upload a short clip of your recitation ({n} seconds max) for mosques to hear when they open your profile.",
  "fr": "Enregistrez ou envoyez un court extrait de votre récitation ({n} secondes max.) que les mosquées écouteront sur votre profil.",
  "de": "Nehmen Sie einen kurzen Ausschnitt Ihrer Rezitation auf oder laden Sie ihn hoch (max. {n} Sekunden), den Moscheen in Ihrem Profil hören können.",
  "tr": "Camilerin profilinizi açtığında dinleyeceği kısa bir kıraat kaydı yapın veya yükleyin (en fazla {n} saniye)."
 },
 "العيّنة الحالية:": {
  "en": "Current sample:",
  "fr": "Extrait actuel :",
  "de": "Aktuelle Probe:",
  "tr": "Mevcut örnek:"
 },
 "حذف العيّنة الحالية": {
  "en": "Delete current sample",
  "fr": "Supprimer l'extrait actuel",
  "de": "Aktuelle Probe löschen",
  "tr": "Mevcut örneği sil"
 },
 "ما الذي تتلوه؟": {
  "en": "What are you reciting?",
  "fr": "Que récitez-vous ?",
  "de": "Was rezitieren Sie?",
  "tr": "Ne okuyorsunuz?"
 },
 "العنوان (اختياري)": {
  "en": "Title (optional)",
  "fr": "Titre (facultatif)",
  "de": "Titel (optional)",
  "tr": "Başlık (isteğe bağlı)"
 },
 "اسم السورة أو المقطع": {
  "en": "Surah or passage name",
  "fr": "Sourate ou passage",
  "de": "Sure oder Abschnitt",
  "tr": "Sure veya bölüm adı"
 },
 "مثال: سورة الإخلاص": {
  "en": "e.g. Surah Al-Ikhlas",
  "fr": "ex. Sourate Al-Ikhlas",
  "de": "z. B. Sure Al-Ikhlas",
  "tr": "ör. İhlâs Suresi"
 },
 "مثال: البقرة 1–5": {
  "en": "e.g. Al-Baqara 1–5",
  "fr": "ex. Al-Baqara 1–5",
  "de": "z. B. Al-Baqara 1–5",
  "tr": "ör. Bakara 1–5"
 },
 "من يستطيع السماع؟": {
  "en": "Who can listen?",
  "fr": "Qui peut écouter ?",
  "de": "Wer darf zuhören?",
  "tr": "Kimler dinleyebilir?"
 },
 "تسجيل جديد": {
  "en": "New recording",
  "fr": "Nouvel enregistrement",
  "de": "Neue Aufnahme",
  "tr": "Yeni kayıt"
 },
 "ابدأ التسجيل": {
  "en": "Start recording",
  "fr": "Démarrer l'enregistrement",
  "de": "Aufnahme starten",
  "tr": "Kaydı başlat"
 },
 "متابعة": {
  "en": "Resume",
  "fr": "Reprendre",
  "de": "Fortsetzen",
  "tr": "Devam et"
 },
 "إنهاء ومراجعة": {
  "en": "Finish and review",
  "fr": "Terminer et réécouter",
  "de": "Beenden und prüfen",
  "tr": "Bitir ve dinle"
 },
 "جاري التجهيز…": {
  "en": "Preparing…",
  "fr": "Préparation…",
  "de": "Wird vorbereitet…",
  "tr": "Hazırlanıyor…"
 },
 "رفع ملف (MP3 / M4A / WAV)": {
  "en": "Upload a file (MP3 / M4A / WAV)",
  "fr": "Envoyer un fichier (MP3 / M4A / WAV)",
  "de": "Datei hochladen (MP3 / M4A / WAV)",
  "tr": "Dosya yükle (MP3 / M4A / WAV)"
 },
 "استمع إلى التسجيل قبل حفظه:": {
  "en": "Listen to the recording before saving:",
  "fr": "Écoutez l'enregistrement avant de l'enregistrer :",
  "de": "Hören Sie die Aufnahme vor dem Speichern an:",
  "tr": "Kaydetmeden önce kaydı dinleyin:"
 },
 "استبدال العيّنة الحالية": {
  "en": "Replace the current sample",
  "fr": "Remplacer l'extrait actuel",
  "de": "Aktuelle Probe ersetzen",
  "tr": "Mevcut örneği değiştir"
 },
 "حفظ ونشر في ملفي": {
  "en": "Save and publish on my profile",
  "fr": "Enregistrer et publier sur mon profil",
  "de": "Speichern und im Profil veröffentlichen",
  "tr": "Kaydet ve profilimde yayınla"
 },
 "إعادة التسجيل": {
  "en": "Record again",
  "fr": "Recommencer",
  "de": "Neu aufnehmen",
  "tr": "Yeniden kaydet"
 },
 "الإبلاغ عن ملف: {name}": {
  "en": "Report profile: {name}",
  "fr": "Signaler le profil : {name}",
  "de": "Profil melden: {name}",
  "tr": "Profili bildir: {name}"
 },
 "الإبلاغ عن إعلان: {name}": {
  "en": "Report ad: {name}",
  "fr": "Signaler l'annonce : {name}",
  "de": "Anzeige melden: {name}",
  "tr": "İlanı bildir: {name}"
 },
 "يُرسل البلاغ إلى الإدارة للمراجعة": {
  "en": "The report is sent to the team for review",
  "fr": "Le signalement est envoyé à l'équipe pour examen",
  "de": "Die Meldung wird dem Team zur Prüfung gesendet",
  "tr": "Bildirim incelenmek üzere yönetime gönderilir"
 },
 "يتم التعامل مع البلاغات بسرية، ولا يظهر اسمك لصاحب الملف.": {
  "en": "Reports are handled confidentially; your name is not shown to the owner.",
  "fr": "Les signalements sont traités confidentiellement ; votre nom n'est pas communiqué.",
  "de": "Meldungen werden vertraulich behandelt; Ihr Name wird dem Inhaber nicht angezeigt.",
  "tr": "Bildirimler gizli tutulur; adınız profil sahibine gösterilmez."
 },
 "سبب الإبلاغ *": {
  "en": "Reason for the report *",
  "fr": "Motif du signalement *",
  "de": "Grund der Meldung *",
  "tr": "Bildirim sebebi *"
 },
 "تفاصيل إضافية": {
  "en": "Additional details",
  "fr": "Détails supplémentaires",
  "de": "Weitere Details",
  "tr": "Ek ayrıntılar"
 },
 "(اختياري)": {
  "en": "(optional)",
  "fr": "(facultatif)",
  "de": "(optional)",
  "tr": "(isteğe bağlı)"
 },
 "سبب آخر": {
  "en": "Other reason",
  "fr": "Autre motif",
  "de": "Anderer Grund",
  "tr": "Diğer sebep"
 },
 "🚩 إرسال البلاغ": {
  "en": "🚩 Send report",
  "fr": "🚩 Envoyer le signalement",
  "de": "🚩 Meldung senden",
  "tr": "🚩 Bildirimi gönder"
 },
 "إمام وقارئ": {
  "en": "Imam and reciter",
  "fr": "Imam et récitant",
  "de": "Imam und Rezitator",
  "tr": "İmam ve kurra"
 },
 "في حدود {n} كم من مكان سكنه": {
  "en": "within {n} km of where he lives",
  "fr": "dans un rayon de {n} km de son domicile",
  "de": "im Umkreis von {n} km um seinen Wohnort",
  "tr": "ikamet yerine {n} km mesafe içinde"
 },
 "لم تُحدَّد المناطق": {
  "en": "No areas specified",
  "fr": "Aucune zone indiquée",
  "de": "Keine Gebiete angegeben",
  "tr": "Bölge belirtilmedi"
 },
 "خطيب جمعة وإمام تراويح": {
  "en": "Friday preacher and Tarawih imam",
  "fr": "Prédicateur du vendredi et imam de Tarawih",
  "de": "Freitagsprediger und Tarawih-Imam",
  "tr": "Cuma hatibi ve Teravih imamı"
 },
 "إمام وخطيب جمعة": {
  "en": "Imam and Friday preacher",
  "fr": "Imam et prédicateur du vendredi",
  "de": "Imam und Freitagsprediger",
  "tr": "İmam ve Cuma hatibi"
 },
 "إمام تراويح لرمضان": {
  "en": "Tarawih imam for Ramadan",
  "fr": "Imam de Tarawih pour le Ramadan",
  "de": "Tarawih-Imam für Ramadan",
  "tr": "Ramazan için Teravih imamı"
 },
 "إمام": {
  "en": "Imam",
  "fr": "Imam",
  "de": "Imam",
  "tr": "İmam"
 },
 "مقيم في أوروبا (لا يحتاج إجراءات استقدام)": {
  "en": "Lives in Europe (no visa process needed)",
  "fr": "Réside en Europe (aucune démarche de visa)",
  "de": "Wohnt in Europa (kein Visumverfahren nötig)",
  "tr": "Avrupa'da ikamet ediyor (vize işlemi gerekmez)"
 },
 "لديه تأشيرة شنغن / إقامة أوروبية": {
  "en": "Has a Schengen visa / European residence permit",
  "fr": "A un visa Schengen / titre de séjour européen",
  "de": "Hat ein Schengen-Visum / europäischen Aufenthaltstitel",
  "tr": "Schengen vizesi / Avrupa oturumu var"
 },
 "⏳ بانتظار موافقة الإدارة": {
  "en": "⏳ Awaiting approval",
  "fr": "⏳ En attente de validation",
  "de": "⏳ Wartet auf Freigabe",
  "tr": "⏳ Onay bekleniyor"
 },
 "✅ معتمد ومنشور": {
  "en": "✅ Approved and published",
  "fr": "✅ Validé et publié",
  "de": "✅ Freigegeben und veröffentlicht",
  "tr": "✅ Onaylandı ve yayında"
 },
 "✖ مرفوض": {
  "en": "✖ Rejected",
  "fr": "✖ Refusé",
  "de": "✖ Abgelehnt",
  "tr": "✖ Reddedildi"
 },
 "مقبول": {
  "en": "Accepted",
  "fr": "Accepté",
  "de": "Angenommen",
  "tr": "Kabul edildi"
 },
 "تم طلب التواصل": {
  "en": "Contact requested",
  "fr": "Contact demandé",
  "de": "Kontakt angefragt",
  "tr": "İletişim istendi"
 },
 "غير مقبول": {
  "en": "Not accepted",
  "fr": "Non retenu",
  "de": "Nicht angenommen",
  "tr": "Kabul edilmedi"
 },
 "قيد المراجعة": {
  "en": "Under review",
  "fr": "En cours d'examen",
  "de": "In Prüfung",
  "tr": "İnceleniyor"
 },
 "تم القبول": {
  "en": "Accepted",
  "fr": "Accepté",
  "de": "Angenommen",
  "tr": "Kabul edildi"
 },
 "تم طلب التواصل المباشر": {
  "en": "Direct contact requested",
  "fr": "Contact direct demandé",
  "de": "Direktkontakt angefragt",
  "tr": "Doğrudan iletişim istendi"
 },
 "لم يتم القبول": {
  "en": "Not accepted",
  "fr": "Non retenu",
  "de": "Nicht angenommen",
  "tr": "Kabul edilmedi"
 },
 "متاح فوراً لصلاة التراويح أو للتعاقد الدائم": {
  "en": "Available now for Tarawih or a permanent contract",
  "fr": "Disponible immédiatement pour le Tarawih ou un contrat permanent",
  "de": "Sofort verfügbar für Tarawih oder eine feste Stelle",
  "tr": "Teravih veya daimi sözleşme için hemen müsait"
 },
 "ملتزم في رمضان، ومتاح للتعاقد بعده": {
  "en": "Committed in Ramadan, available for a contract afterwards",
  "fr": "Engagé pendant le Ramadan, disponible pour un contrat ensuite",
  "de": "Im Ramadan gebunden, danach für einen Vertrag verfügbar",
  "tr": "Ramazan'da görevli, sonrasında sözleşmeye müsait"
 },
 "غير منشور حالياً": {
  "en": "Not published at the moment",
  "fr": "Non publié actuellement",
  "de": "Derzeit nicht veröffentlicht",
  "tr": "Şu an yayında değil"
 },
 "أُرسل للنشر — بانتظار موافقة الإدارة": {
  "en": "Submitted — awaiting approval",
  "fr": "Envoyé — en attente de validation",
  "de": "Eingereicht – wartet auf Freigabe",
  "tr": "Gönderildi — onay bekleniyor"
 },
 "منشور": {
  "en": "Published",
  "fr": "Publié",
  "de": "Veröffentlicht",
  "tr": "Yayında"
 },
 "لم توافق الإدارة على النشر": {
  "en": "Publication not approved",
  "fr": "Publication non validée",
  "de": "Veröffentlichung nicht freigegeben",
  "tr": "Yayın onaylanmadı"
 },
 "سورة قصيرة": {
  "en": "A short surah",
  "fr": "Une courte sourate",
  "de": "Eine kurze Sure",
  "tr": "Kısa bir sure"
 },
 "مقطع قرآني أختاره": {
  "en": "A passage of my choice",
  "fr": "Un passage de mon choix",
  "de": "Ein Abschnitt meiner Wahl",
  "tr": "Seçtiğim bir bölüm"
 },
 "الجميع": {
  "en": "Everyone",
  "fr": "Tout le monde",
  "de": "Alle",
  "tr": "Herkes"
 },
 "المسجلون فقط": {
  "en": "Registered users only",
  "fr": "Utilisateurs inscrits uniquement",
  "de": "Nur registrierte Nutzer",
  "tr": "Yalnızca kayıtlı kullanıcılar"
 },
 "المساجد الموثقة فقط": {
  "en": "Verified mosques only",
  "fr": "Mosquées vérifiées uniquement",
  "de": "Nur geprüfte Moscheen",
  "tr": "Yalnızca doğrulanmış camiler"
 },
 "كل زوار المنصة": {
  "en": "All visitors of the platform",
  "fr": "Tous les visiteurs de la plateforme",
  "de": "Alle Besucher der Plattform",
  "tr": "Platformun tüm ziyaretçileri"
 },
 "الأئمة والمساجد المسجلون": {
  "en": "Registered imams and mosques",
  "fr": "Imams et mosquées inscrits",
  "de": "Registrierte Imame und Moscheen",
  "tr": "Kayıtlı imamlar ve camiler"
 },
 "المساجد التي وثقتها الإدارة": {
  "en": "Mosques verified by the team",
  "fr": "Mosquées vérifiées par l'équipe",
  "de": "Vom Team geprüfte Moscheen",
  "tr": "Yönetimce doğrulanmış camiler"
 },
 "الواتساب (WhatsApp)": {
  "en": "WhatsApp",
  "fr": "WhatsApp",
  "de": "WhatsApp",
  "tr": "WhatsApp"
 },
 "الاتصال الهاتفي": {
  "en": "Phone call",
  "fr": "Appel téléphonique",
  "de": "Telefonanruf",
  "tr": "Telefon araması"
 },
 "البريد الإلكتروني": {
  "en": "E-mail",
  "fr": "E-mail",
  "de": "E-Mail",
  "tr": "E-posta"
 },
 "خطيب مؤقت (بديل أو لجُمَع محددة)": {
  "en": "Temporary preacher (substitute or specific Fridays)",
  "fr": "Prédicateur temporaire (remplaçant ou vendredis précis)",
  "de": "Vertretungsprediger (Ersatz oder bestimmte Freitage)",
  "tr": "Geçici hatip (vekâlet veya belirli Cumalar)"
 },
 "خطيب دائم": {
  "en": "Permanent preacher",
  "fr": "Prédicateur permanent",
  "de": "Fester Prediger",
  "tr": "Daimi hatip"
 },
 "مؤقت أو دائم": {
  "en": "Temporary or permanent",
  "fr": "Temporaire ou permanent",
  "de": "Vertretung oder fest",
  "tr": "Geçici veya daimi"
 },
 "اللغة الأم": {
  "en": "Mother tongue",
  "fr": "Langue maternelle",
  "de": "Muttersprache",
  "tr": "Ana dil"
 },
 "ممتاز": {
  "en": "Excellent",
  "fr": "Excellent",
  "de": "Sehr gut",
  "tr": "Mükemmel"
 },
 "جيد جداً": {
  "en": "Very good",
  "fr": "Très bon",
  "de": "Gut",
  "tr": "Çok iyi"
 },
 "جيد": {
  "en": "Good",
  "fr": "Bon",
  "de": "Befriedigend",
  "tr": "İyi"
 },
 "مبتدئ": {
  "en": "Beginner",
  "fr": "Débutant",
  "de": "Anfänger",
  "tr": "Başlangıç"
 },
 "أعزب": {
  "en": "Single",
  "fr": "Célibataire",
  "de": "Ledig",
  "tr": "Bekâr"
 },
 "متزوج": {
  "en": "Married",
  "fr": "Marié",
  "de": "Verheiratet",
  "tr": "Evli"
 },
 "متزوج وله أطفال": {
  "en": "Married with children",
  "fr": "Marié avec enfants",
  "de": "Verheiratet mit Kindern",
  "tr": "Evli ve çocuklu"
 },
 "الشيخ لم يعد متاحاً (وجد مسجداً أو عملاً)": {
  "en": "The sheikh is no longer available (found a mosque or job)",
  "fr": "Le cheikh n'est plus disponible (a trouvé une mosquée ou un emploi)",
  "de": "Der Scheich ist nicht mehr verfügbar (hat eine Moschee oder Arbeit gefunden)",
  "tr": "Şeyh artık müsait değil (cami veya iş buldu)"
 },
 "معلومات الملف أو الشواهد غير دقيقة أو مضللة": {
  "en": "Profile information or certificates are inaccurate or misleading",
  "fr": "Informations ou diplômes inexacts ou trompeurs",
  "de": "Profilangaben oder Nachweise sind ungenau oder irreführend",
  "tr": "Profil bilgileri veya belgeler yanlış ya da yanıltıcı"
 },
 "تعذر التواصل / رقم الهاتف لا يعمل": {
  "en": "Cannot be reached / phone number not working",
  "fr": "Injoignable / numéro ne fonctionne pas",
  "de": "Nicht erreichbar / Telefonnummer funktioniert nicht",
  "tr": "Ulaşılamıyor / telefon numarası çalışmıyor"
 },
 "المسجد تعاقد بالفعل مع إمام والإعلان لم يعد متاحاً": {
  "en": "The mosque has already hired an imam and the ad is no longer valid",
  "fr": "La mosquée a déjà recruté un imam et l'annonce n'est plus valable",
  "de": "Die Moschee hat bereits einen Imam eingestellt, die Anzeige gilt nicht mehr",
  "tr": "Cami zaten bir imamla anlaştı, ilan artık geçerli değil"
 },
 "شروط العقد أو السكن لا تطابق ما هو معلن": {
  "en": "Contract or housing terms do not match the ad",
  "fr": "Les conditions du contrat ou du logement ne correspondent pas à l'annonce",
  "de": "Vertrags- oder Wohnbedingungen entsprechen nicht der Anzeige",
  "tr": "Sözleşme veya konut şartları ilanla uyuşmuyor"
 },
 "إدارة المسجد لا ترد على المتقدمين": {
  "en": "The mosque committee does not reply to applicants",
  "fr": "Le comité de la mosquée ne répond pas aux candidats",
  "de": "Der Moscheevorstand antwortet Bewerbern nicht",
  "tr": "Cami yönetimi başvuranlara cevap vermiyor"
 },
 "نبحث عن إمام رسمي بعقد دائم": {
  "en": "Looking for a permanent imam with a contract",
  "fr": "Recherche un imam permanent sous contrat",
  "de": "Suchen einen festen Imam mit Vertrag",
  "tr": "Sözleşmeli daimi imam aranıyor"
 },
 "نبحث عن إمام لصلاة التراويح فقط (رمضان)": {
  "en": "Looking for an imam for Tarawih only (Ramadan)",
  "fr": "Recherche un imam pour le Tarawih uniquement (Ramadan)",
  "de": "Suchen einen Imam nur für Tarawih (Ramadan)",
  "tr": "Yalnızca Teravih için imam aranıyor (Ramazan)"
 },
 "نبحث عن إمام لصلاة التراويح وشهر رمضان": {
  "en": "Looking for an imam for Tarawih and the month of Ramadan",
  "fr": "Recherche un imam pour le Tarawih et le mois de Ramadan",
  "de": "Suchen einen Imam für Tarawih und den Ramadan",
  "tr": "Teravih ve Ramazan ayı için imam aranıyor"
 },
 "نبحث عن إمام يبدأ معنا رسمياً بعد رمضان": {
  "en": "Looking for an imam to start officially after Ramadan",
  "fr": "Recherche un imam qui commence officiellement après le Ramadan",
  "de": "Suchen einen Imam, der nach Ramadan fest anfängt",
  "tr": "Ramazan sonrası resmen başlayacak imam aranıyor"
 },
 "نبحث عن خطيب جمعة مؤقت": {
  "en": "Looking for a temporary Friday preacher",
  "fr": "Recherche un prédicateur du vendredi temporaire",
  "de": "Suchen einen Vertretungs-Freitagsprediger",
  "tr": "Geçici Cuma hatibi aranıyor"
 },
 "نبحث عن خطيب جمعة دائم": {
  "en": "Looking for a permanent Friday preacher",
  "fr": "Recherche un prédicateur du vendredi permanent",
  "de": "Suchen einen festen Freitagsprediger",
  "tr": "Daimi Cuma hatibi aranıyor"
 },
 "ورش عن نافع": {
  "en": "Warsh from Nafi'",
  "fr": "Warsh d'après Nâfi'",
  "de": "Warsch nach Nafi'",
  "tr": "Verş (Nâfi')"
 },
 "حفص عن عاصم": {
  "en": "Hafs from 'Asim",
  "fr": "Hafs d'après 'Âsim",
  "de": "Hafs nach 'Asim",
  "tr": "Hafs (Âsım)"
 },
 "ورش أو حفص": {
  "en": "Warsh or Hafs",
  "fr": "Warsh ou Hafs",
  "de": "Warsch oder Hafs",
  "tr": "Verş veya Hafs"
 },
 "العربية": {
  "en": "Arabic",
  "fr": "Arabe",
  "de": "Arabisch",
  "tr": "Arapça"
 },
 "الفرنسية": {
  "en": "French",
  "fr": "Français",
  "de": "Französisch",
  "tr": "Fransızca"
 },
 "الألمانية": {
  "en": "German",
  "fr": "Allemand",
  "de": "Deutsch",
  "tr": "Almanca"
 },
 "الإنجليزية": {
  "en": "English",
  "fr": "Anglais",
  "de": "Englisch",
  "tr": "İngilizce"
 },
 "الهولندية": {
  "en": "Dutch",
  "fr": "Néerlandais",
  "de": "Niederländisch",
  "tr": "Felemenkçe"
 },
 "الإسبانية": {
  "en": "Spanish",
  "fr": "Espagnol",
  "de": "Spanisch",
  "tr": "İspanyolca"
 },
 "الإيطالية": {
  "en": "Italian",
  "fr": "Italien",
  "de": "Italienisch",
  "tr": "İtalyanca"
 },
 "التركية": {
  "en": "Turkish",
  "fr": "Turc",
  "de": "Türkisch",
  "tr": "Türkçe"
 },
 "الأمازيغية": {
  "en": "Amazigh (Berber)",
  "fr": "Amazighe (berbère)",
  "de": "Amazigh (Berberisch)",
  "tr": "Amazigçe (Berberice)"
 },
 "ألمانيا": {
  "en": "Germany",
  "fr": "Allemagne",
  "de": "Deutschland",
  "tr": "Almanya"
 },
 "فرنسا": {
  "en": "France",
  "fr": "France",
  "de": "Frankreich",
  "tr": "Fransa"
 },
 "بلجيكا": {
  "en": "Belgium",
  "fr": "Belgique",
  "de": "Belgien",
  "tr": "Belçika"
 },
 "هولندا": {
  "en": "Netherlands",
  "fr": "Pays-Bas",
  "de": "Niederlande",
  "tr": "Hollanda"
 },
 "إسبانيا": {
  "en": "Spain",
  "fr": "Espagne",
  "de": "Spanien",
  "tr": "İspanya"
 },
 "إيطاليا": {
  "en": "Italy",
  "fr": "Italie",
  "de": "Italien",
  "tr": "İtalya"
 },
 "المملكة المتحدة": {
  "en": "United Kingdom",
  "fr": "Royaume-Uni",
  "de": "Vereinigtes Königreich",
  "tr": "Birleşik Krallık"
 },
 "سويسرا": {
  "en": "Switzerland",
  "fr": "Suisse",
  "de": "Schweiz",
  "tr": "İsviçre"
 },
 "النمسا": {
  "en": "Austria",
  "fr": "Autriche",
  "de": "Österreich",
  "tr": "Avusturya"
 },
 "السويد": {
  "en": "Sweden",
  "fr": "Suède",
  "de": "Schweden",
  "tr": "İsveç"
 },
 "النرويج": {
  "en": "Norway",
  "fr": "Norvège",
  "de": "Norwegen",
  "tr": "Norveç"
 },
 "الدنمارك": {
  "en": "Denmark",
  "fr": "Danemark",
  "de": "Dänemark",
  "tr": "Danimarka"
 },
 "فنلندا": {
  "en": "Finland",
  "fr": "Finlande",
  "de": "Finnland",
  "tr": "Finlandiya"
 },
 "أيرلندا": {
  "en": "Ireland",
  "fr": "Irlande",
  "de": "Irland",
  "tr": "İrlanda"
 },
 "البرتغال": {
  "en": "Portugal",
  "fr": "Portugal",
  "de": "Portugal",
  "tr": "Portekiz"
 },
 "لوكسمبورغ": {
  "en": "Luxembourg",
  "fr": "Luxembourg",
  "de": "Luxemburg",
  "tr": "Lüksemburg"
 },
 "بولندا": {
  "en": "Poland",
  "fr": "Pologne",
  "de": "Polen",
  "tr": "Polonya"
 },
 "اليونان": {
  "en": "Greece",
  "fr": "Grèce",
  "de": "Griechenland",
  "tr": "Yunanistan"
 },
 "إمام وخطيب": {
  "en": "Imam and preacher",
  "fr": "Imam et prédicateur",
  "de": "Imam und Prediger",
  "tr": "İmam ve hatip"
 },
 "خطيب فقط": {
  "en": "Preacher only",
  "fr": "Prédicateur uniquement",
  "de": "Nur Prediger",
  "tr": "Yalnızca hatip"
 },
 "محفظ": {
  "en": "Quran teacher",
  "fr": "Enseignant de Coran",
  "de": "Koranlehrer",
  "tr": "Kur'an hocası"
 },
 "خطيب": {
  "en": "Preacher",
  "fr": "Prédicateur",
  "de": "Prediger",
  "tr": "Hatip"
 },
 "قالون عن نافع": {
  "en": "Qalun from Nafi'",
  "fr": "Qâloun d'après Nâfi'",
  "de": "Qalun nach Nafi'",
  "tr": "Kālûn (Nâfi')"
 },
 "حسابك غير موثق بعد. ستظهر لك أرقام تواصل الأئمة بعد أن توافق الإدارة على أول إعلان لمسجدك. يمكنك في الأثناء مراسلة الأئمة عبر علبة الرسائل بعد اعتماد إعلانك.": {
  "en": "Your account is not verified yet. You will see imams' contact numbers once the team approves your mosque's first ad. Meanwhile, you can message imams through the inbox after your ad is approved.",
  "fr": "Votre compte n'est pas encore vérifié. Les numéros des imams s'afficheront dès que l'équipe validera la première annonce de votre mosquée. En attendant, vous pourrez écrire aux imams via la messagerie une fois votre annonce validée.",
  "de": "Ihr Konto ist noch nicht geprüft. Die Kontaktnummern der Imame sehen Sie, sobald das Team die erste Anzeige Ihrer Moschee freigibt. Bis dahin können Sie Imamen nach Freigabe Ihrer Anzeige über das Postfach schreiben.",
  "tr": "Hesabınız henüz doğrulanmadı. Caminizin ilk ilanı yönetimce onaylandığında imamların iletişim numaralarını göreceksiniz. Bu arada ilanınız onaylandıktan sonra imamlara mesaj kutusundan yazabilirsiniz."
 },
 "تعذر تحميل بعض البيانات. حدّث الصفحة أو تحقق من الاتصال.": {
  "en": "Some data could not be loaded. Refresh the page or check your connection.",
  "fr": "Certaines données n'ont pas pu être chargées. Actualisez la page ou vérifiez votre connexion.",
  "de": "Einige Daten konnten nicht geladen werden. Seite neu laden oder Verbindung prüfen.",
  "tr": "Bazı veriler yüklenemedi. Sayfayı yenileyin veya bağlantınızı kontrol edin."
 },
 "ردّ على تعليقك في": {
  "en": "replied to your comment on",
  "fr": "a répondu à votre commentaire sur",
  "de": "hat auf Ihren Kommentar geantwortet in",
  "tr": "yorumunuza yanıt verdi:"
 },
 "علّق على منشورك": {
  "en": "commented on your post",
  "fr": "a commenté votre publication",
  "de": "hat Ihren Beitrag kommentiert",
  "tr": "gönderinize yorum yaptı:"
 },
 "يختفي ملفك وإعلاناتك العامة عادة خلال ساعة، وقد يستغرق ذلك وقتاً أطول أثناء الأعطال. يُحذف حسابك وكل بياناته نهائياً بعد {n} أيام ({due}).": {
  "en": "Your public profile and ads normally disappear within an hour, but may take longer during outages. Your account and all its data will be deleted permanently after {n} days ({due}).",
  "fr": "Votre profil public et vos annonces disparaissent normalement en une heure, mais cela peut prendre plus longtemps en cas de panne. Votre compte et ses données seront supprimés après {n} jours ({due}).",
  "de": "Ihr öffentliches Profil und Ihre Anzeigen verschwinden normalerweise innerhalb einer Stunde, bei Störungen kann es länger dauern. Ihr Konto und alle Daten werden nach {n} Tagen ({due}) endgültig gelöscht.",
  "tr": "Herkese açık profiliniz ve ilanlarınız normalde bir saat içinde kaybolur, ancak kesintilerde daha uzun sürebilir. Hesabınız ve verileri {n} gün sonra ({due}) kalıcı olarak silinecek."
 },
 "إن غيّرت رأيك قبل ذلك، فسجّل الدخول واضغط «استرجاع حسابي».\n\nهل تريد حذف حسابك؟": {
  "en": "If you change your mind before then, sign in and press «Restore my account».\n\nDo you want to delete your account?",
  "fr": "Si vous changez d'avis d'ici là, connectez-vous et appuyez sur « Restaurer mon compte ».\n\nVoulez-vous supprimer votre compte ?",
  "de": "Wenn Sie es sich vorher anders überlegen, melden Sie sich an und tippen Sie auf „Konto wiederherstellen“.\n\nMöchten Sie Ihr Konto löschen?",
  "tr": "Fikrinizi değiştirirseniz giriş yapıp «Hesabımı geri yükle»ye basın.\n\nHesabınızı silmek istiyor musunuz?"
 },
 "سيُحذف حسابك نهائياً يوم {due}. يمكنك استرجاعه بتسجيل الدخول قبل ذلك.": {
  "en": "Your account will be deleted permanently on {due}. You can restore it by signing in before then.",
  "fr": "Votre compte sera définitivement supprimé le {due}. Vous pouvez le restaurer en vous connectant d'ici là.",
  "de": "Ihr Konto wird am {due} endgültig gelöscht. Bis dahin können Sie es durch Anmelden wiederherstellen.",
  "tr": "Hesabınız {due} tarihinde kalıcı olarak silinecek. O tarihten önce giriş yaparak geri yükleyebilirsiniz."
 },
 "سيُحذف حسابك وكل بياناته الآن نهائياً ولا يمكن التراجع. متابعة؟": {
  "en": "Your account and all its data will be deleted permanently now. This cannot be undone. Continue?",
  "fr": "Votre compte et toutes ses données seront supprimés définitivement maintenant. C'est irréversible. Continuer ?",
  "de": "Ihr Konto und alle Daten werden jetzt endgültig gelöscht. Das kann nicht rückgängig gemacht werden. Fortfahren?",
  "tr": "Hesabınız ve tüm verileri şimdi kalıcı olarak silinecek. Bu geri alınamaz. Devam edilsin mi?"
 },
 "قد تبقى نسخة ملفك وإعلاناتك العامة ظاهرة عادة لمدة ساعة، ولفترة أطول أثناء الأعطال.": {
  "en": "A cached copy of your public profile and ads may remain visible, normally for an hour and longer during outages.",
  "fr": "Une copie en cache de votre profil public et de vos annonces peut rester visible, normalement une heure et plus longtemps en cas de panne.",
  "de": "Eine zwischengespeicherte Kopie Ihres öffentlichen Profils und Ihrer Anzeigen kann normalerweise eine Stunde, bei Störungen länger sichtbar bleiben.",
  "tr": "Herkese açık profilinizin ve ilanlarınızın önbellekteki kopyası normalde bir saat, kesintilerde daha uzun süre görünür kalabilir."
 },
 "تم حفظ بيانات {name} بنجاح.": {
  "en": "{name}'s details were saved.",
  "fr": "Les informations de {name} ont été enregistrées.",
  "de": "Die Daten von {name} wurden gespeichert.",
  "tr": "{name} bilgileri kaydedildi."
 },
 "تمت الموافقة على ملف الإمام ونشره.": {
  "en": "Imam profile approved and published.",
  "fr": "Profil d'imam validé et publié.",
  "de": "Imam-Profil freigegeben und veröffentlicht.",
  "tr": "İmam profili onaylandı ve yayınlandı."
 },
 "تم رفض ملف الإمام.": {
  "en": "Imam profile rejected.",
  "fr": "Profil d'imam refusé.",
  "de": "Imam-Profil abgelehnt.",
  "tr": "İmam profili reddedildi."
 },
 "حذف ملف \"{name}\" نهائياً؟": {
  "en": "Delete the profile \"{name}\" permanently?",
  "fr": "Supprimer définitivement le profil « {name} » ?",
  "de": "Profil \"{name}\" endgültig löschen?",
  "tr": "\"{name}\" profili kalıcı olarak silinsin mi?"
 },
 "تم حفظ تعديلات ({name}).": {
  "en": "Changes saved ({name}).",
  "fr": "Modifications enregistrées ({name}).",
  "de": "Änderungen gespeichert ({name}).",
  "tr": "Değişiklikler kaydedildi ({name})."
 },
 "تمت الموافقة على إعلان المسجد ونشره.": {
  "en": "Mosque ad approved and published.",
  "fr": "Annonce de mosquée validée et publiée.",
  "de": "Moschee-Anzeige freigegeben und veröffentlicht.",
  "tr": "Cami ilanı onaylandı ve yayınlandı."
 },
 "تم رفض إعلان المسجد.": {
  "en": "Mosque ad rejected.",
  "fr": "Annonce de mosquée refusée.",
  "de": "Moschee-Anzeige abgelehnt.",
  "tr": "Cami ilanı reddedildi."
 },
 "حذف إعلان \"{name}\" نهائياً؟": {
  "en": "Delete the ad \"{name}\" permanently?",
  "fr": "Supprimer définitivement l'annonce « {name} » ?",
  "de": "Anzeige \"{name}\" endgültig löschen?",
  "tr": "\"{name}\" ilanı kalıcı olarak silinsin mi?"
 },
 "تم إرسال طلب الترشح إلى ({name}).": {
  "en": "Application sent to ({name}).",
  "fr": "Candidature envoyée à ({name}).",
  "de": "Bewerbung an ({name}) gesendet.",
  "tr": "Başvuru gönderildi: ({name})."
 },
 "تم إرسال طلب التواصل إلى ({name}).": {
  "en": "Contact request sent to ({name}).",
  "fr": "Demande de contact envoyée à ({name}).",
  "de": "Kontaktanfrage an ({name}) gesendet.",
  "tr": "İletişim talebi gönderildi: ({name})."
 },
 "تم إرسال الرسالة إلى {n} حساب.": {
  "en": "Message sent to {n} accounts.",
  "fr": "Message envoyé à {n} comptes.",
  "de": "Nachricht an {n} Konten gesendet.",
  "tr": "Mesaj {n} hesaba gönderildi."
 },
 "أُرسلت الرسالة إلى {n} من {total}. تعذر الإرسال إلى البقية.": {
  "en": "Message sent to {n} of {total}. Sending to the rest failed.",
  "fr": "Message envoyé à {n} sur {total}. L'envoi aux autres a échoué.",
  "de": "Nachricht an {n} von {total} gesendet. An die übrigen fehlgeschlagen.",
  "tr": "Mesaj {total} hesaptan {n} tanesine gönderildi. Diğerlerine gönderilemedi."
 },
 "حذف هذه الرسالة؟": {
  "en": "Delete this message?",
  "fr": "Supprimer ce message ?",
  "de": "Diese Nachricht löschen?",
  "tr": "Bu mesaj silinsin mi?"
 },
 "تم إرسال البلاغ عن ({name}) إلى الإدارة.": {
  "en": "Report about ({name}) sent to the team.",
  "fr": "Signalement concernant ({name}) envoyé à l'équipe.",
  "de": "Meldung zu ({name}) an das Team gesendet.",
  "tr": "({name}) hakkındaki bildirim yönetime gönderildi."
 },
 "جاري التحميل…": {
  "en": "Loading…",
  "fr": "Chargement…",
  "de": "Wird geladen…",
  "tr": "Yükleniyor…"
 },
 "جاري تحميل البيانات…": {
  "en": "Loading data…",
  "fr": "Chargement des données…",
  "de": "Daten werden geladen…",
  "tr": "Veriler yükleniyor…"
 },
 "صدرت نسخة جديدة من الموقع": {
  "en": "A new version of the site is available",
  "fr": "Une nouvelle version du site est disponible",
  "de": "Eine neue Version der Website ist verfügbar",
  "tr": "Sitenin yeni sürümü yayınlandı"
 },
 "حدث خطأ غير متوقع": {
  "en": "Something went wrong",
  "fr": "Une erreur inattendue s'est produite",
  "de": "Ein unerwarteter Fehler ist aufgetreten",
  "tr": "Beklenmeyen bir hata oluştu"
 },
 "أعد تحميل الصفحة لاستعمال النسخة الجديدة.": {
  "en": "Reload the page to use the new version.",
  "fr": "Rechargez la page pour utiliser la nouvelle version.",
  "de": "Laden Sie die Seite neu, um die neue Version zu nutzen.",
  "tr": "Yeni sürümü kullanmak için sayfayı yenileyin."
 },
 "أعد تحميل الصفحة. إن تكرر الخطأ فراسل الإدارة.": {
  "en": "Reload the page. If the error persists, contact the team.",
  "fr": "Rechargez la page. Si l'erreur persiste, contactez l'équipe.",
  "de": "Laden Sie die Seite neu. Tritt der Fehler erneut auf, schreiben Sie dem Team.",
  "tr": "Sayfayı yenileyin. Hata tekrarlanırsa yönetime yazın."
 },
 "إعادة التحميل": {
  "en": "Reload",
  "fr": "Recharger",
  "de": "Neu laden",
  "tr": "Yeniden yükle"
 },
 "تسجيل الدخول إلى حسابك": {
  "en": "Sign in to your account",
  "fr": "Connexion à votre compte",
  "de": "Bei Ihrem Konto anmelden",
  "tr": "Hesabınıza giriş yapın"
 },
 "إكمال إنشاء حسابك": {
  "en": "Finish creating your account",
  "fr": "Terminer la création de votre compte",
  "de": "Kontoerstellung abschließen",
  "tr": "Hesabınızı oluşturmayı tamamlayın"
 },
 "منصة أئمة للأئمة والمساجد": {
  "en": "Aemmah for imams and mosques",
  "fr": "Aemmah pour les imams et les mosquées",
  "de": "Aemmah für Imame und Moscheen",
  "tr": "İmamlar ve camiler için Aemmah"
 },
 "تسجيل الدخول الآمن": {
  "en": "Secure sign-in",
  "fr": "Connexion sécurisée",
  "de": "Sichere Anmeldung",
  "tr": "Güvenli giriş"
 },
 "نستخدم اسمك ووسيلة الدخول فقط لإنشاء حسابك في المنصة، ولا نشاركها مع أحد.": {
  "en": "We use only your name and sign-in method to create your account, and we share them with no one.",
  "fr": "Nous utilisons uniquement votre nom et votre moyen de connexion pour créer votre compte, sans les partager.",
  "de": "Wir verwenden nur Ihren Namen und Ihre Anmeldemethode, um Ihr Konto zu erstellen, und geben sie an niemanden weiter.",
  "tr": "Adınızı ve giriş yönteminizi yalnızca hesabınızı oluşturmak için kullanırız; kimseyle paylaşmayız."
 },
 "المتابعة باستخدام حساب جوجل (Google)": {
  "en": "Continue with Google",
  "fr": "Continuer avec Google",
  "de": "Weiter mit Google",
  "tr": "Google ile devam et"
 },
 "المتابعة باستخدام فيسبوك (Facebook)": {
  "en": "Continue with Facebook",
  "fr": "Continuer avec Facebook",
  "de": "Weiter mit Facebook",
  "tr": "Facebook ile devam et"
 },
 "تم تسجيل الدخول بـ:": {
  "en": "Signed in as:",
  "fr": "Connecté en tant que :",
  "de": "Angemeldet als:",
  "tr": "Giriş yapılan hesap:"
 },
 "اسم صاحب الحساب": {
  "en": "Account holder's name",
  "fr": "Nom du titulaire",
  "de": "Name des Kontoinhabers",
  "tr": "Hesap sahibinin adı"
 },
 "الاسم الذي سيظهر في حسابك *": {
  "en": "Name shown on your account *",
  "fr": "Nom affiché sur votre compte *",
  "de": "In Ihrem Konto angezeigter Name *",
  "tr": "Hesabınızda görünecek ad *"
 },
 "مثال: الشيخ يوسف / مسجد النور": {
  "en": "e.g. Sheikh Youssef / An-Nur Mosque",
  "fr": "ex. Cheikh Youssef / Mosquée An-Nour",
  "de": "z. B. Scheich Yusuf / An-Nur-Moschee",
  "tr": "ör. Şeyh Yusuf / Nur Camii"
 },
 "ما هي صفتك في المنصة؟": {
  "en": "What is your role on the platform?",
  "fr": "Quel est votre rôle sur la plateforme ?",
  "de": "Welche Rolle haben Sie auf der Plattform?",
  "tr": "Platformdaki rolünüz nedir?"
 },
 "أنا إمام / قارئ": {
  "en": "I am an imam / reciter",
  "fr": "Je suis imam / récitant",
  "de": "Ich bin Imam / Rezitator",
  "tr": "İmam / kurrayım"
 },
 "إنشاء ملفي والتقديم للمساجد": {
  "en": "Create my profile and apply to mosques",
  "fr": "Créer mon profil et postuler aux mosquées",
  "de": "Profil erstellen und bei Moscheen bewerben",
  "tr": "Profilimi oluştur ve camilere başvur"
 },
 "نحن جمعية / مسجد": {
  "en": "We are an association / mosque",
  "fr": "Nous sommes une association / mosquée",
  "de": "Wir sind ein Verein / eine Moschee",
  "tr": "Biz bir dernek / camiyiz"
 },
 "نشر إعلان والبحث عن إمام": {
  "en": "Publish an ad and find an imam",
  "fr": "Publier une annonce et trouver un imam",
  "de": "Anzeige veröffentlichen und Imam finden",
  "tr": "İlan yayınla ve imam bul"
 },
 "لا يمكن تغيير نوع الحساب لاحقاً. حسابات المساجد ترى أرقام تواصل الأئمة بعد موافقة الإدارة على أول إعلان لها.": {
  "en": "The account type cannot be changed later. Mosque accounts see imams' contact numbers once the team approves their first ad.",
  "fr": "Le type de compte ne peut pas être modifié ensuite. Les comptes de mosquée voient les numéros des imams après la validation de leur première annonce.",
  "de": "Die Kontoart kann später nicht geändert werden. Moschee-Konten sehen die Kontaktnummern der Imame, sobald das Team ihre erste Anzeige freigibt.",
  "tr": "Hesap türü sonradan değiştirilemez. Cami hesapları, ilk ilanları yönetimce onaylandığında imamların numaralarını görür."
 },
 "قرأت": {
  "en": "I have read the",
  "fr": "J'ai lu la",
  "de": "Ich habe die",
  "tr": "Okudum:"
 },
 "وأوافق على معالجة بياناتي لغرض الربط بين الأئمة والمساجد، وأعلم أنه يمكنني حذف حسابي وبياناتي في أي وقت.": {
  "en": "and agree to the processing of my data to connect imams and mosques, and I know I can delete my account and data at any time.",
  "fr": "et j'accepte le traitement de mes données pour mettre en relation imams et mosquées ; je sais que je peux supprimer mon compte et mes données à tout moment.",
  "de": "gelesen und stimme der Verarbeitung meiner Daten zur Vermittlung zwischen Imamen und Moscheen zu; ich weiß, dass ich mein Konto und meine Daten jederzeit löschen kann.",
  "tr": "ve verilerimin imamlarla camileri buluşturmak amacıyla işlenmesini kabul ediyorum; hesabımı ve verilerimi istediğim zaman silebileceğimi biliyorum."
 },
 "إنشاء الحساب والمتابعة": {
  "en": "Create account and continue",
  "fr": "Créer le compte et continuer",
  "de": "Konto erstellen und fortfahren",
  "tr": "Hesabı oluştur ve devam et"
 },
 "المنصة في بدايتها. ستظهر هنا الإحصائيات (الروايات، الدول، التسجيلات الجديدة…) عندما يكتمل عدد كافٍ من الملفات والإعلانات المعتمدة.": {
  "en": "The platform is just starting. Statistics (riwayas, countries, new registrations…) will appear here once there are enough approved profiles and ads.",
  "fr": "La plateforme débute. Les statistiques (lectures, pays, nouvelles inscriptions…) apparaîtront ici quand il y aura assez de profils et d'annonces validés.",
  "de": "Die Plattform steht am Anfang. Statistiken (Lesarten, Länder, Neuanmeldungen…) erscheinen hier, sobald genug freigegebene Profile und Anzeigen vorhanden sind.",
  "tr": "Platform yeni başladı. Yeterli sayıda onaylı profil ve ilan olduğunda istatistikler (kıraatler, ülkeler, yeni kayıtlar…) burada görünecek."
 },
 "تصفح الأئمة": {
  "en": "Browse imams",
  "fr": "Voir les imams",
  "de": "Imame ansehen",
  "tr": "İmamlara göz at"
 },
 "أخرى": {
  "en": "Other",
  "fr": "Autre",
  "de": "Andere",
  "tr": "Diğer"
 },
 "غير محدد": {
  "en": "Not specified",
  "fr": "Non précisé",
  "de": "Nicht angegeben",
  "tr": "Belirtilmemiş"
 },
 "تأشيرة شنغن / إقامة أوروبية": {
  "en": "Schengen visa / European residence",
  "fr": "Visa Schengen / séjour européen",
  "de": "Schengen-Visum / EU-Aufenthalt",
  "tr": "Schengen vizesi / Avrupa oturumu"
 },
 "شهادة لغة ألمانية": {
  "en": "German language certificate",
  "fr": "Certificat d'allemand",
  "de": "Deutsch-Zertifikat",
  "tr": "Almanca dil belgesi"
 },
 "شواهد وإجازات": {
  "en": "Certificates and ijazas",
  "fr": "Diplômes et ijazas",
  "de": "Zeugnisse und Idschazas",
  "tr": "Belgeler ve icazetler"
 },
 "إحصائيات منصة أئمة (بيانات حقيقية ومحدّثة)": {
  "en": "Aemmah statistics (real, up-to-date data)",
  "fr": "Statistiques d'Aemmah (données réelles et à jour)",
  "de": "Aemmah-Statistik (echte, aktuelle Daten)",
  "tr": "Aemmah istatistikleri (gerçek ve güncel veriler)"
 },
 "المؤشرات العامة للتوظيف الشرعي والربط بين الأئمة والمساجد": {
  "en": "Key figures on connecting imams and mosques",
  "fr": "Indicateurs de la mise en relation entre imams et mosquées",
  "de": "Kennzahlen zur Vermittlung zwischen Imamen und Moscheen",
  "tr": "İmam ve camileri buluşturmaya dair genel göstergeler"
 },
 "أرقام محسوبة مباشرة من الملفات والإعلانات المعتمدة في المنصة.": {
  "en": "Figures computed directly from the approved profiles and ads on the platform.",
  "fr": "Chiffres calculés directement à partir des profils et annonces validés.",
  "de": "Zahlen direkt aus den freigegebenen Profilen und Anzeigen berechnet.",
  "tr": "Platformdaki onaylı profil ve ilanlardan doğrudan hesaplanan rakamlar."
 },
 "تصفح الأئمة ({n})": {
  "en": "Browse imams ({n})",
  "fr": "Voir les imams ({n})",
  "de": "Imame ansehen ({n})",
  "tr": "İmamlara göz at ({n})"
 },
 "إعلانات المساجد ({n})": {
  "en": "Mosque ads ({n})",
  "fr": "Annonces des mosquées ({n})",
  "de": "Moschee-Anzeigen ({n})",
  "tr": "Cami ilanları ({n})"
 },
 "عدد الإعلانات النشطة للمساجد": {
  "en": "Active mosque ads",
  "fr": "Annonces de mosquées actives",
  "de": "Aktive Moschee-Anzeigen",
  "tr": "Aktif cami ilanları"
 },
 "إعلان مفتوح": {
  "en": "open ads",
  "fr": "annonces ouvertes",
  "de": "offene Anzeigen",
  "tr": "açık ilan"
 },
 "تحديث فوري لاحتياجات المساجد بأوروبا": {
  "en": "Live view of mosques' needs in Europe",
  "fr": "Besoins des mosquées en Europe en temps réel",
  "de": "Aktueller Bedarf der Moscheen in Europa",
  "tr": "Avrupa'daki camilerin ihtiyaçları anlık"
 },
 "عدد الأئمة المتاحين حالياً": {
  "en": "Imams available now",
  "fr": "Imams disponibles",
  "de": "Aktuell verfügbare Imame",
  "tr": "Şu an müsait imamlar"
 },
 "إمام وقارئ معتمد": {
  "en": "approved imams and reciters",
  "fr": "imams et récitants validés",
  "de": "freigegebene Imame und Rezitatoren",
  "tr": "onaylı imam ve kurra"
 },
 "ملفات راجعتها الإدارة": {
  "en": "Profiles reviewed by the team",
  "fr": "Profils vérifiés par l'équipe",
  "de": "Vom Team geprüfte Profile",
  "tr": "Yönetimce incelenmiş profiller"
 },
 "إعلانات أُغلقت (تم التعاقد)": {
  "en": "Closed ads (imam hired)",
  "fr": "Annonces fermées (imam recruté)",
  "de": "Geschlossene Anzeigen (Imam gefunden)",
  "tr": "Kapanan ilanlar (anlaşma yapıldı)"
 },
 "إعلان مغلق": {
  "en": "closed ads",
  "fr": "annonces fermées",
  "de": "geschlossene Anzeigen",
  "tr": "kapalı ilan"
 },
 "المساجد التي أوقفت إعلانها بعد إيجاد إمام": {
  "en": "Mosques that stopped their ad after finding an imam",
  "fr": "Mosquées ayant arrêté leur annonce après avoir trouvé un imam",
  "de": "Moscheen, die ihre Anzeige nach dem Finden eines Imams beendet haben",
  "tr": "İmam bulduktan sonra ilanını durduran camiler"
 },
 "أئمة ملتزمون في رمضان": {
  "en": "Imams committed in Ramadan",
  "fr": "Imams engagés pendant le Ramadan",
  "de": "Im Ramadan gebundene Imame",
  "tr": "Ramazan'da görevli imamlar"
 },
 "متاحون بعد رمضان": {
  "en": "available after Ramadan",
  "fr": "disponibles après le Ramadan",
  "de": "nach Ramadan verfügbar",
  "tr": "Ramazan sonrası müsait"
 },
 "متاحون للتعاقد الدائم بعد العيد": {
  "en": "Available for a permanent contract after Eid",
  "fr": "Disponibles pour un contrat permanent après l'Aïd",
  "de": "Nach dem Fest für eine feste Stelle verfügbar",
  "tr": "Bayramdan sonra daimi sözleşmeye müsait"
 },
 "📈 التسجيلات الجديدة (آخر 6 أشهر)": {
  "en": "📈 New registrations (last 6 months)",
  "fr": "📈 Nouvelles inscriptions (6 derniers mois)",
  "de": "📈 Neuanmeldungen (letzte 6 Monate)",
  "tr": "📈 Yeni kayıtlar (son 6 ay)"
 },
 "عدد ملفات الأئمة وإعلانات المساجد المعتمدة حسب شهر التسجيل": {
  "en": "Approved imam profiles and mosque ads by month of registration",
  "fr": "Profils d'imams et annonces de mosquées validés par mois d'inscription",
  "de": "Freigegebene Imam-Profile und Moschee-Anzeigen nach Anmeldemonat",
  "tr": "Kayıt ayına göre onaylı imam profilleri ve cami ilanları"
 },
 "📖 توزيع الأئمة حسب الروايات القرآنية": {
  "en": "📖 Imams by Quranic riwaya",
  "fr": "📖 Imams par lecture coranique",
  "de": "📖 Imame nach Koran-Lesart",
  "tr": "📖 Kıraatlere göre imamlar"
 },
 "نسبة إتقان ورش وحفص والقراءات العشر": {
  "en": "Share of Warsh, Hafs and the ten qira'at",
  "fr": "Part de Warsh, Hafs et des dix lectures",
  "de": "Anteil von Warsch, Hafs und den zehn Lesarten",
  "tr": "Verş, Hafs ve on kıraat oranı"
 },
 "🗺️ توزيع إعلانات المساجد حسب الدولة": {
  "en": "🗺️ Mosque ads by country",
  "fr": "🗺️ Annonces de mosquées par pays",
  "de": "🗺️ Moschee-Anzeigen nach Land",
  "tr": "🗺️ Ülkelere göre cami ilanları"
 },
 "جميع الإعلانات المعتمدة": {
  "en": "All approved ads",
  "fr": "Toutes les annonces validées",
  "de": "Alle freigegebenen Anzeigen",
  "tr": "Tüm onaylı ilanlar"
 },
 "عدد المساجد": {
  "en": "Number of mosques",
  "fr": "Nombre de mosquées",
  "de": "Anzahl der Moscheen",
  "tr": "Cami sayısı"
 },
 "🛡️ التأشيرات والشواهد واللغة الألمانية": {
  "en": "🛡️ Visas, certificates and German",
  "fr": "🛡️ Visas, diplômes et allemand",
  "de": "🛡️ Visa, Zeugnisse und Deutsch",
  "tr": "🛡️ Vize, belgeler ve Almanca"
 },
 "كما صرّح بها الأئمة في ملفاتهم": {
  "en": "As declared by imams in their profiles",
  "fr": "Selon les déclarations des imams dans leurs profils",
  "de": "Wie von den Imamen in ihren Profilen angegeben",
  "tr": "İmamların profillerinde beyan ettiği şekilde"
 },
 "عدد الأئمة": {
  "en": "Number of imams",
  "fr": "Nombre d'imams",
  "de": "Anzahl der Imame",
  "tr": "İmam sayısı"
 },
 "حسابك في طريقه إلى الحذف": {
  "en": "Your account is being deleted",
  "fr": "Votre compte est en cours de suppression",
  "de": "Ihr Konto wird gelöscht",
  "tr": "Hesabınız silinmek üzere"
 },
 "طلبت حذف حسابك؛ يختفي ملفك وإعلاناتك العامة عادة خلال ساعة، وقد يستغرق ذلك وقتاً أطول أثناء الأعطال.": {
  "en": "You requested account deletion; your public profile and ads normally disappear within an hour, but may take longer during outages.",
  "fr": "Vous avez demandé la suppression de votre compte ; votre profil public et vos annonces disparaissent normalement en une heure, mais cela peut prendre plus longtemps en cas de panne.",
  "de": "Sie haben die Löschung beantragt; Ihr öffentliches Profil und Ihre Anzeigen verschwinden normalerweise innerhalb einer Stunde, bei Störungen kann es länger dauern.",
  "tr": "Hesabınızın silinmesini istediniz; herkese açık profiliniz ve ilanlarınız normalde bir saat içinde kaybolur, ancak kesintilerde daha uzun sürebilir."
 },
 "انتهت مهلة الأسبوع، وسيُحذف الحساب نهائياً قريباً.": {
  "en": "The one-week period is over; the account will be deleted permanently soon.",
  "fr": "Le délai d'une semaine est écoulé ; le compte sera bientôt supprimé définitivement.",
  "de": "Die Wochenfrist ist abgelaufen; das Konto wird in Kürze endgültig gelöscht.",
  "tr": "Bir haftalık süre doldu; hesap yakında kalıcı olarak silinecek."
 },
 "سيُحذف الحساب وكل بياناته نهائياً يوم": {
  "en": "The account and all its data will be deleted permanently on",
  "fr": "Le compte et toutes ses données seront définitivement supprimés le",
  "de": "Das Konto und alle Daten werden endgültig gelöscht am",
  "tr": "Hesap ve tüm verileri kalıcı olarak şu tarihte silinecek:"
 },
 "هل غيّرت رأيك؟ يمكنك استرجاع حسابك كما كان.": {
  "en": "Changed your mind? You can restore your account as it was.",
  "fr": "Vous avez changé d'avis ? Vous pouvez restaurer votre compte tel quel.",
  "de": "Meinung geändert? Sie können Ihr Konto wie zuvor wiederherstellen.",
  "tr": "Fikrinizi mi değiştirdiniz? Hesabınızı olduğu gibi geri yükleyebilirsiniz."
 },
 "استرجاع حسابي": {
  "en": "Restore my account",
  "fr": "Restaurer mon compte",
  "de": "Konto wiederherstellen",
  "tr": "Hesabımı geri yükle"
 },
 "احذفه الآن نهائياً": {
  "en": "Delete it permanently now",
  "fr": "Le supprimer définitivement maintenant",
  "de": "Jetzt endgültig löschen",
  "tr": "Şimdi kalıcı olarak sil"
 },
 "تسجيل الخروج وترك الحذف كما هو": {
  "en": "Sign out and keep the deletion",
  "fr": "Se déconnecter et maintenir la suppression",
  "de": "Abmelden und Löschung beibehalten",
  "tr": "Çıkış yap ve silmeyi sürdür"
 },
 "أرسلنا رابط إعادة تعيين كلمة المرور إلى بريدك.": {
  "en": "We sent a password reset link to your e-mail.",
  "fr": "Nous avons envoyé un lien de réinitialisation à votre e-mail.",
  "de": "Wir haben Ihnen einen Link zum Zurücksetzen des Passworts gesendet.",
  "tr": "Şifre sıfırlama bağlantısını e-postanıza gönderdik."
 },
 "تم إنشاء حسابك، وأرسلنا رسالة لتأكيد بريدك.": {
  "en": "Your account was created, and we sent an e-mail to confirm your address.",
  "fr": "Votre compte a été créé ; un e-mail de confirmation vous a été envoyé.",
  "de": "Ihr Konto wurde erstellt; wir haben Ihnen eine Bestätigungs-E-Mail gesendet.",
  "tr": "Hesabınız oluşturuldu; e-postanızı doğrulamak için bir mesaj gönderdik."
 },
 "أرسلنا رمز التحقق برسالة SMS.": {
  "en": "We sent a verification code by SMS.",
  "fr": "Nous avons envoyé un code de vérification par SMS.",
  "de": "Wir haben einen Bestätigungscode per SMS gesendet.",
  "tr": "Doğrulama kodunu SMS ile gönderdik."
 },
 "الدخول أو إنشاء حساب بالبريد الإلكتروني": {
  "en": "Sign in or create an account with e-mail",
  "fr": "Se connecter ou créer un compte par e-mail",
  "de": "Weiter mit E-Mail",
  "tr": "E-posta ile giriş yap veya hesap oluştur"
 },
 "رقم الهاتف": {
  "en": "Phone number",
  "fr": "Numéro de téléphone",
  "de": "Telefonnummer",
  "tr": "Telefon numarası"
 },
 "الدخول بالبريد الإلكتروني": {
  "en": "Sign in with e-mail",
  "fr": "Connexion par e-mail",
  "de": "Mit E-Mail anmelden",
  "tr": "E-posta ile giriş"
 },
 "إنشاء حساب بالبريد": {
  "en": "Create an account with e-mail",
  "fr": "Créer un compte par e-mail",
  "de": "Konto mit E-Mail erstellen",
  "tr": "E-posta ile hesap oluştur"
 },
 "استعادة كلمة المرور": {
  "en": "Reset password",
  "fr": "Réinitialiser le mot de passe",
  "de": "Passwort zurücksetzen",
  "tr": "Şifreyi sıfırla"
 },
 "كلمة مرور (8 أحرف على الأقل)": {
  "en": "Password (at least 8 characters)",
  "fr": "Mot de passe (8 caractères minimum)",
  "de": "Passwort (mindestens 8 Zeichen)",
  "tr": "Şifre (en az 8 karakter)"
 },
 "كلمة المرور": {
  "en": "Password",
  "fr": "Mot de passe",
  "de": "Passwort",
  "tr": "Şifre"
 },
 "إنشاء الحساب": {
  "en": "Create account",
  "fr": "Créer le compte",
  "de": "Konto erstellen",
  "tr": "Hesap oluştur"
 },
 "إرسال رابط الاستعادة": {
  "en": "Send reset link",
  "fr": "Envoyer le lien",
  "de": "Link senden",
  "tr": "Sıfırlama bağlantısını gönder"
 },
 "ليس لديك حساب؟ أنشئ حساباً": {
  "en": "No account? Create one",
  "fr": "Pas de compte ? Créez-en un",
  "de": "Kein Konto? Jetzt erstellen",
  "tr": "Hesabınız yok mu? Oluşturun"
 },
 "نسيت كلمة المرور؟": {
  "en": "Forgot your password?",
  "fr": "Mot de passe oublié ?",
  "de": "Passwort vergessen?",
  "tr": "Şifrenizi mi unuttunuz?"
 },
 "لديك حساب؟ سجّل الدخول": {
  "en": "Have an account? Sign in",
  "fr": "Déjà un compte ? Connectez-vous",
  "de": "Schon ein Konto? Anmelden",
  "tr": "Hesabınız var mı? Giriş yapın"
 },
 "الدخول برقم الهاتف": {
  "en": "Sign in with phone number",
  "fr": "Connexion par téléphone",
  "de": "Mit Telefonnummer anmelden",
  "tr": "Telefon numarasıyla giriş"
 },
 "رقم الهاتف بالصيغة الدولية": {
  "en": "Phone number in international format",
  "fr": "Numéro au format international",
  "de": "Telefonnummer im internationalen Format",
  "tr": "Uluslararası formatta telefon numarası"
 },
 "رمز التحقق": {
  "en": "Verification code",
  "fr": "Code de vérification",
  "de": "Bestätigungscode",
  "tr": "Doğrulama kodu"
 },
 "تأكيد الرمز والدخول": {
  "en": "Confirm code and sign in",
  "fr": "Confirmer le code et se connecter",
  "de": "Code bestätigen und anmelden",
  "tr": "Kodu onayla ve giriş yap"
 },
 "إرسال رمز التحقق": {
  "en": "Send verification code",
  "fr": "Envoyer le code",
  "de": "Bestätigungscode senden",
  "tr": "Doğrulama kodunu gönder"
 },
 "تغيير الرقم أو إعادة الإرسال": {
  "en": "Change number or resend",
  "fr": "Changer de numéro ou renvoyer",
  "de": "Nummer ändern oder erneut senden",
  "tr": "Numarayı değiştir veya yeniden gönder"
 },
 "الوظيفة / المهمة": {
  "en": "Position / task",
  "fr": "Poste / mission",
  "de": "Tätigkeit / Aufgabe",
  "tr": "Görev"
 },
 "مثال: إمام وخطيب": {
  "en": "e.g. Imam and preacher",
  "fr": "ex. Imam et prédicateur",
  "de": "z. B. Imam und Prediger",
  "tr": "ör. İmam ve hatip"
 },
 "المسجد / الجهة والمدينة": {
  "en": "Mosque / organisation and city",
  "fr": "Mosquée / organisme et ville",
  "de": "Moschee / Einrichtung und Stadt",
  "tr": "Cami / kurum ve şehir"
 },
 "مثال: مسجد النور، ليون": {
  "en": "e.g. An-Nur Mosque, Lyon",
  "fr": "ex. Mosquée An-Nour, Lyon",
  "de": "z. B. An-Nur-Moschee, Lyon",
  "tr": "ör. Nur Camii, Lyon"
 },
 "من سنة": {
  "en": "From year",
  "fr": "De l'année",
  "de": "Von Jahr",
  "tr": "Başlangıç yılı"
 },
 "إلى سنة": {
  "en": "To year",
  "fr": "À l'année",
  "de": "Bis Jahr",
  "tr": "Bitiş yılı"
 },
 "حذف هذه الوظيفة": {
  "en": "Delete this position",
  "fr": "Supprimer ce poste",
  "de": "Diese Tätigkeit löschen",
  "tr": "Bu görevi sil"
 },
 "إضافة وظيفة أو مهمة": {
  "en": "Add a position or task",
  "fr": "Ajouter un poste ou une mission",
  "de": "Tätigkeit oder Aufgabe hinzufügen",
  "tr": "Görev ekle"
 },
 "الشهادة / الإجازة": {
  "en": "Certificate / ijaza",
  "fr": "Diplôme / ijaza",
  "de": "Zeugnis / Idschaza",
  "tr": "Belge / icazet"
 },
 "مثال: إجازة برواية ورش بالسند": {
  "en": "e.g. Ijaza in the Warsh riwaya with chain of transmission",
  "fr": "ex. Ijaza dans la lecture Warsh avec chaîne de transmission",
  "de": "z. B. Idschaza in der Lesart Warsch mit Überlieferungskette",
  "tr": "ör. Senedli Verş rivayeti icazeti"
 },
 "الجهة المانحة / الشيخ": {
  "en": "Issuer / sheikh",
  "fr": "Établissement / cheikh",
  "de": "Aussteller / Scheich",
  "tr": "Veren kurum / hoca"
 },
 "مثال: معهد محمد السادس للقراءات": {
  "en": "e.g. Mohammed VI Institute of Qira'at",
  "fr": "ex. Institut Mohammed VI des lectures coraniques",
  "de": "z. B. Mohammed-VI-Institut für Koranlesarten",
  "tr": "ör. VI. Muhammed Kıraat Enstitüsü"
 },
 "السنة": {
  "en": "Year",
  "fr": "Année",
  "de": "Jahr",
  "tr": "Yıl"
 },
 "حذف هذه الشهادة": {
  "en": "Delete this certificate",
  "fr": "Supprimer ce diplôme",
  "de": "Dieses Zeugnis löschen",
  "tr": "Bu belgeyi sil"
 },
 "إضافة شهادة أو إجازة": {
  "en": "Add a certificate or ijaza",
  "fr": "Ajouter un diplôme ou une ijaza",
  "de": "Zeugnis oder Idschaza hinzufügen",
  "tr": "Belge veya icazet ekle"
 },
 "دولة أخرى… (اكتبها ثم اضغط إضافة)": {
  "en": "Another country… (type it, then press Add)",
  "fr": "Autre pays… (saisissez-le puis appuyez sur Ajouter)",
  "de": "Anderes Land… (eingeben und auf Hinzufügen tippen)",
  "tr": "Başka ülke… (yazıp Ekle'ye basın)"
 },
 "المدينة أو المنطقة (اختياري — اتركه فارغاً لأي مكان في الدولة)": {
  "en": "City or region (optional — leave empty for anywhere in the country)",
  "fr": "Ville ou région (facultatif — laissez vide pour tout le pays)",
  "de": "Stadt oder Region (optional – leer lassen für das ganze Land)",
  "tr": "Şehir veya bölge (isteğe bağlı — ülkenin her yeri için boş bırakın)"
 },
 "حذف {x}": {
  "en": "Delete {x}",
  "fr": "Supprimer {x}",
  "de": "{x} löschen",
  "tr": "{x} sil"
 },
 "اللغة، مثل: الفرنسية": {
  "en": "Language, e.g. French",
  "fr": "Langue, ex. français",
  "de": "Sprache, z. B. Französisch",
  "tr": "Dil, ör. Fransızca"
 },
 "المستوى": {
  "en": "Level",
  "fr": "Niveau",
  "de": "Niveau",
  "tr": "Seviye"
 },
 "حذف هذه اللغة": {
  "en": "Delete this language",
  "fr": "Supprimer cette langue",
  "de": "Diese Sprache löschen",
  "tr": "Bu dili sil"
 },
 "إضافة لغة": {
  "en": "Add a language",
  "fr": "Ajouter une langue",
  "de": "Sprache hinzufügen",
  "tr": "Dil ekle"
 },
 "الاسم مطلوب.": {
  "en": "Name is required.",
  "fr": "Le nom est obligatoire.",
  "de": "Der Name ist erforderlich.",
  "tr": "Ad zorunludur."
 },
 "العمر يجب أن يكون بين 18 و 90 سنة (أو اتركه فارغاً).": {
  "en": "Age must be between 18 and 90 (or leave it empty).",
  "fr": "L'âge doit être compris entre 18 et 90 ans (ou laissez vide).",
  "de": "Das Alter muss zwischen 18 und 90 liegen (oder leer lassen).",
  "tr": "Yaş 18 ile 90 arasında olmalı (veya boş bırakın)."
 },
 "رقم الهاتف غير صحيح. اكتبه بالصيغة الدولية مثل +212600000000": {
  "en": "Invalid phone number. Use the international format, e.g. +212600000000",
  "fr": "Numéro invalide. Utilisez le format international, ex. +212600000000",
  "de": "Ungültige Telefonnummer. Internationales Format verwenden, z. B. +212600000000",
  "tr": "Telefon numarası geçersiz. Uluslararası formatta yazın, ör. +212600000000"
 },
 "رقم الواتساب غير صحيح.": {
  "en": "Invalid WhatsApp number.",
  "fr": "Numéro WhatsApp invalide.",
  "de": "Ungültige WhatsApp-Nummer.",
  "tr": "WhatsApp numarası geçersiz."
 },
 "البريد الإلكتروني غير صحيح.": {
  "en": "Invalid e-mail address.",
  "fr": "Adresse e-mail invalide.",
  "de": "Ungültige E-Mail-Adresse.",
  "tr": "E-posta adresi geçersiz."
 },
 "رابط اليوتيوب غير صحيح.": {
  "en": "Invalid YouTube link.",
  "fr": "Lien YouTube invalide.",
  "de": "Ungültiger YouTube-Link.",
  "tr": "YouTube bağlantısı geçersiz."
 },
 "اكتب المدن أو المناطق التي يمكنك أن تخطب فيها الجمعة.": {
  "en": "Enter the cities or regions where you can give the Friday sermon.",
  "fr": "Indiquez les villes ou régions où vous pouvez prêcher le vendredi.",
  "de": "Geben Sie die Städte oder Regionen an, in denen Sie die Freitagspredigt halten können.",
  "tr": "Cuma hutbesi okuyabileceğiniz şehir veya bölgeleri yazın."
 },
 "اكتب المسافة بالكيلومتر (من 1 إلى 500).": {
  "en": "Enter the distance in kilometres (1 to 500).",
  "fr": "Indiquez la distance en kilomètres (de 1 à 500).",
  "de": "Entfernung in Kilometern angeben (1 bis 500).",
  "tr": "Mesafeyi kilometre olarak yazın (1 ile 500 arası)."
 },
 "لم يتم حفظ الملف: {e}": {
  "en": "The profile was not saved: {e}",
  "fr": "Le profil n'a pas été enregistré : {e}",
  "de": "Das Profil wurde nicht gespeichert: {e}",
  "tr": "Profil kaydedilmedi: {e}"
 },
 "تعديل الملف الحالي": {
  "en": "Edit current profile",
  "fr": "Modifier le profil actuel",
  "de": "Aktuelles Profil bearbeiten",
  "tr": "Mevcut profili düzenle"
 },
 "تسجيل ملف إمام جديد": {
  "en": "Register a new imam profile",
  "fr": "Inscrire un nouveau profil d'imam",
  "de": "Neues Imam-Profil anlegen",
  "tr": "Yeni imam profili oluştur"
 },
 "تحرير بيانات: {name}": {
  "en": "Edit details: {name}",
  "fr": "Modifier : {name}",
  "de": "Daten bearbeiten: {name}",
  "tr": "Bilgileri düzenle: {name}"
 },
 "إضافة ملف إمام وقارئ جديد": {
  "en": "Add a new imam and reciter profile",
  "fr": "Ajouter un profil d'imam et récitant",
  "de": "Neues Imam- und Rezitator-Profil hinzufügen",
  "tr": "Yeni imam ve kurra profili ekle"
 },
 "01. المعلومات الشخصية": {
  "en": "01. Personal information",
  "fr": "01. Informations personnelles",
  "de": "01. Persönliche Angaben",
  "tr": "01. Kişisel bilgiler"
 },
 "الاسم الكامل *": {
  "en": "Full name *",
  "fr": "Nom complet *",
  "de": "Vollständiger Name *",
  "tr": "Ad soyad *"
 },
 "مثال: الشيخ يوسف الإدريسي": {
  "en": "e.g. Sheikh Youssef El Idrissi",
  "fr": "ex. Cheikh Youssef El Idrissi",
  "de": "z. B. Scheich Yusuf El Idrissi",
  "tr": "ör. Şeyh Yusuf el-İdrisi"
 },
 "العمر (بالسنوات)": {
  "en": "Age (years)",
  "fr": "Âge (années)",
  "de": "Alter (Jahre)",
  "tr": "Yaş"
 },
 "مثال: مغربي": {
  "en": "e.g. Moroccan",
  "fr": "ex. marocaine",
  "de": "z. B. marokkanisch",
  "tr": "ör. Faslı"
 },
 "مكان الإقامة الحالي (المدينة والبلد)": {
  "en": "Current place of residence (city and country)",
  "fr": "Lieu de résidence actuel (ville et pays)",
  "de": "Aktueller Wohnort (Stadt und Land)",
  "tr": "Şu anki ikamet yeri (şehir ve ülke)"
 },
 "مثال: فاس، المغرب — أو: كولونيا، ألمانيا": {
  "en": "e.g. Fes, Morocco — or: Cologne, Germany",
  "fr": "ex. Fès, Maroc — ou : Cologne, Allemagne",
  "de": "z. B. Fès, Marokko – oder: Köln, Deutschland",
  "tr": "ör. Fes, Fas — veya: Köln, Almanya"
 },
 "02. الإقامة في أوروبا والتأشيرة": {
  "en": "02. Residence in Europe and visa",
  "fr": "02. Résidence en Europe et visa",
  "de": "02. Wohnsitz in Europa und Visum",
  "tr": "02. Avrupa'da ikamet ve vize"
 },
 "أنا مقيم حالياً في دولة أوروبية (لا أحتاج إجراءات استقدام)": {
  "en": "I currently live in a European country (no visa process needed)",
  "fr": "Je réside actuellement dans un pays européen (aucune démarche de visa)",
  "de": "Ich wohne derzeit in einem europäischen Land (kein Visumverfahren nötig)",
  "tr": "Şu an bir Avrupa ülkesinde yaşıyorum (vize işlemine gerek yok)"
 },
 "هل لديك فيزا شنغن أو إقامة أوروبية حالياً؟": {
  "en": "Do you currently have a Schengen visa or European residence permit?",
  "fr": "Avez-vous actuellement un visa Schengen ou un titre de séjour européen ?",
  "de": "Haben Sie derzeit ein Schengen-Visum oder einen europäischen Aufenthaltstitel?",
  "tr": "Şu an Schengen vizeniz veya Avrupa oturumunuz var mı?"
 },
 "لا — ليس لدي فيزا حالياً": {
  "en": "No — I don't have a visa at the moment",
  "fr": "Non — je n'ai pas de visa actuellement",
  "de": "Nein – derzeit kein Visum",
  "tr": "Hayır — şu an vizem yok"
 },
 "نعم — لدي فيزا شنغن سارية أو إقامة أوروبية": {
  "en": "Yes — I have a valid Schengen visa or European residence permit",
  "fr": "Oui — j'ai un visa Schengen valide ou un titre de séjour européen",
  "de": "Ja – gültiges Schengen-Visum oder europäischer Aufenthaltstitel",
  "tr": "Evet — geçerli Schengen vizem veya Avrupa oturumum var"
 },
 "توضيح حالة التأشيرة أو الجواز": {
  "en": "Details on visa or passport status",
  "fr": "Précisions sur le visa ou le passeport",
  "de": "Angaben zu Visum oder Reisepass",
  "tr": "Vize veya pasaport durumu açıklaması"
 },
 "مثال: تأشيرة شنغن صالحة حتى 2027 / جواز سفر جاهز": {
  "en": "e.g. Schengen visa valid until 2027 / passport ready",
  "fr": "ex. visa Schengen valide jusqu'en 2027 / passeport prêt",
  "de": "z. B. Schengen-Visum gültig bis 2027 / Reisepass vorhanden",
  "tr": "ör. 2027'ye kadar geçerli Schengen vizesi / pasaport hazır"
 },
 "رفع نسخة الفيزا / الإقامة (PDF أو صورة، 5MB كحد أقصى) — تراها الإدارة فقط:": {
  "en": "Upload a copy of the visa / residence permit (PDF or image, max 5MB) — seen by the team only:",
  "fr": "Envoyer une copie du visa / titre de séjour (PDF ou image, 5 Mo max.) — visible uniquement par l'équipe :",
  "de": "Kopie von Visum / Aufenthaltstitel hochladen (PDF oder Bild, max. 5 MB) – nur für das Team sichtbar:",
  "tr": "Vize / oturum kopyası yükleyin (PDF veya görsel, en fazla 5MB) — yalnızca yönetim görür:"
 },
 "سيتم رفع: {name}": {
  "en": "To be uploaded: {name}",
  "fr": "À envoyer : {name}",
  "de": "Wird hochgeladen: {name}",
  "tr": "Yüklenecek: {name}"
 },
 "الملف الحالي: {name}": {
  "en": "Current file: {name}",
  "fr": "Fichier actuel : {name}",
  "de": "Aktuelle Datei: {name}",
  "tr": "Mevcut dosya: {name}"
 },
 "تعذر فتح الملف.": {
  "en": "Could not open the file.",
  "fr": "Impossible d'ouvrir le fichier.",
  "de": "Die Datei konnte nicht geöffnet werden.",
  "tr": "Dosya açılamadı."
 },
 "عرض": {
  "en": "View",
  "fr": "Voir",
  "de": "Ansehen",
  "tr": "Gör"
 },
 "03. حالة التفرغ والصفة": {
  "en": "03. Availability and title",
  "fr": "03. Disponibilité et titre",
  "de": "03. Verfügbarkeit und Titel",
  "tr": "03. Müsaitlik ve unvan"
 },
 "حالة التفرغ *": {
  "en": "Availability *",
  "fr": "Disponibilité *",
  "de": "Verfügbarkeit *",
  "tr": "Müsaitlik *"
 },
 "متاح حالياً (لرمضان أو للإمامة الدائمة)": {
  "en": "Available now (for Ramadan or a permanent post)",
  "fr": "Disponible maintenant (Ramadan ou poste permanent)",
  "de": "Jetzt verfügbar (Ramadan oder feste Stelle)",
  "tr": "Şu an müsait (Ramazan veya daimi görev)"
 },
 "ملتزم في رمضان — ومتاح للتعاقد بعده": {
  "en": "Committed in Ramadan — available for a contract afterwards",
  "fr": "Engagé pendant le Ramadan — disponible pour un contrat ensuite",
  "de": "Im Ramadan gebunden – danach für einen Vertrag verfügbar",
  "tr": "Ramazan'da görevli — sonrasında sözleşmeye müsait"
 },
 "إيقاف الإعلان مؤقتاً (إخفاء الملف)": {
  "en": "Pause the listing (hide the profile)",
  "fr": "Suspendre l'annonce (masquer le profil)",
  "de": "Eintrag pausieren (Profil ausblenden)",
  "tr": "İlanı duraklat (profili gizle)"
 },
 "الصفة": {
  "en": "Title",
  "fr": "Titre",
  "de": "Titel",
  "tr": "Unvan"
 },
 "متاح للمقيمين في أوروبا فقط": {
  "en": "Only for those living in Europe",
  "fr": "Uniquement pour les résidents en Europe",
  "de": "Nur für Personen mit Wohnsitz in Europa",
  "tr": "Yalnızca Avrupa'da yaşayanlar için"
 },
 "«إمام وخطيب»: يؤمّ الناس ويخطب الجمعة في المسجد نفسه. «خطيب فقط»: يخطب الجمعة في مساجد مختلفة": {
  "en": "«Imam and preacher»: leads the prayers and gives the Friday sermon at the same mosque. «Preacher only»: gives the Friday sermon at different mosques",
  "fr": "« Imam et prédicateur » : dirige les prières et fait le sermon du vendredi dans la même mosquée. « Prédicateur uniquement » : prêche le vendredi dans différentes mosquées",
  "de": "„Imam und Prediger“: leitet die Gebete und hält die Freitagspredigt in derselben Moschee. „Nur Prediger“: hält die Freitagspredigt in verschiedenen Moscheen",
  "tr": "«İmam ve hatip»: aynı camide namaz kıldırır ve Cuma hutbesi okur. «Yalnızca hatip»: farklı camilerde Cuma hutbesi okur"
 },
 "، وتظهر له خانات مناطق الخطابة والسيارة.": {
  "en": ", and gets fields for preaching areas and car.",
  "fr": ", et dispose des champs zones de prédication et voiture.",
  "de": "; dafür erscheinen Felder für Predigtgebiete und Auto.",
  "tr": "; hatiplik bölgeleri ve araba alanları açılır."
 },
 " — متاح للمقيمين في أوروبا فقط (اختر ذلك في القسم 02).": {
  "en": " — only for those living in Europe (choose this in section 02).",
  "fr": " — uniquement pour les résidents en Europe (à choisir dans la section 02).",
  "de": " – nur bei Wohnsitz in Europa (in Abschnitt 02 auswählen).",
  "tr": " — yalnızca Avrupa'da yaşayanlar için (bölüm 02'de seçin)."
 },
 "صفة أخرى (اختياري)، مثل: مؤذن، واعظ، مدرّس تجويد — افصل بينها بفاصلة": {
  "en": "Other title (optional), e.g. muezzin, preacher, tajwid teacher — separate with commas",
  "fr": "Autre titre (facultatif), ex. muezzin, prêcheur, enseignant de tajwid — séparés par des virgules",
  "de": "Weiterer Titel (optional), z. B. Muezzin, Prediger, Tadschwid-Lehrer – durch Kommas trennen",
  "tr": "Diğer unvan (isteğe bağlı), ör. müezzin, vaiz, tecvit hocası — virgülle ayırın"
 },
 "صفات أخرى": {
  "en": "Other titles",
  "fr": "Autres titres",
  "de": "Weitere Titel",
  "tr": "Diğer unvanlar"
 },
 "الترشح كخطيب جمعة": {
  "en": "Applying as a Friday preacher",
  "fr": "Candidature comme prédicateur du vendredi",
  "de": "Bewerbung als Freitagsprediger",
  "tr": "Cuma hatibi olarak başvuru"
 },
 "أرشّح نفسي خطيباً للجمعة": {
  "en": "I put myself forward as a Friday preacher",
  "fr": "Je me propose comme prédicateur du vendredi",
  "de": "Ich biete mich als Freitagsprediger an",
  "tr": "Kendimi Cuma hatibi olarak aday gösteriyorum"
 },
 "تظهر هذه المعلومات في ملفك للمساجد التي تبحث عن خطيب.": {
  "en": "This information appears in your profile for mosques looking for a preacher.",
  "fr": "Ces informations apparaissent dans votre profil pour les mosquées qui cherchent un prédicateur.",
  "de": "Diese Angaben erscheinen in Ihrem Profil für Moscheen, die einen Prediger suchen.",
  "tr": "Bu bilgiler, hatip arayan camilere profilinizde gösterilir."
 },
 "أين يمكنك أن تخطب الجمعة؟": {
  "en": "Where can you give the Friday sermon?",
  "fr": "Où pouvez-vous prêcher le vendredi ?",
  "de": "Wo können Sie die Freitagspredigt halten?",
  "tr": "Cuma hutbesini nerede okuyabilirsiniz?"
 },
 "في مدن أو مناطق أحددها": {
  "en": "In cities or regions I specify",
  "fr": "Dans des villes ou régions que j'indique",
  "de": "In Städten oder Regionen, die ich angebe",
  "tr": "Belirttiğim şehir veya bölgelerde"
 },
 "قرب مكان سكني (بالكيلومتر)": {
  "en": "Near where I live (in kilometres)",
  "fr": "Près de chez moi (en kilomètres)",
  "de": "In der Nähe meines Wohnorts (in Kilometern)",
  "tr": "Yaşadığım yere yakın (kilometre)"
 },
 "المدن أو المناطق": {
  "en": "Cities or regions",
  "fr": "Villes ou régions",
  "de": "Städte oder Regionen",
  "tr": "Şehirler veya bölgeler"
 },
 "مثال: كولونيا، بون، دوسلدورف — أو: ولاية شمال الراين": {
  "en": "e.g. Cologne, Bonn, Düsseldorf — or: North Rhine-Westphalia",
  "fr": "ex. Cologne, Bonn, Düsseldorf — ou : Rhénanie-du-Nord-Westphalie",
  "de": "z. B. Köln, Bonn, Düsseldorf – oder: Nordrhein-Westfalen",
  "tr": "ör. Köln, Bonn, Düsseldorf — veya: Kuzey Ren-Vestfalya"
 },
 "المسافة التي يمكنك قطعها من مكان سكنك": {
  "en": "Distance you can travel from where you live",
  "fr": "Distance que vous pouvez parcourir depuis chez vous",
  "de": "Entfernung, die Sie von Ihrem Wohnort aus fahren können",
  "tr": "Yaşadığınız yerden gidebileceğiniz mesafe"
 },
 "كيلومتر تقريباً": {
  "en": "kilometres approx.",
  "fr": "kilomètres environ",
  "de": "Kilometer ungefähr",
  "tr": "kilometre kadar"
 },
 "هل عندك سيارة؟": {
  "en": "Do you have a car?",
  "fr": "Avez-vous une voiture ?",
  "de": "Haben Sie ein Auto?",
  "tr": "Arabanız var mı?"
 },
 "نعم، عندي سيارة": {
  "en": "Yes, I have a car",
  "fr": "Oui, j'ai une voiture",
  "de": "Ja, ich habe ein Auto",
  "tr": "Evet, arabam var"
 },
 "04. العمل، الصورة، وبيانات التواصل": {
  "en": "04. Work, photo and contact details",
  "fr": "04. Travail, photo et coordonnées",
  "de": "04. Tätigkeit, Foto und Kontaktdaten",
  "tr": "04. İş, fotoğraf ve iletişim bilgileri"
 },
 "الوظيفة / المهنة الحالية": {
  "en": "Current job / occupation",
  "fr": "Emploi / profession actuel",
  "de": "Aktuelle Tätigkeit / Beruf",
  "tr": "Şu anki görev / meslek"
 },
 "مثال: إمام وخطيب بمسجد الرحمة، طنجة": {
  "en": "e.g. Imam and preacher at Ar-Rahma Mosque, Tangier",
  "fr": "ex. Imam et prédicateur à la mosquée Ar-Rahma, Tanger",
  "de": "z. B. Imam und Prediger der Ar-Rahma-Moschee, Tanger",
  "tr": "ör. Rahma Camii imam-hatibi, Tanca"
 },
 "الحالة العائلية": {
  "en": "Marital status",
  "fr": "Situation familiale",
  "de": "Familienstand",
  "tr": "Medeni durum"
 },
 "— لا أرغب في ذكرها —": {
  "en": "— I prefer not to say —",
  "fr": "— Je préfère ne pas le dire —",
  "de": "— Keine Angabe —",
  "tr": "— Belirtmek istemiyorum —"
 },
 "الصورة الشخصية (اختيارية):": {
  "en": "Profile photo (optional):",
  "fr": "Photo de profil (facultative) :",
  "de": "Profilfoto (optional):",
  "tr": "Profil fotoğrafı (isteğe bağlı):"
 },
 "إذا لم ترفع صورة تظهر صورة رمزية موحدة. تُصغَّر الصورة تلقائياً قبل الحفظ.": {
  "en": "If you don't upload a photo, a standard avatar is shown. The photo is resized automatically before saving.",
  "fr": "Sans photo, un avatar standard s'affiche. La photo est réduite automatiquement avant l'enregistrement.",
  "de": "Ohne Foto wird ein einheitlicher Avatar angezeigt. Das Foto wird vor dem Speichern automatisch verkleinert.",
  "tr": "Fotoğraf yüklemezseniz standart bir avatar gösterilir. Fotoğraf kaydetmeden önce otomatik küçültülür."
 },
 "رفع صورة من جهازك": {
  "en": "Upload a photo from your device",
  "fr": "Envoyer une photo depuis votre appareil",
  "de": "Foto vom Gerät hochladen",
  "tr": "Cihazınızdan fotoğraf yükleyin"
 },
 "استعادة الصورة الرمزية": {
  "en": "Restore the avatar",
  "fr": "Rétablir l'avatar",
  "de": "Avatar wiederherstellen",
  "tr": "Avatarı geri getir"
 },
 "بيانات التواصل (محمية: تظهر فقط للمساجد التي وثقتها الإدارة، ولا تظهر للزوار):": {
  "en": "Contact details (protected: shown only to mosques verified by the team, never to visitors):",
  "fr": "Coordonnées (protégées : visibles uniquement par les mosquées vérifiées, jamais par les visiteurs) :",
  "de": "Kontaktdaten (geschützt: nur für vom Team geprüfte Moscheen sichtbar, nie für Besucher):",
  "tr": "İletişim bilgileri (korunur: yalnızca yönetimce doğrulanmış camilere gösterilir, ziyaretçilere asla):"
 },
 "رقم الهاتف *": {
  "en": "Phone number *",
  "fr": "Numéro de téléphone *",
  "de": "Telefonnummer *",
  "tr": "Telefon numarası *"
 },
 "رقم الواتساب (إن اختلف)": {
  "en": "WhatsApp number (if different)",
  "fr": "Numéro WhatsApp (s'il est différent)",
  "de": "WhatsApp-Nummer (falls abweichend)",
  "tr": "WhatsApp numarası (farklıysa)"
 },
 "البريد الإلكتروني *": {
  "en": "E-mail *",
  "fr": "E-mail *",
  "de": "E-Mail *",
  "tr": "E-posta *"
 },
 "05. الشواهد العلمية، الرواية، واللغات": {
  "en": "05. Certificates, riwaya and languages",
  "fr": "05. Diplômes, lecture et langues",
  "de": "05. Zeugnisse, Lesart und Sprachen",
  "tr": "05. Belgeler, kıraat ve diller"
 },
 "توفر الشواهد والإجازات": {
  "en": "Certificates and ijazas",
  "fr": "Diplômes et ijazas",
  "de": "Zeugnisse und Idschazas",
  "tr": "Belgeler ve icazetler"
 },
 "حافظ لكتاب الله (بدون شهادة)": {
  "en": "Memorised the Quran (no certificate)",
  "fr": "A mémorisé le Coran (sans diplôme)",
  "de": "Hat den Koran auswendig gelernt (ohne Zeugnis)",
  "tr": "Hâfız (belgesiz)"
 },
 "نعم — لدي شواهد وإجازات": {
  "en": "Yes — I have certificates and ijazas",
  "fr": "Oui — j'ai des diplômes et des ijazas",
  "de": "Ja – ich habe Zeugnisse und Idschazas",
  "tr": "Evet — belge ve icazetlerim var"
 },
 "المؤهل العلمي الرئيسي": {
  "en": "Main qualification",
  "fr": "Diplôme principal",
  "de": "Hauptabschluss",
  "tr": "Ana nitelik"
 },
 "مثال: إجازة في الدراسات الإسلامية": {
  "en": "e.g. Degree in Islamic studies",
  "fr": "ex. Licence en études islamiques",
  "de": "z. B. Abschluss in Islamwissenschaften",
  "tr": "ör. İslami İlimler lisansı"
 },
 "الرواية القرآنية المتقنة": {
  "en": "Riwaya you master",
  "fr": "Lecture maîtrisée",
  "de": "Beherrschte Lesart",
  "tr": "Hâkim olduğunuz kıraat"
 },
 "الشهادات والإجازات (أضف ما شئت)": {
  "en": "Certificates and ijazas (add as many as you like)",
  "fr": "Diplômes et ijazas (ajoutez-en autant que vous voulez)",
  "de": "Zeugnisse und Idschazas (beliebig viele hinzufügen)",
  "tr": "Belgeler ve icazetler (istediğiniz kadar ekleyin)"
 },
 "اللغات ومستواك في كل لغة (أضف ما شئت)": {
  "en": "Languages and your level in each (add as many as you like)",
  "fr": "Langues et votre niveau dans chacune (ajoutez-en autant que vous voulez)",
  "de": "Sprachen und Ihr Niveau (beliebig viele hinzufügen)",
  "tr": "Diller ve her birindeki seviyeniz (istediğiniz kadar ekleyin)"
 },
 "رفع الشواهد / السند في ملف واحد (PDF أو صورة، 5MB كحد أقصى) — تراها الإدارة فقط:": {
  "en": "Upload certificates / chain in one file (PDF or image, max 5MB) — seen by the team only:",
  "fr": "Envoyer les diplômes / la chaîne dans un seul fichier (PDF ou image, 5 Mo max.) — visible uniquement par l'équipe :",
  "de": "Zeugnisse / Überlieferungskette in einer Datei hochladen (PDF oder Bild, max. 5 MB) – nur für das Team sichtbar:",
  "tr": "Belgeleri / senedi tek dosyada yükleyin (PDF veya görsel, en fazla 5MB) — yalnızca yönetim görür:"
 },
 "الخبرات والوظائف السابقة": {
  "en": "Experience and previous positions",
  "fr": "Expérience et postes précédents",
  "de": "Erfahrung und frühere Tätigkeiten",
  "tr": "Tecrübe ve önceki görevler"
 },
 "أضف كل وظيفة أو مهمة زاولتها، مع سنة البداية وسنة النهاية (أو «حتى الآن»). اختياري.": {
  "en": "Add each position or task you have held, with start and end year (or «present»). Optional.",
  "fr": "Ajoutez chaque poste ou mission exercé, avec l'année de début et de fin (ou « aujourd'hui »). Facultatif.",
  "de": "Fügen Sie jede Tätigkeit mit Anfangs- und Endjahr (oder „heute“) hinzu. Optional.",
  "tr": "Yaptığınız her görevi başlangıç ve bitiş yılıyla (veya «halen») ekleyin. İsteğe bağlı."
 },
 "الدول والأماكن المفضلة للإمامة": {
  "en": "Preferred countries and places",
  "fr": "Pays et lieux souhaités",
  "de": "Bevorzugte Länder und Orte",
  "tr": "Tercih edilen ülke ve yerler"
 },
 "اختر دولة أو أكثر، واكتب بجانب كل دولة المدينة أو المنطقة إن أردت، أو اتركها فارغة. اختياري.": {
  "en": "Choose one or more countries, and next to each, the city or region if you like, or leave it empty. Optional.",
  "fr": "Choisissez un ou plusieurs pays et, si vous le souhaitez, la ville ou la région à côté de chacun, ou laissez vide. Facultatif.",
  "de": "Wählen Sie ein oder mehrere Länder und geben Sie bei Bedarf Stadt oder Region an, oder lassen Sie es leer. Optional.",
  "tr": "Bir veya daha fazla ülke seçin; dilerseniz yanına şehir veya bölge yazın ya da boş bırakın. İsteğe bağlı."
 },
 "06. فيديو التلاوة والسيرة الذاتية": {
  "en": "06. Recitation video and CV",
  "fr": "06. Vidéo de récitation et CV",
  "de": "06. Rezitationsvideo und Lebenslauf",
  "tr": "06. Kıraat videosu ve özgeçmiş"
 },
 "رابط فيديو تلاوتك على يوتيوب (مستحسن)": {
  "en": "Link to your recitation video on YouTube (recommended)",
  "fr": "Lien vers votre vidéo de récitation sur YouTube (conseillé)",
  "de": "Link zu Ihrem Rezitationsvideo auf YouTube (empfohlen)",
  "tr": "YouTube'daki kıraat videonuzun bağlantısı (önerilir)"
 },
 "معاينة فيديو التلاوة:": {
  "en": "Recitation video preview:",
  "fr": "Aperçu de la vidéo de récitation :",
  "de": "Vorschau des Rezitationsvideos:",
  "tr": "Kıraat videosu önizlemesi:"
 },
 "معاينة التلاوة": {
  "en": "Recitation preview",
  "fr": "Aperçu de la récitation",
  "de": "Rezitationsvorschau",
  "tr": "Kıraat önizlemesi"
 },
 "السيرة الذاتية والمسيرة العلمية": {
  "en": "CV and academic background",
  "fr": "CV et parcours",
  "de": "Lebenslauf und Werdegang",
  "tr": "Özgeçmiş ve ilmî geçmiş"
 },
 "عيّنة التلاوة تُحفظ وحدها فور الضغط على زر حفظها داخل هذا القسم، مستقلةً عن زر «حفظ الملف».": {
  "en": "The recitation sample is saved on its own as soon as you press its save button in this section, independently of «Save profile».",
  "fr": "L'extrait de récitation est enregistré séparément dès que vous appuyez sur son bouton dans cette section, indépendamment de « Enregistrer le profil ».",
  "de": "Die Rezitationsprobe wird sofort beim Tippen auf ihren Speichern-Knopf in diesem Abschnitt gespeichert, unabhängig von „Profil speichern“.",
  "tr": "Kıraat örneği, bu bölümdeki kaydet düğmesine basınca «Profili kaydet»ten bağımsız olarak hemen kaydedilir."
 },
 "جاري الحفظ…": {
  "en": "Saving…",
  "fr": "Enregistrement…",
  "de": "Wird gespeichert…",
  "tr": "Kaydediliyor…"
 },
 "حفظ الملف": {
  "en": "Save profile",
  "fr": "Enregistrer le profil",
  "de": "Profil speichern",
  "tr": "Profili kaydet"
 },
 "🕌 إلى مسجد": {
  "en": "🕌 To a mosque",
  "fr": "🕌 À une mosquée",
  "de": "🕌 An eine Moschee",
  "tr": "🕌 Bir camiye"
 },
 "🛡️ إدارة منصة أئمة": {
  "en": "🛡️ Aemmah team",
  "fr": "🛡️ Équipe Aemmah",
  "de": "🛡️ Aemmah-Team",
  "tr": "🛡️ Aemmah yönetimi"
 },
 "🎙️ إلى إمام": {
  "en": "🎙️ To an imam",
  "fr": "🎙️ À un imam",
  "de": "🎙️ An einen Imam",
  "tr": "🎙️ Bir imama"
 },
 "علبة الرسائل والمراسلات الرسمية": {
  "en": "Inbox and official correspondence",
  "fr": "Messagerie et correspondance officielle",
  "de": "Postfach und offizielle Korrespondenz",
  "tr": "Mesaj kutusu ve resmî yazışmalar"
 },
 "{n} رسائل جديدة": {
  "en": "{n} new messages",
  "fr": "{n} nouveaux messages",
  "de": "{n} neue Nachrichten",
  "tr": "{n} yeni mesaj"
 },
 "التواصل المباشر بين الأئمة وإدارات المساجد، وإشعارات التوثيق من إدارة منصة أئمة": {
  "en": "Direct contact between imams and mosque committees, and verification notices from the Aemmah team",
  "fr": "Contact direct entre imams et comités de mosquée, et notifications de vérification de l'équipe Aemmah",
  "de": "Direkter Kontakt zwischen Imamen und Moscheevorständen sowie Prüfhinweise des Aemmah-Teams",
  "tr": "İmamlar ve cami yönetimleri arasında doğrudan iletişim ve Aemmah yönetiminden doğrulama bildirimleri"
 },
 "كتابة رسالة جديدة": {
  "en": "Write a new message",
  "fr": "Écrire un nouveau message",
  "de": "Neue Nachricht schreiben",
  "tr": "Yeni mesaj yaz"
 },
 "جميع الرسائل ({n})": {
  "en": "All messages ({n})",
  "fr": "Tous les messages ({n})",
  "de": "Alle Nachrichten ({n})",
  "tr": "Tüm mesajlar ({n})"
 },
 "غير المقروءة": {
  "en": "Unread",
  "fr": "Non lus",
  "de": "Ungelesen",
  "tr": "Okunmamış"
 },
 "رسائل إدارة منصة أئمة": {
  "en": "Messages from the Aemmah team",
  "fr": "Messages de l'équipe Aemmah",
  "de": "Nachrichten vom Aemmah-Team",
  "tr": "Aemmah yönetiminden mesajlar"
 },
 "دعوات المقابلات": {
  "en": "Interview invitations",
  "fr": "Invitations à un entretien",
  "de": "Gesprächseinladungen",
  "tr": "Görüşme davetleri"
 },
 "صندوق المحادثات ({n})": {
  "en": "Conversations ({n})",
  "fr": "Conversations ({n})",
  "de": "Unterhaltungen ({n})",
  "tr": "Sohbetler ({n})"
 },
 "مرتبة حسب الأحدث": {
  "en": "Newest first",
  "fr": "Les plus récents d'abord",
  "de": "Neueste zuerst",
  "tr": "En yeniler önce"
 },
 "لا توجد رسائل في هذا التبويب.": {
  "en": "No messages in this tab.",
  "fr": "Aucun message dans cet onglet.",
  "de": "Keine Nachrichten in diesem Tab.",
  "tr": "Bu sekmede mesaj yok."
 },
 "إدارة منصة أئمة": {
  "en": "Aemmah team",
  "fr": "Équipe Aemmah",
  "de": "Aemmah-Team",
  "tr": "Aemmah yönetimi"
 },
 "صادرة منك ←": {
  "en": "Sent by you →",
  "fr": "Envoyé par vous →",
  "de": "Von Ihnen gesendet →",
  "tr": "Sizden giden →"
 },
 "من:": {
  "en": "From:",
  "fr": "De :",
  "de": "Von:",
  "tr": "Kimden:"
 },
 "مسجد": {
  "en": "Mosque",
  "fr": "Mosquée",
  "de": "Moschee",
  "tr": "Cami"
 },
 "🛡️ رسالة رسمية من إدارة منصة أئمة": {
  "en": "🛡️ Official message from the Aemmah team",
  "fr": "🛡️ Message officiel de l'équipe Aemmah",
  "de": "🛡️ Offizielle Nachricht vom Aemmah-Team",
  "tr": "🛡️ Aemmah yönetiminden resmî mesaj"
 },
 "🗓️ دعوة لمقابلة رسمية": {
  "en": "🗓️ Invitation to a formal interview",
  "fr": "🗓️ Invitation à un entretien officiel",
  "de": "🗓️ Einladung zu einem offiziellen Gespräch",
  "tr": "🗓️ Resmî görüşme daveti"
 },
 "💬 استفسار ومراسلة مباشرة": {
  "en": "💬 Enquiry and direct message",
  "fr": "💬 Question et message direct",
  "de": "💬 Anfrage und Direktnachricht",
  "tr": "💬 Soru ve doğrudan mesaj"
 },
 "حذف الرسالة": {
  "en": "Delete message",
  "fr": "Supprimer le message",
  "de": "Nachricht löschen",
  "tr": "Mesajı sil"
 },
 "المرسل:": {
  "en": "Sender:",
  "fr": "Expéditeur :",
  "de": "Absender:",
  "tr": "Gönderen:"
 },
 "الإدارة": {
  "en": "Team",
  "fr": "Équipe",
  "de": "Team",
  "tr": "Yönetim"
 },
 "إلى:": {
  "en": "To:",
  "fr": "À :",
  "de": "An:",
  "tr": "Kime:"
 },
 "التاريخ:": {
  "en": "Date:",
  "fr": "Date :",
  "de": "Datum:",
  "tr": "Tarih:"
 },
 "الرد السريع على هذه المراسلة:": {
  "en": "Quick reply to this message:",
  "fr": "Réponse rapide à ce message :",
  "de": "Schnelle Antwort auf diese Nachricht:",
  "tr": "Bu mesaja hızlı yanıt:"
 },
 "اكتب ردك هنا...": {
  "en": "Write your reply here...",
  "fr": "Écrivez votre réponse ici...",
  "de": "Antwort hier schreiben...",
  "tr": "Yanıtınızı buraya yazın..."
 },
 "إرسال الرد": {
  "en": "Send reply",
  "fr": "Envoyer la réponse",
  "de": "Antwort senden",
  "tr": "Yanıtı gönder"
 },
 "حدد رسالة من القائمة لعرض تفاصيلها.": {
  "en": "Select a message from the list to see its details.",
  "fr": "Sélectionnez un message dans la liste pour l'afficher.",
  "de": "Wählen Sie eine Nachricht aus der Liste, um sie anzuzeigen.",
  "tr": "Ayrıntılarını görmek için listeden bir mesaj seçin."
 },
 "إلى من تريد إرسال الرسالة؟ *": {
  "en": "Who do you want to send the message to? *",
  "fr": "À qui voulez-vous envoyer le message ? *",
  "de": "An wen möchten Sie die Nachricht senden? *",
  "tr": "Mesajı kime göndermek istiyorsunuz? *"
 },
 "اختر المسجد المستقبل *": {
  "en": "Choose the receiving mosque *",
  "fr": "Choisissez la mosquée destinataire *",
  "de": "Empfangende Moschee wählen *",
  "tr": "Alıcı camiyi seçin *"
 },
 "لا توجد مساجد متاحة": {
  "en": "No mosques available",
  "fr": "Aucune mosquée disponible",
  "de": "Keine Moscheen verfügbar",
  "tr": "Uygun cami yok"
 },
 "📢 جميع المساجد ({n})": {
  "en": "📢 All mosques ({n})",
  "fr": "📢 Toutes les mosquées ({n})",
  "de": "📢 Alle Moscheen ({n})",
  "tr": "📢 Tüm camiler ({n})"
 },
 "اختر الإمام المستقبل *": {
  "en": "Choose the receiving imam *",
  "fr": "Choisissez l'imam destinataire *",
  "de": "Empfangenden Imam wählen *",
  "tr": "Alıcı imamı seçin *"
 },
 "لا يوجد أئمة متاحون": {
  "en": "No imams available",
  "fr": "Aucun imam disponible",
  "de": "Keine Imame verfügbar",
  "tr": "Uygun imam yok"
 },
 "📢 جميع الأئمة ({n})": {
  "en": "📢 All imams ({n})",
  "fr": "📢 Tous les imams ({n})",
  "de": "📢 Alle Imame ({n})",
  "tr": "📢 Tüm imamlar ({n})"
 },
 "موضوع الرسالة *": {
  "en": "Subject *",
  "fr": "Objet *",
  "de": "Betreff *",
  "tr": "Konu *"
 },
 "مثال: استفسار عن موعد المقابلة / طلب أوراق إضافية...": {
  "en": "e.g. Question about the interview date / request for additional documents...",
  "fr": "ex. Question sur la date de l'entretien / demande de documents supplémentaires...",
  "de": "z. B. Frage zum Gesprächstermin / Bitte um weitere Unterlagen...",
  "tr": "ör. Görüşme tarihi hakkında soru / ek belge talebi..."
 },
 "نص الرسالة بالتفصيل *": {
  "en": "Message in detail *",
  "fr": "Message détaillé *",
  "de": "Nachricht im Detail *",
  "tr": "Mesajın ayrıntılı metni *"
 },
 "اكتب رسالتك واستفسارك هنا...": {
  "en": "Write your message and question here...",
  "fr": "Écrivez votre message et votre question ici...",
  "de": "Nachricht und Frage hier schreiben...",
  "tr": "Mesajınızı ve sorunuzu buraya yazın..."
 },
 "إرسال الرسالة الآن": {
  "en": "Send message now",
  "fr": "Envoyer le message",
  "de": "Nachricht jetzt senden",
  "tr": "Mesajı şimdi gönder"
 },
 "تخطّي": {
  "en": "Skip",
  "fr": "Passer",
  "de": "Überspringen",
  "tr": "Geç"
 },
 "﴿ وَجَعَلْنَاهُمْ أَئِمَّةً يَهْدُونَ بِأَمْرِنَا ﴾": {
  "en": "﴿ وَجَعَلْنَاهُمْ أَئِمَّةً يَهْدُونَ بِأَمْرِنَا ﴾ — “And We made them leaders guiding by Our command”",
  "fr": "﴿ وَجَعَلْنَاهُمْ أَئِمَّةً يَهْدُونَ بِأَمْرِنَا ﴾ — « Et Nous les fîmes des guides qui dirigeaient par Notre ordre »",
  "de": "﴿ وَجَعَلْنَاهُمْ أَئِمَّةً يَهْدُونَ بِأَمْرِنَا ﴾ — „Und Wir machten sie zu Vorbildern, die nach Unserem Befehl leiteten“",
  "tr": "﴿ وَجَعَلْنَاهُمْ أَئِمَّةً يَهْدُونَ بِأَمْرِنَا ﴾ — “Onları emrimizle doğru yolu gösteren önderler yaptık”"
 },
 "[الأنبياء: ٧٣]": {
  "en": "[Al-Anbiya: 73]",
  "fr": "[Al-Anbiya : 73]",
  "de": "[Al-Anbiya: 73]",
  "tr": "[Enbiyâ: 73]"
 },
 "الدخول إلى المنصة": {
  "en": "Enter the platform",
  "fr": "Entrer sur la plateforme",
  "de": "Zur Plattform",
  "tr": "Platforma gir"
 },
 "اسم المسجد والدولة والمدينة حقول مطلوبة.": {
  "en": "Mosque name, country and city are required.",
  "fr": "Le nom de la mosquée, le pays et la ville sont obligatoires.",
  "de": "Moscheename, Land und Stadt sind Pflichtfelder.",
  "tr": "Cami adı, ülke ve şehir zorunludur."
 },
 "رقم الهاتف غير صحيح. اكتبه بالصيغة الدولية مثل +49 176 1234567": {
  "en": "Invalid phone number. Use the international format, e.g. +49 176 1234567",
  "fr": "Numéro invalide. Utilisez le format international, ex. +49 176 1234567",
  "de": "Ungültige Telefonnummer. Internationales Format verwenden, z. B. +49 176 1234567",
  "tr": "Telefon numarası geçersiz. Uluslararası formatta yazın, ör. +49 176 1234567"
 },
 "خاص بإدارات الجمعيات والمساجد": {
  "en": "For association and mosque committees",
  "fr": "Réservé aux comités d'associations et de mosquées",
  "de": "Für Vereins- und Moscheevorstände",
  "tr": "Dernek ve cami yönetimlerine özel"
 },
 "✏️ تحرير بيانات: {name}": {
  "en": "✏️ Edit details: {name}",
  "fr": "✏️ Modifier : {name}",
  "de": "✏️ Daten bearbeiten: {name}",
  "tr": "✏️ Bilgileri düzenle: {name}"
 },
 "➕ إضافة مسجد جديد ونشر شروط طلب إمام": {
  "en": "➕ Add a new mosque and publish the imam requirements",
  "fr": "➕ Ajouter une mosquée et publier les conditions pour l'imam",
  "de": "➕ Neue Moschee hinzufügen und Anforderungen an den Imam veröffentlichen",
  "tr": "➕ Yeni cami ekle ve imam şartlarını yayınla"
 },
 "معلومات المسجد والعنوان القانوني:": {
  "en": "Mosque details and legal address:",
  "fr": "Informations sur la mosquée et adresse légale :",
  "de": "Angaben zur Moschee und Anschrift:",
  "tr": "Cami bilgileri ve resmî adres:"
 },
 "صورة المسجد (اختيارية): واجهة المسجد أو المحراب أو شعار الجمعية.": {
  "en": "Mosque picture (optional): the facade, the mihrab or the association's logo.",
  "fr": "Photo de la mosquée (facultative) : façade, mihrab ou logo de l'association.",
  "de": "Moscheebild (optional): Fassade, Mihrab oder Vereinslogo.",
  "tr": "Cami görseli (isteğe bağlı): cephe, mihrap veya dernek logosu."
 },
 "حذف الصورة": {
  "en": "Remove picture",
  "fr": "Supprimer la photo",
  "de": "Bild entfernen",
  "tr": "Görseli kaldır"
 },
 "اسم المسجد / المركز الإسلامي *": {
  "en": "Mosque / Islamic centre name *",
  "fr": "Nom de la mosquée / du centre islamique *",
  "de": "Name der Moschee / des islamischen Zentrums *",
  "tr": "Cami / İslam merkezi adı *"
 },
 "مثال: مسجد النور والمركز الثقافي": {
  "en": "e.g. An-Nur Mosque and Cultural Centre",
  "fr": "ex. Mosquée An-Nour et centre culturel",
  "de": "z. B. An-Nur-Moschee und Kulturzentrum",
  "tr": "ör. Nur Camii ve Kültür Merkezi"
 },
 "الاسم القانوني للجمعية ورقم التسجيل": {
  "en": "Legal name of the association and registration number",
  "fr": "Nom légal de l'association et numéro d'enregistrement",
  "de": "Offizieller Vereinsname und Registernummer",
  "tr": "Derneğin resmî adı ve sicil numarası"
 },
 "مثال: Islamisches Kulturzentrum e.V.": {
  "en": "e.g. Islamisches Kulturzentrum e.V.",
  "fr": "ex. Islamisches Kulturzentrum e.V.",
  "de": "z. B. Islamisches Kulturzentrum e.V.",
  "tr": "ör. Islamisches Kulturzentrum e.V."
 },
 "الدولة *": {
  "en": "Country *",
  "fr": "Pays *",
  "de": "Land *",
  "tr": "Ülke *"
 },
 "ألمانيا / فرنسا / بلجيكا...": {
  "en": "Germany / France / Belgium...",
  "fr": "Allemagne / France / Belgique...",
  "de": "Deutschland / Frankreich / Belgien...",
  "tr": "Almanya / Fransa / Belçika..."
 },
 "المدينة *": {
  "en": "City *",
  "fr": "Ville *",
  "de": "Stadt *",
  "tr": "Şehir *"
 },
 "دوسلدورف / ستراسبورغ...": {
  "en": "Düsseldorf / Strasbourg...",
  "fr": "Düsseldorf / Strasbourg...",
  "de": "Düsseldorf / Straßburg...",
  "tr": "Düsseldorf / Strazburg..."
 },
 "العنوان التفصيلي والرمز البريدي": {
  "en": "Full address and postcode",
  "fr": "Adresse complète et code postal",
  "de": "Vollständige Anschrift und Postleitzahl",
  "tr": "Açık adres ve posta kodu"
 },
 "اسم الشخص المسؤول *": {
  "en": "Contact person *",
  "fr": "Nom du responsable *",
  "de": "Ansprechpartner *",
  "tr": "Sorumlu kişi *"
 },
 "مثال: الحاج أحمد (رئيس الجمعية)": {
  "en": "e.g. Hajj Ahmed (association chair)",
  "fr": "ex. Hajj Ahmed (président de l'association)",
  "de": "z. B. Hadsch Ahmed (Vereinsvorsitzender)",
  "tr": "ör. Hacı Ahmet (dernek başkanı)"
 },
 "رقم الهاتف / واتساب *": {
  "en": "Phone / WhatsApp number *",
  "fr": "Téléphone / WhatsApp *",
  "de": "Telefon / WhatsApp *",
  "tr": "Telefon / WhatsApp *"
 },
 "البريد الإلكتروني للتواصل *": {
  "en": "Contact e-mail *",
  "fr": "E-mail de contact *",
  "de": "Kontakt-E-Mail *",
  "tr": "İletişim e-postası *"
 },
 "نوع الاحتياج، الرواية القرآنية، وحالة الإعلان:": {
  "en": "Type of need, Quranic riwaya and ad status:",
  "fr": "Type de besoin, lecture coranique et statut de l'annonce :",
  "de": "Art des Bedarfs, Koran-Lesart und Anzeigenstatus:",
  "tr": "İhtiyaç türü, kıraat ve ilan durumu:"
 },
 "نوع الاحتياج الحالي *": {
  "en": "Current need *",
  "fr": "Besoin actuel *",
  "de": "Aktueller Bedarf *",
  "tr": "Mevcut ihtiyaç *"
 },
 "الرواية القرآنية المطلوبة *": {
  "en": "Required Quranic riwaya *",
  "fr": "Lecture coranique requise *",
  "de": "Gewünschte Koran-Lesart *",
  "tr": "İstenen kıraat *"
 },
 "لا يشترط (ورش أو حفص)": {
  "en": "No requirement (Warsh or Hafs)",
  "fr": "Indifférent (Warsh ou Hafs)",
  "de": "Keine Vorgabe (Warsch oder Hafs)",
  "tr": "Fark etmez (Verş veya Hafs)"
 },
 "حالة إعلان المسجد *": {
  "en": "Mosque ad status *",
  "fr": "Statut de l'annonce *",
  "de": "Status der Anzeige *",
  "tr": "İlan durumu *"
 },
 "🟢 الإعلان نشط (نستقبل طلبات الترشح)": {
  "en": "🟢 Ad active (accepting applications)",
  "fr": "🟢 Annonce active (candidatures ouvertes)",
  "de": "🟢 Anzeige aktiv (Bewerbungen möglich)",
  "tr": "🟢 İlan aktif (başvuru kabul ediliyor)"
 },
 "⏸️ الإعلان متوقف (تم التعاقد مع إمام)": {
  "en": "⏸️ Ad paused (imam hired)",
  "fr": "⏸️ Annonce suspendue (imam recruté)",
  "de": "⏸️ Anzeige pausiert (Imam gefunden)",
  "tr": "⏸️ İlan durduruldu (imamla anlaşıldı)"
 },
 "الشروط الواجب توفرها في الإمام:": {
  "en": "Requirements the imam must meet:",
  "fr": "Conditions que l'imam doit remplir :",
  "de": "Anforderungen an den Imam:",
  "tr": "İmamda aranan şartlar:"
 },
 "الراتب والمميزات (اختياري)": {
  "en": "Salary and benefits (optional)",
  "fr": "Salaire et avantages (facultatif)",
  "de": "Gehalt und Leistungen (optional)",
  "tr": "Maaş ve imkânlar (isteğe bağlı)"
 },
 "مثال: راتب مجزٍ + سكن وظيفي مستقل ومؤثث بجوار المسجد + تأمين صحي": {
  "en": "e.g. Good salary + separate furnished housing next to the mosque + health insurance",
  "fr": "ex. Bon salaire + logement de fonction meublé près de la mosquée + assurance santé",
  "de": "z. B. Gutes Gehalt + eigene möblierte Dienstwohnung neben der Moschee + Krankenversicherung",
  "tr": "ör. İyi maaş + caminin yanında eşyalı lojman + sağlık sigortası"
 },
 "هل يتوفر سكن للإمام؟": {
  "en": "Is housing provided for the imam?",
  "fr": "Un logement est-il fourni à l'imam ?",
  "de": "Wird dem Imam eine Unterkunft gestellt?",
  "tr": "İmama konut sağlanıyor mu?"
 },
 "لا يتوفر سكن / بدل سكن": {
  "en": "No housing / housing allowance",
  "fr": "Pas de logement / indemnité de logement",
  "de": "Keine Unterkunft / Wohngeld",
  "tr": "Konut yok / konut yardımı"
 },
 "نعم — يتوفر سكن للإمام": {
  "en": "Yes — housing is provided for the imam",
  "fr": "Oui — un logement est fourni à l'imam",
  "de": "Ja – Unterkunft für den Imam vorhanden",
  "tr": "Evet — imama konut sağlanıyor"
 },
 "تفاصيل إضافية عن المسجد والمهام المطلوبة من الإمام *": {
  "en": "More about the mosque and the imam's duties *",
  "fr": "Précisions sur la mosquée et les missions de l'imam *",
  "de": "Weitere Angaben zur Moschee und den Aufgaben des Imams *",
  "tr": "Cami ve imamın görevleri hakkında ayrıntılar *"
 },
 "صف المركز والأنشطة والمهام (الصلوات الخمس، خطبة الجمعة، دروس الناشئة، الفتوى والإرشاد الأسري)...": {
  "en": "Describe the centre, activities and duties (five daily prayers, Friday sermon, youth classes, fatwa and family counselling)...",
  "fr": "Décrivez le centre, les activités et les missions (cinq prières, sermon du vendredi, cours pour les jeunes, fatwa et conseil familial)...",
  "de": "Beschreiben Sie Zentrum, Aktivitäten und Aufgaben (fünf Gebete, Freitagspredigt, Jugendunterricht, Fatwa und Familienberatung)...",
  "tr": "Merkezi, faaliyetleri ve görevleri anlatın (beş vakit namaz, Cuma hutbesi, gençlere dersler, fetva ve aile rehberliği)..."
 },
 "💾 حفظ التعديلات": {
  "en": "💾 Save changes",
  "fr": "💾 Enregistrer les modifications",
  "de": "💾 Änderungen speichern",
  "tr": "💾 Değişiklikleri kaydet"
 },
 "💾 إرسال الإعلان للمراجعة": {
  "en": "💾 Submit the ad for review",
  "fr": "💾 Envoyer l'annonce pour vérification",
  "de": "💾 Anzeige zur Prüfung senden",
  "tr": "💾 İlanı incelemeye gönder"
 },
 "نوع الملف غير مدعوم. المسموح: PDF أو JPG أو PNG أو WEBP.": {
  "en": "Unsupported file type. Allowed: PDF, JPG, PNG or WEBP.",
  "fr": "Type de fichier non pris en charge. Autorisés : PDF, JPG, PNG ou WEBP.",
  "de": "Dateityp nicht unterstützt. Erlaubt: PDF, JPG, PNG oder WEBP.",
  "tr": "Desteklenmeyen dosya türü. İzin verilenler: PDF, JPG, PNG veya WEBP."
 },
 "حجم ملف PDF أكبر من 2 ميغابايت. اضغطه أو صوّر الوثيقة بدلاً منه.": {
  "en": "The PDF is larger than 2 MB. Compress it or take a photo of the document instead.",
  "fr": "Le PDF dépasse 2 Mo. Compressez-le ou photographiez plutôt le document.",
  "de": "Die PDF ist größer als 2 MB. Komprimieren Sie sie oder fotografieren Sie das Dokument.",
  "tr": "PDF 2 MB'tan büyük. Sıkıştırın veya belgenin fotoğrafını çekin."
 },
 "حجم الصورة أكبر من 15 ميغابايت.": {
  "en": "The image is larger than 15 MB.",
  "fr": "L'image dépasse 15 Mo.",
  "de": "Das Bild ist größer als 15 MB.",
  "tr": "Görsel 15 MB'tan büyük."
 },
 "ليست لديك صلاحية لتنفيذ هذا الإجراء.": {
  "en": "You don't have permission to do this.",
  "fr": "Vous n'avez pas l'autorisation d'effectuer cette action.",
  "de": "Sie haben keine Berechtigung für diese Aktion.",
  "tr": "Bu işlem için yetkiniz yok."
 },
 "تعذر الاتصال بالخادم. تحقق من اتصالك بالإنترنت.": {
  "en": "Could not reach the server. Check your internet connection.",
  "fr": "Impossible de joindre le serveur. Vérifiez votre connexion Internet.",
  "de": "Server nicht erreichbar. Prüfen Sie Ihre Internetverbindung.",
  "tr": "Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edin."
 },
 "لأسباب أمنية، يرجى تسجيل الخروج ثم الدخول مجدداً وإعادة المحاولة.": {
  "en": "For security reasons, please sign out, sign in again and retry.",
  "fr": "Pour des raisons de sécurité, déconnectez-vous puis reconnectez-vous et réessayez.",
  "de": "Aus Sicherheitsgründen bitte abmelden, erneut anmelden und es noch einmal versuchen.",
  "tr": "Güvenlik nedeniyle lütfen çıkış yapıp tekrar giriş yapın ve yeniden deneyin."
 },
 "تم إغلاق نافذة تسجيل الدخول قبل الإكمال.": {
  "en": "The sign-in window was closed before finishing.",
  "fr": "La fenêtre de connexion a été fermée avant la fin.",
  "de": "Das Anmeldefenster wurde vor dem Abschluss geschlossen.",
  "tr": "Giriş penceresi tamamlanmadan kapatıldı."
 },
 "المتصفح منع نافذة تسجيل الدخول. اسمح بالنوافذ المنبثقة لهذا الموقع.": {
  "en": "The browser blocked the sign-in window. Allow pop-ups for this site.",
  "fr": "Le navigateur a bloqué la fenêtre de connexion. Autorisez les fenêtres pop-up pour ce site.",
  "de": "Der Browser hat das Anmeldefenster blockiert. Erlauben Sie Pop-ups für diese Website.",
  "tr": "Tarayıcı giriş penceresini engelledi. Bu site için açılır pencerelere izin verin."
 },
 "هذا البريد مسجل مسبقاً بطريقة دخول أخرى. جرّب الدخول بجوجل.": {
  "en": "This e-mail is already registered with another sign-in method. Try signing in with Google.",
  "fr": "Cet e-mail est déjà enregistré avec une autre méthode de connexion. Essayez avec Google.",
  "de": "Diese E-Mail ist bereits mit einer anderen Anmeldemethode registriert. Versuchen Sie es mit Google.",
  "tr": "Bu e-posta başka bir giriş yöntemiyle kayıtlı. Google ile giriş yapmayı deneyin."
 },
 "الدخول بجوجل غير متاح على هذا العنوان بعد. استعمل «الدخول أو إنشاء حساب بالبريد الإلكتروني» في الأسفل.": {
  "en": "Google sign-in isn't available on this address yet. Use «Sign in or create an account with e-mail» below.",
  "fr": "La connexion Google n'est pas encore disponible sur cette adresse. Utilisez « Se connecter ou créer un compte par e-mail » ci-dessous.",
  "de": "Die Google-Anmeldung ist unter dieser Adresse noch nicht verfügbar. Nutzen Sie unten „Weiter mit E-Mail“.",
  "tr": "Google ile giriş bu adreste henüz kullanılamıyor. Aşağıdaki «E-posta ile giriş yap veya hesap oluştur»u kullanın."
 },
 "طريقة تسجيل الدخول هذه غير مفعلة في إعدادات Firebase.": {
  "en": "This sign-in method is not enabled in the Firebase settings.",
  "fr": "Cette méthode de connexion n'est pas activée dans les paramètres Firebase.",
  "de": "Diese Anmeldemethode ist in den Firebase-Einstellungen nicht aktiviert.",
  "tr": "Bu giriş yöntemi Firebase ayarlarında etkin değil."
 },
 "تعذر رفع الملف. تحقق من حجمه ونوعه ثم أعد المحاولة.": {
  "en": "Could not upload the file. Check its size and type, then try again.",
  "fr": "Impossible d'envoyer le fichier. Vérifiez sa taille et son type, puis réessayez.",
  "de": "Datei konnte nicht hochgeladen werden. Größe und Typ prüfen und erneut versuchen.",
  "tr": "Dosya yüklenemedi. Boyutunu ve türünü kontrol edip tekrar deneyin."
 },
 "البريد الإلكتروني أو كلمة المرور غير صحيحة.": {
  "en": "Incorrect e-mail or password.",
  "fr": "E-mail ou mot de passe incorrect.",
  "de": "E-Mail oder Passwort ist falsch.",
  "tr": "E-posta veya şifre hatalı."
 },
 "هذا البريد مسجّل مسبقاً. سجّل الدخول، أو استعمل «نسيت كلمة المرور».": {
  "en": "This e-mail is already registered. Sign in, or use «Forgot your password?».",
  "fr": "Cet e-mail est déjà enregistré. Connectez-vous ou utilisez « Mot de passe oublié ? ».",
  "de": "Diese E-Mail ist bereits registriert. Melden Sie sich an oder nutzen Sie „Passwort vergessen?“.",
  "tr": "Bu e-posta zaten kayıtlı. Giriş yapın veya «Şifrenizi mi unuttunuz?»u kullanın."
 },
 "كلمة المرور ضعيفة. استعمل 8 أحرف على الأقل.": {
  "en": "Weak password. Use at least 8 characters.",
  "fr": "Mot de passe trop faible. Utilisez au moins 8 caractères.",
  "de": "Passwort zu schwach. Mindestens 8 Zeichen verwenden.",
  "tr": "Şifre zayıf. En az 8 karakter kullanın."
 },
 "رقم الهاتف غير صحيح. اكتبه بالصيغة الدولية، مثل ‎+49 151 2345678": {
  "en": "Invalid phone number. Use the international format, e.g. +49 151 2345678",
  "fr": "Numéro invalide. Utilisez le format international, ex. +49 151 2345678",
  "de": "Ungültige Telefonnummer. Internationales Format verwenden, z. B. +49 151 2345678",
  "tr": "Telefon numarası geçersiz. Uluslararası formatta yazın, ör. +49 151 2345678"
 },
 "رمز التحقق غير صحيح.": {
  "en": "Incorrect verification code.",
  "fr": "Code de vérification incorrect.",
  "de": "Falscher Bestätigungscode.",
  "tr": "Doğrulama kodu hatalı."
 },
 "انتهت صلاحية الرمز. اطلب رمزاً جديداً.": {
  "en": "The code has expired. Request a new one.",
  "fr": "Le code a expiré. Demandez-en un nouveau.",
  "de": "Der Code ist abgelaufen. Fordern Sie einen neuen an.",
  "tr": "Kodun süresi doldu. Yeni kod isteyin."
 },
 "محاولات كثيرة. انتظر قليلاً ثم حاول مجدداً.": {
  "en": "Too many attempts. Wait a moment and try again.",
  "fr": "Trop de tentatives. Patientez un peu puis réessayez.",
  "de": "Zu viele Versuche. Bitte kurz warten und erneut versuchen.",
  "tr": "Çok fazla deneme. Biraz bekleyip tekrar deneyin."
 },
 "الدخول بالهاتف غير متاح حالياً (يتطلب تفعيل الرسائل في Firebase).": {
  "en": "Phone sign-in is not available at the moment (SMS must be enabled in Firebase).",
  "fr": "La connexion par téléphone n'est pas disponible pour le moment (SMS à activer dans Firebase).",
  "de": "Anmeldung per Telefon ist derzeit nicht verfügbar (SMS muss in Firebase aktiviert sein).",
  "tr": "Telefonla giriş şu an kullanılamıyor (Firebase'de SMS'in etkinleştirilmesi gerekir)."
 },
 "حدث خطأ غير متوقع. حاول مرة أخرى.": {
  "en": "An unexpected error occurred. Please try again.",
  "fr": "Une erreur inattendue s'est produite. Réessayez.",
  "de": "Ein unerwarteter Fehler ist aufgetreten. Bitte erneut versuchen.",
  "tr": "Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin."
 },
 "مقيم حالياً في أوروبا ولديه أوراق إقامة": {
  "en": "Currently lives in Europe with residence papers",
  "fr": "Réside actuellement en Europe avec un titre de séjour",
  "de": "Wohnt derzeit mit Aufenthaltstitel in Europa",
  "tr": "Şu an oturum belgesiyle Avrupa'da yaşıyor"
 },
 "لديه تأشيرة شنغن جاهزة لصلاة التراويح": {
  "en": "Has a Schengen visa ready for Tarawih",
  "fr": "A un visa Schengen prêt pour le Tarawih",
  "de": "Hat ein Schengen-Visum für Tarawih",
  "tr": "Teravih için hazır Schengen vizesi var"
 },
 "حاصل على شهادة اللغة الألمانية A2 أو أعلى": {
  "en": "Holds a German certificate A2 or higher",
  "fr": "Titulaire d'un certificat d'allemand A2 ou plus",
  "de": "Deutsch-Zertifikat A2 oder höher",
  "tr": "A2 veya üzeri Almanca belgesi var"
 },
 "يتحدث اللغة الفرنسية أو الإنجليزية للتواصل مع الشباب": {
  "en": "Speaks French or English to communicate with young people",
  "fr": "Parle français ou anglais pour communiquer avec les jeunes",
  "de": "Spricht Französisch oder Englisch für die Arbeit mit Jugendlichen",
  "tr": "Gençlerle iletişim için Fransızca veya İngilizce konuşuyor"
 },
 "حاصل على شهادة جامعية شرعية وإجازة بالسند": {
  "en": "Holds a university degree in Islamic studies and an ijaza with chain",
  "fr": "Titulaire d'un diplôme universitaire en sciences islamiques et d'une ijaza avec chaîne",
  "de": "Universitätsabschluss in Islamwissenschaften und Idschaza mit Überlieferungskette",
  "tr": "İlahiyat diploması ve senedli icazeti var"
 },
 "المسجد يتكفل بإجراءات الاستقدام وتأشيرة العمل": {
  "en": "The mosque handles the relocation process and work visa",
  "fr": "La mosquée prend en charge les démarches de venue et le visa de travail",
  "de": "Die Moschee übernimmt das Einreiseverfahren und das Arbeitsvisum",
  "tr": "Cami, getirme işlemlerini ve çalışma vizesini üstlenir"
 },
 "خبرة في إدارة الحلقات القرآنية للأطفال والناشئة": {
  "en": "Experience running Quran circles for children and teenagers",
  "fr": "Expérience dans l'animation de cercles coraniques pour enfants et adolescents",
  "de": "Erfahrung mit Koran-Kreisen für Kinder und Jugendliche",
  "tr": "Çocuk ve gençler için Kur'an halkaları yürütme tecrübesi"
 },
 "إتقان العمل المكتبي وتنظيم الفعاليات الاجتماعية": {
  "en": "Good at office work and organising community events",
  "fr": "Maîtrise du travail administratif et de l'organisation d'événements",
  "de": "Erfahren in Büroarbeit und der Organisation von Gemeindeveranstaltungen",
  "tr": "Büro işleri ve sosyal etkinlik düzenlemede yetkin"
 },
 "إحصائيات المنصة | منصة أئمة": {
  "en": "Platform statistics | Aemmah",
  "fr": "Statistiques | Aemmah",
  "de": "Statistik | Aemmah",
  "tr": "İstatistikler | Aemmah"
 },
 "إعلانات المساجد | منصة أئمة": {
  "en": "Mosque ads | Aemmah",
  "fr": "Annonces des mosquées | Aemmah",
  "de": "Moschee-Anzeigen | Aemmah",
  "tr": "Cami ilanları | Aemmah"
 },
 "الأئمة المتاحون | منصة أئمة": {
  "en": "Available imams | Aemmah",
  "fr": "Imams disponibles | Aemmah",
  "de": "Verfügbare Imame | Aemmah",
  "tr": "Müsait imamlar | Aemmah"
 },
 "لوحة الإدارة | منصة أئمة": {
  "en": "Admin panel | Aemmah",
  "fr": "Administration | Aemmah",
  "de": "Verwaltung | Aemmah",
  "tr": "Yönetim paneli | Aemmah"
 },
 "سياسة الخصوصية | منصة أئمة": {
  "en": "Privacy policy | Aemmah",
  "fr": "Politique de confidentialité | Aemmah",
  "de": "Datenschutzerklärung | Aemmah",
  "tr": "Gizlilik politikası | Aemmah"
 },
 "شروط الاستخدام | منصة أئمة": {
  "en": "Terms of use | Aemmah",
  "fr": "Conditions d'utilisation | Aemmah",
  "de": "Nutzungsbedingungen | Aemmah",
  "tr": "Kullanım koşulları | Aemmah"
 },
 "راسل الإدارة | منصة أئمة": {
  "en": "Contact the team | Aemmah",
  "fr": "Contacter l'équipe | Aemmah",
  "de": "Team kontaktieren | Aemmah",
  "tr": "Yönetime yazın | Aemmah"
 },
 "ادعم المنصة | منصة أئمة": {
  "en": "Support the platform | Aemmah",
  "fr": "Soutenir la plateforme | Aemmah",
  "de": "Plattform unterstützen | Aemmah",
  "tr": "Platformu destekleyin | Aemmah"
 },
 "ملتقى الأئمة | منصة أئمة": {
  "en": "Imams' Forum | Aemmah",
  "fr": "Forum des imams | Aemmah",
  "de": "Imam-Forum | Aemmah",
  "tr": "İmamlar Forumu | Aemmah"
 },
 "مساحة تواصل مهنية وعلمية خاصة بالأئمة المسجلين في منصة أئمة: خطب ودروس، ومقالات، ونقاشات، وتجارب دعوية.": {
  "en": "A professional and scholarly space for imams registered on Aemmah: sermons and lessons, articles, discussions and da'wah experiences.",
  "fr": "Un espace professionnel et scientifique réservé aux imams inscrits sur Aemmah : sermons et cours, articles, discussions et expériences de da'wa.",
  "de": "Ein fachlicher und wissenschaftlicher Raum für auf Aemmah registrierte Imame: Predigten und Unterricht, Artikel, Diskussionen und Da'wa-Erfahrungen.",
  "tr": "Aemmah'ya kayıtlı imamlara özel mesleki ve ilmî alan: hutbe ve dersler, makaleler, tartışmalar ve tebliğ tecrübeleri."
 },
 "تسجيل الدخول كإمام": {
  "en": "Sign in as an imam",
  "fr": "Se connecter en tant qu'imam",
  "de": "Als Imam anmelden",
  "tr": "İmam olarak giriş yap"
 },
 "الملتقى متاح لحسابات الأئمة فقط.": {
  "en": "The forum is for imam accounts only.",
  "fr": "Le forum est réservé aux comptes d'imams.",
  "de": "Das Forum ist nur für Imam-Konten.",
  "tr": "Forum yalnızca imam hesaplarına açıktır."
 },
 "حذف هذا المنشور نهائياً؟": {
  "en": "Delete this post permanently?",
  "fr": "Supprimer définitivement cette publication ?",
  "de": "Diesen Beitrag endgültig löschen?",
  "tr": "Bu gönderi kalıcı olarak silinsin mi?"
 },
 "أُلغي التثبيت.": {
  "en": "Unpinned.",
  "fr": "Publication désépinglée.",
  "de": "Nicht mehr angeheftet.",
  "tr": "Sabitleme kaldırıldı."
 },
 "تم تثبيت المنشور.": {
  "en": "Post pinned.",
  "fr": "Publication épinglée.",
  "de": "Beitrag angeheftet.",
  "tr": "Gönderi sabitlendi."
 },
 "سبب الإبلاغ عن التعليق:": {
  "en": "Reason for reporting the comment:",
  "fr": "Motif du signalement du commentaire :",
  "de": "Grund für die Meldung des Kommentars:",
  "tr": "Yorumu bildirme sebebi:"
 },
 "سبب الإبلاغ عن المنشور:": {
  "en": "Reason for reporting the post:",
  "fr": "Motif du signalement de la publication :",
  "de": "Grund für die Meldung des Beitrags:",
  "tr": "Gönderiyi bildirme sebebi:"
 },
 "الحائط": {
  "en": "Wall",
  "fr": "Mur",
  "de": "Pinnwand",
  "tr": "Duvar"
 },
 "أحدث الخطب والمقالات والنقاشات": {
  "en": "Latest sermons, articles and discussions",
  "fr": "Derniers sermons, articles et discussions",
  "de": "Neueste Predigten, Artikel und Diskussionen",
  "tr": "En yeni hutbeler, makaleler ve tartışmalar"
 },
 "محفوظاتي": {
  "en": "Saved",
  "fr": "Enregistrés",
  "de": "Gespeichert",
  "tr": "Kaydedilenler"
 },
 "ما حفظته للرجوع إليه": {
  "en": "What you saved to come back to",
  "fr": "Ce que vous avez gardé pour plus tard",
  "de": "Was Sie für später gespeichert haben",
  "tr": "Sonra dönmek için kaydettikleriniz"
 },
 "مسوداتي": {
  "en": "My drafts",
  "fr": "Mes brouillons",
  "de": "Meine Entwürfe",
  "tr": "Taslaklarım"
 },
 "منشورات لم تُنشر بعد": {
  "en": "Posts not published yet",
  "fr": "Publications pas encore publiées",
  "de": "Noch nicht veröffentlichte Beiträge",
  "tr": "Henüz yayınlanmamış gönderiler"
 },
 "الإشراف": {
  "en": "Moderation",
  "fr": "Modération",
  "de": "Moderation",
  "tr": "Moderasyon"
 },
 "إعدادات الملتقى والنماذج": {
  "en": "Forum settings and templates",
  "fr": "Paramètres du forum et modèles",
  "de": "Forum-Einstellungen und Vorlagen",
  "tr": "Forum ayarları ve şablonlar"
 },
 "مساحة تواصل مهنية وعلمية خاصة بالأئمة المسجلين": {
  "en": "A professional and scholarly space for registered imams",
  "fr": "Un espace professionnel et scientifique pour les imams inscrits",
  "de": "Ein fachlicher und wissenschaftlicher Raum für registrierte Imame",
  "tr": "Kayıtlı imamlar için mesleki ve ilmî alan"
 },
 "منشور جديد": {
  "en": "New post",
  "fr": "Nouvelle publication",
  "de": "Neuer Beitrag",
  "tr": "Yeni gönderi"
 },
 "الإشعارات": {
  "en": "Notifications",
  "fr": "Notifications",
  "de": "Benachrichtigungen",
  "tr": "Bildirimler"
 },
 " ({n} جديد)": {
  "en": " ({n} new)",
  "fr": " ({n} nouvelles)",
  "de": " ({n} neu)",
  "tr": " ({n} yeni)"
 },
 "مسح الكل": {
  "en": "Clear all",
  "fr": "Tout effacer",
  "de": "Alle löschen",
  "tr": "Tümünü temizle"
 },
 "لا توجد إشعارات بعد.": {
  "en": "No notifications yet.",
  "fr": "Aucune notification pour l'instant.",
  "de": "Noch keine Benachrichtigungen.",
  "tr": "Henüz bildirim yok."
 },
 "أقسام الملتقى": {
  "en": "Forum sections",
  "fr": "Rubriques du forum",
  "de": "Forum-Bereiche",
  "tr": "Forum bölümleri"
 },
 "تعذر تحميل الملتقى ({e}).": {
  "en": "Could not load the forum ({e}).",
  "fr": "Impossible de charger le forum ({e}).",
  "de": "Das Forum konnte nicht geladen werden ({e}).",
  "tr": "Forum yüklenemedi ({e})."
 },
 "هذا المنشور غير موجود أو حُذف.": {
  "en": "This post doesn't exist or was deleted.",
  "fr": "Cette publication n'existe pas ou a été supprimée.",
  "de": "Dieser Beitrag existiert nicht oder wurde gelöscht.",
  "tr": "Bu gönderi yok veya silinmiş."
 },
 "لم تحفظ أي منشور بعد. اضغط «⋯» على منشور ثم «حفظ المنشور».": {
  "en": "You haven't saved any post yet. Press «⋯» on a post, then «Save post».",
  "fr": "Vous n'avez encore rien enregistré. Appuyez sur « ⋯ » sur une publication puis « Enregistrer la publication ».",
  "de": "Sie haben noch keinen Beitrag gespeichert. Tippen Sie bei einem Beitrag auf „⋯“ und dann auf „Beitrag speichern“.",
  "tr": "Henüz gönderi kaydetmediniz. Bir gönderide «⋯» ve ardından «Gönderiyi kaydet»e basın."
 },
 "لا توجد مسودات.": {
  "en": "No drafts.",
  "fr": "Aucun brouillon.",
  "de": "Keine Entwürfe.",
  "tr": "Taslak yok."
 },
 "آخر تعديل": {
  "en": "last edited",
  "fr": "dernière modification",
  "de": "zuletzt bearbeitet",
  "tr": "son düzenleme"
 },
 "متابعة التحرير": {
  "en": "Continue editing",
  "fr": "Reprendre la rédaction",
  "de": "Weiter bearbeiten",
  "tr": "Düzenlemeye devam et"
 },
 "حذف": {
  "en": "Delete",
  "fr": "Supprimer",
  "de": "Löschen",
  "tr": "Sil"
 },
 "بمَ تفكّر يا {name}؟": {
  "en": "What's on your mind, {name}?",
  "fr": "À quoi pensez-vous, {name} ?",
  "de": "Was möchten Sie teilen, {name}?",
  "tr": "Ne düşünüyorsunuz, {name}?"
 },
 "بمَ تفكّر؟": {
  "en": "What's on your mind?",
  "fr": "À quoi pensez-vous ?",
  "de": "Was möchten Sie teilen?",
  "tr": "Ne düşünüyorsunuz?"
 },
 "النشر موقوف مؤقتاً من الإدارة. يمكنك الاطلاع والقراءة.": {
  "en": "Posting is temporarily paused by the team. You can still browse and read.",
  "fr": "La publication est temporairement suspendue par l'équipe. Vous pouvez toujours consulter.",
  "de": "Das Posten ist vom Team vorübergehend pausiert. Lesen ist weiterhin möglich.",
  "tr": "Paylaşım yönetim tarafından geçici olarak durduruldu. Okumaya devam edebilirsiniz."
 },
 "يمكنك الاطلاع على الملتقى. النشر والتفاعل متاحان بعد أن تعتمد الإدارة ملفك كإمام.": {
  "en": "You can browse the forum. Posting and interacting are available once the team approves your imam profile.",
  "fr": "Vous pouvez consulter le forum. Publier et réagir seront possibles après la validation de votre profil d'imam.",
  "de": "Sie können das Forum lesen. Posten und Reagieren sind möglich, sobald das Team Ihr Imam-Profil freigibt.",
  "tr": "Forumu görüntüleyebilirsiniz. Paylaşım ve etkileşim, imam profiliniz onaylandıktan sonra açılır."
 },
 "لا توجد منشورات بعد. كن أول من ينشر.": {
  "en": "No posts yet. Be the first to post.",
  "fr": "Aucune publication pour l'instant. Soyez le premier à publier.",
  "de": "Noch keine Beiträge. Schreiben Sie den ersten.",
  "tr": "Henüz gönderi yok. İlk paylaşan siz olun."
 },
 "أحدث المواضيع": {
  "en": "Latest topics",
  "fr": "Derniers sujets",
  "de": "Neueste Themen",
  "tr": "Son konular"
 },
 "{n} إماماً على المنصة": {
  "en": "{n} imams on the platform",
  "fr": "{n} imams sur la plateforme",
  "de": "{n} Imame auf der Plattform",
  "tr": "Platformda {n} imam"
 },
 "مثبّت": {
  "en": "Pinned",
  "fr": "Épinglé",
  "de": "Angeheftet",
  "tr": "Sabit"
 },
 "عرض المزيد": {
  "en": "See more",
  "fr": "Voir plus",
  "de": "Mehr anzeigen",
  "tr": "Devamını gör"
 },
 "{n} ملف PDF مرفق": {
  "en": "{n} PDF file(s) attached",
  "fr": "{n} fichier(s) PDF joint(s)",
  "de": "{n} PDF-Datei(en) angehängt",
  "tr": "{n} PDF dosyası ekli"
 },
 "تم نسخ رابط المنشور.": {
  "en": "Post link copied.",
  "fr": "Lien de la publication copié.",
  "de": "Link zum Beitrag kopiert.",
  "tr": "Gönderi bağlantısı kopyalandı."
 },
 "لا توجد مواضيع بعد.": {
  "en": "No topics yet.",
  "fr": "Aucun sujet pour l'instant.",
  "de": "Noch keine Themen.",
  "tr": "Henüz konu yok."
 },
 "{n} تعليق": {
  "en": "{n} comments",
  "fr": "{n} commentaires",
  "de": "{n} Kommentare",
  "tr": "{n} yorum"
 },
 "سيُستبدل العنوان والنص الحاليان بالنموذج. متابعة؟": {
  "en": "The current title and text will be replaced by the template. Continue?",
  "fr": "Le titre et le texte actuels seront remplacés par le modèle. Continuer ?",
  "de": "Titel und Text werden durch die Vorlage ersetzt. Fortfahren?",
  "tr": "Mevcut başlık ve metin şablonla değiştirilecek. Devam edilsin mi?"
 },
 "اكتب عنواناً للمنشور.": {
  "en": "Write a title for the post.",
  "fr": "Écrivez un titre pour la publication.",
  "de": "Geben Sie dem Beitrag einen Titel.",
  "tr": "Gönderi için bir başlık yazın."
 },
 "اكتب نص المنشور أو أرفق صورة.": {
  "en": "Write the post text or attach an image.",
  "fr": "Écrivez le texte ou joignez une image.",
  "de": "Schreiben Sie einen Text oder hängen Sie ein Bild an.",
  "tr": "Gönderi metnini yazın veya görsel ekleyin."
 },
 "الاستطلاع يحتاج خيارين على الأقل.": {
  "en": "A poll needs at least two options.",
  "fr": "Un sondage nécessite au moins deux options.",
  "de": "Eine Umfrage braucht mindestens zwei Optionen.",
  "tr": "Anket en az iki seçenek gerektirir."
 },
 "حُفظت المسودة.": {
  "en": "Draft saved.",
  "fr": "Brouillon enregistré.",
  "de": "Entwurf gespeichert.",
  "tr": "Taslak kaydedildi."
 },
 "تم تحديث المنشور.": {
  "en": "Post updated.",
  "fr": "Publication mise à jour.",
  "de": "Beitrag aktualisiert.",
  "tr": "Gönderi güncellendi."
 },
 "تم نشر المنشور.": {
  "en": "Post published.",
  "fr": "Publication publiée.",
  "de": "Beitrag veröffentlicht.",
  "tr": "Gönderi yayınlandı."
 },
 "لا يمكنك النشر الآن (قد يكون النشر موقوفاً مؤقتاً، أو ملفك غير معتمد بعد).": {
  "en": "You can't post right now (posting may be paused, or your profile isn't approved yet).",
  "fr": "Vous ne pouvez pas publier pour l'instant (publication suspendue ou profil pas encore validé).",
  "de": "Sie können gerade nicht posten (Posten pausiert oder Profil noch nicht freigegeben).",
  "tr": "Şu an paylaşım yapamazsınız (paylaşım durdurulmuş veya profiliniz henüz onaylanmamış olabilir)."
 },
 "تعذر حفظ المنشور. حاول مجدداً.": {
  "en": "Could not save the post. Please try again.",
  "fr": "Impossible d'enregistrer la publication. Réessayez.",
  "de": "Beitrag konnte nicht gespeichert werden. Bitte erneut versuchen.",
  "tr": "Gönderi kaydedilemedi. Tekrar deneyin."
 },
 "تعديل المنشور": {
  "en": "Edit post",
  "fr": "Modifier la publication",
  "de": "Beitrag bearbeiten",
  "tr": "Gönderiyi düzenle"
 },
 "منشور جديد في ملتقى الأئمة": {
  "en": "New post in the Imams' Forum",
  "fr": "Nouvelle publication dans le Forum des imams",
  "de": "Neuer Beitrag im Imam-Forum",
  "tr": "İmamlar Forumu'nda yeni gönderi"
 },
 "استخدم النموذج الجاهز لهذا النوع": {
  "en": "Use the ready-made template for this type",
  "fr": "Utiliser le modèle prêt pour ce type",
  "de": "Fertige Vorlage für diese Art verwenden",
  "tr": "Bu tür için hazır şablonu kullan"
 },
 "عنوان المنشور": {
  "en": "Post title",
  "fr": "Titre de la publication",
  "de": "Titel des Beitrags",
  "tr": "Gönderi başlığı"
 },
 "عنوان": {
  "en": "Heading",
  "fr": "Titre",
  "de": "Überschrift",
  "tr": "Başlık"
 },
 "عنوان فرعي": {
  "en": "Subheading",
  "fr": "Sous-titre",
  "de": "Zwischenüberschrift",
  "tr": "Alt başlık"
 },
 "عريض": {
  "en": "Bold",
  "fr": "Gras",
  "de": "Fett",
  "tr": "Kalın"
 },
 "قائمة": {
  "en": "List",
  "fr": "Liste",
  "de": "Liste",
  "tr": "Liste"
 },
 "قائمة مرقمة": {
  "en": "Numbered list",
  "fr": "Liste numérotée",
  "de": "Nummerierte Liste",
  "tr": "Numaralı liste"
 },
 "اقتباس": {
  "en": "Quote",
  "fr": "Citation",
  "de": "Zitat",
  "tr": "Alıntı"
 },
 "تحرير": {
  "en": "Edit",
  "fr": "Modifier",
  "de": "Bearbeiten",
  "tr": "Düzenle"
 },
 "معاينة": {
  "en": "Preview",
  "fr": "Aperçu",
  "de": "Vorschau",
  "tr": "Önizleme"
 },
 "اكتب هنا… استعمل الأزرار أعلاه للعناوين والقوائم.": {
  "en": "Write here… use the buttons above for headings and lists.",
  "fr": "Écrivez ici… utilisez les boutons ci-dessus pour les titres et listes.",
  "de": "Hier schreiben… Knöpfe oben für Überschriften und Listen nutzen.",
  "tr": "Buraya yazın… başlık ve listeler için yukarıdaki düğmeleri kullanın."
 },
 "نص المنشور": {
  "en": "Post text",
  "fr": "Texte de la publication",
  "de": "Beitragstext",
  "tr": "Gönderi metni"
 },
 "خيارات الاستطلاع (2–6)": {
  "en": "Poll options (2–6)",
  "fr": "Options du sondage (2–6)",
  "de": "Umfrageoptionen (2–6)",
  "tr": "Anket seçenekleri (2–6)"
 },
 "الخيار {n}": {
  "en": "Option {n}",
  "fr": "Option {n}",
  "de": "Option {n}",
  "tr": "Seçenek {n}"
 },
 "حذف الخيار": {
  "en": "Remove option",
  "fr": "Supprimer l'option",
  "de": "Option entfernen",
  "tr": "Seçeneği kaldır"
 },
 "+ إضافة خيار": {
  "en": "+ Add option",
  "fr": "+ Ajouter une option",
  "de": "+ Option hinzufügen",
  "tr": "+ Seçenek ekle"
 },
 "صور ({n}/{max})": {
  "en": "Images ({n}/{max})",
  "fr": "Images ({n}/{max})",
  "de": "Bilder ({n}/{max})",
  "tr": "Görseller ({n}/{max})"
 },
 "ملفات PDF ({n}/{max}، حتى 2MB)": {
  "en": "PDF files ({n}/{max}, up to 2MB)",
  "fr": "Fichiers PDF ({n}/{max}, 2 Mo max.)",
  "de": "PDF-Dateien ({n}/{max}, bis 2 MB)",
  "tr": "PDF dosyaları ({n}/{max}, en fazla 2MB)"
 },
 "حذف الملف": {
  "en": "Remove file",
  "fr": "Supprimer le fichier",
  "de": "Datei entfernen",
  "tr": "Dosyayı kaldır"
 },
 "حفظ كمسودة": {
  "en": "Save as draft",
  "fr": "Enregistrer comme brouillon",
  "de": "Als Entwurf speichern",
  "tr": "Taslak olarak kaydet"
 },
 "حفظ التعديلات": {
  "en": "Save changes",
  "fr": "Enregistrer les modifications",
  "de": "Änderungen speichern",
  "tr": "Değişiklikleri kaydet"
 },
 "نشر": {
  "en": "Publish",
  "fr": "Publier",
  "de": "Veröffentlichen",
  "tr": "Yayınla"
 },
 "التعليق متاح للأئمة المعتمدين.": {
  "en": "Commenting is for approved imams.",
  "fr": "Les commentaires sont réservés aux imams validés.",
  "de": "Kommentieren ist freigegebenen Imamen vorbehalten.",
  "tr": "Yorum yapmak onaylı imamlara açıktır."
 },
 "تعذر إرسال التعليق.": {
  "en": "Could not send the comment.",
  "fr": "Impossible d'envoyer le commentaire.",
  "de": "Kommentar konnte nicht gesendet werden.",
  "tr": "Yorum gönderilemedi."
 },
 "حذف هذا التعليق؟": {
  "en": "Delete this comment?",
  "fr": "Supprimer ce commentaire ?",
  "de": "Diesen Kommentar löschen?",
  "tr": "Bu yorum silinsin mi?"
 },
 "تعذر حذف التعليق.": {
  "en": "Could not delete the comment.",
  "fr": "Impossible de supprimer le commentaire.",
  "de": "Kommentar konnte nicht gelöscht werden.",
  "tr": "Yorum silinemedi."
 },
 "ردّ": {
  "en": "Reply",
  "fr": "Répondre",
  "de": "Antworten",
  "tr": "Yanıtla"
 },
 "العودة إلى الملتقى": {
  "en": "Back to the forum",
  "fr": "Retour au forum",
  "de": "Zurück zum Forum",
  "tr": "Foruma dön"
 },
 "· مسودة": {
  "en": "· Draft",
  "fr": "· Brouillon",
  "de": "· Entwurf",
  "tr": "· Taslak"
 },
 "اضغط للتحميل": {
  "en": "tap to download",
  "fr": "appuyez pour télécharger",
  "de": "zum Herunterladen tippen",
  "tr": "indirmek için dokunun"
 },
 "التعليقات": {
  "en": "Comments",
  "fr": "Commentaires",
  "de": "Kommentare",
  "tr": "Yorumlar"
 },
 "التعليقات ({n})": {
  "en": "Comments ({n})",
  "fr": "Commentaires ({n})",
  "de": "Kommentare ({n})",
  "tr": "Yorumlar ({n})"
 },
 "لا توجد تعليقات بعد. كن أول من يعلّق.": {
  "en": "No comments yet. Be the first to comment.",
  "fr": "Aucun commentaire pour l'instant. Soyez le premier.",
  "de": "Noch keine Kommentare. Schreiben Sie den ersten.",
  "tr": "Henüz yorum yok. İlk yorumu siz yapın."
 },
 "ردّ على": {
  "en": "Replying to",
  "fr": "Réponse à",
  "de": "Antwort an",
  "tr": "Yanıtlanan:"
 },
 "اكتب ردّك…": {
  "en": "Write your reply…",
  "fr": "Écrivez votre réponse…",
  "de": "Ihre Antwort…",
  "tr": "Yanıtınızı yazın…"
 },
 "اكتب تعليقاً…": {
  "en": "Write a comment…",
  "fr": "Écrivez un commentaire…",
  "de": "Kommentar schreiben…",
  "tr": "Yorum yazın…"
 },
 "تعليق": {
  "en": "Comment",
  "fr": "Commenter",
  "de": "Kommentieren",
  "tr": "Yorum"
 },
 "إرسال": {
  "en": "Send",
  "fr": "Envoyer",
  "de": "Senden",
  "tr": "Gönder"
 },
 "التعليق متاح للأئمة الذين اعتمدت الإدارة ملفاتهم.": {
  "en": "Commenting is for imams whose profiles the team has approved.",
  "fr": "Les commentaires sont réservés aux imams dont le profil est validé.",
  "de": "Kommentieren können Imame mit freigegebenem Profil.",
  "tr": "Yorum yapmak, profili yönetimce onaylanan imamlara açıktır."
 },
 "الآن": {
  "en": "just now",
  "fr": "à l'instant",
  "de": "gerade eben",
  "tr": "az önce"
 },
 "منذ {n} دقيقة": {
  "en": "{n} min ago",
  "fr": "il y a {n} min",
  "de": "vor {n} Min.",
  "tr": "{n} dk önce"
 },
 "منذ {n} ساعة": {
  "en": "{n} h ago",
  "fr": "il y a {n} h",
  "de": "vor {n} Std.",
  "tr": "{n} sa önce"
 },
 "منذ {n} يوم": {
  "en": "{n} days ago",
  "fr": "il y a {n} j",
  "de": "vor {n} Tagen",
  "tr": "{n} gün önce"
 },
 "عرض الصورة": {
  "en": "View image",
  "fr": "Voir l'image",
  "de": "Bild ansehen",
  "tr": "Görseli gör"
 },
 "التصويت متاح للأئمة المعتمدين.": {
  "en": "Voting is for approved imams.",
  "fr": "Le vote est réservé aux imams validés.",
  "de": "Abstimmen ist freigegebenen Imamen vorbehalten.",
  "tr": "Oy vermek onaylı imamlara açıktır."
 },
 "تعذر تسجيل التصويت.": {
  "en": "Could not record the vote.",
  "fr": "Impossible d'enregistrer le vote.",
  "de": "Stimme konnte nicht gespeichert werden.",
  "tr": "Oy kaydedilemedi."
 },
 "{n} صوت — التصويت سرّي، ولا تظهر أسماء المصوّتين.": {
  "en": "{n} votes — voting is secret; voters' names are never shown.",
  "fr": "{n} votes — le vote est secret ; les noms ne sont jamais affichés.",
  "de": "{n} Stimmen – die Abstimmung ist geheim; Namen werden nie angezeigt.",
  "tr": "{n} oy — oylama gizlidir; oy verenlerin adları gösterilmez."
 },
 "التفاعل متاح للأئمة المعتمدين.": {
  "en": "Interacting is for approved imams.",
  "fr": "Les réactions sont réservées aux imams validés.",
  "de": "Reagieren ist freigegebenen Imamen vorbehalten.",
  "tr": "Etkileşim onaylı imamlara açıktır."
 },
 "تعذر تسجيل التفاعل.": {
  "en": "Could not record the reaction.",
  "fr": "Impossible d'enregistrer la réaction.",
  "de": "Reaktion konnte nicht gespeichert werden.",
  "tr": "Tepki kaydedilemedi."
 },
 "أعجبني": {
  "en": "Like",
  "fr": "J'aime",
  "de": "Gefällt mir",
  "tr": "Beğen"
 },
 "مشاركة الرابط": {
  "en": "Share link",
  "fr": "Partager le lien",
  "de": "Link teilen",
  "tr": "Bağlantıyı paylaş"
 },
 "خيارات المنشور": {
  "en": "Post options",
  "fr": "Options de la publication",
  "de": "Beitragsoptionen",
  "tr": "Gönderi seçenekleri"
 },
 "إزالة من المحفوظات": {
  "en": "Remove from saved",
  "fr": "Retirer des enregistrements",
  "de": "Aus Gespeichertem entfernen",
  "tr": "Kaydedilenlerden çıkar"
 },
 "حفظ المنشور": {
  "en": "Save post",
  "fr": "Enregistrer la publication",
  "de": "Beitrag speichern",
  "tr": "Gönderiyi kaydet"
 },
 "إلغاء «لا يعجبني»": {
  "en": "Undo «Dislike»",
  "fr": "Annuler « Je n'aime pas »",
  "de": "„Gefällt mir nicht“ zurücknehmen",
  "tr": "«Beğenmedim»i geri al"
 },
 "لا يعجبني": {
  "en": "Dislike",
  "fr": "Je n'aime pas",
  "de": "Gefällt mir nicht",
  "tr": "Beğenmedim"
 },
 "إلغاء التثبيت": {
  "en": "Unpin",
  "fr": "Désépingler",
  "de": "Nicht mehr anheften",
  "tr": "Sabitlemeyi kaldır"
 },
 "تثبيت في الأعلى": {
  "en": "Pin to top",
  "fr": "Épingler en haut",
  "de": "Oben anheften",
  "tr": "En üste sabitle"
 },
 "حذف المنشور": {
  "en": "Delete post",
  "fr": "Supprimer la publication",
  "de": "Beitrag löschen",
  "tr": "Gönderiyi sil"
 },
 "نوع المنشور": {
  "en": "Post type",
  "fr": "Type de publication",
  "de": "Beitragsart",
  "tr": "Gönderi türü"
 },
 "نوع الملف غير مدعوم. المسموح: MP3 أو M4A أو WAV.": {
  "en": "Unsupported file type. Allowed: MP3, M4A or WAV.",
  "fr": "Type de fichier non pris en charge. Autorisés : MP3, M4A ou WAV.",
  "de": "Dateityp nicht unterstützt. Erlaubt: MP3, M4A oder WAV.",
  "tr": "Desteklenmeyen dosya türü. İzin verilenler: MP3, M4A veya WAV."
 },
 "حجم الملف كبير جداً.": {
  "en": "The file is too large.",
  "fr": "Le fichier est trop volumineux.",
  "de": "Die Datei ist zu groß.",
  "tr": "Dosya çok büyük."
 },
 "متصفحك لا يدعم معالجة الصوت.": {
  "en": "Your browser can't process audio.",
  "fr": "Votre navigateur ne peut pas traiter l'audio.",
  "de": "Ihr Browser kann keine Audiodateien verarbeiten.",
  "tr": "Tarayıcınız ses işlemeyi desteklemiyor."
 },
 "تعذر قراءة الملف الصوتي. جرّب ملفاً آخر بصيغة MP3 أو M4A أو WAV.": {
  "en": "Could not read the audio file. Try another MP3, M4A or WAV file.",
  "fr": "Impossible de lire le fichier audio. Essayez un autre fichier MP3, M4A ou WAV.",
  "de": "Audiodatei konnte nicht gelesen werden. Versuchen Sie eine andere MP3-, M4A- oder WAV-Datei.",
  "tr": "Ses dosyası okunamadı. Başka bir MP3, M4A veya WAV dosyası deneyin."
 },
 "التسجيل قصير جداً.": {
  "en": "The recording is too short.",
  "fr": "L'enregistrement est trop court.",
  "de": "Die Aufnahme ist zu kurz.",
  "tr": "Kayıt çok kısa."
 },
 "مدة التسجيل {n} ثانية. الحد الأقصى {max} ثانية.": {
  "en": "The recording is {n} seconds long. The maximum is {max} seconds.",
  "fr": "L'enregistrement dure {n} secondes. Le maximum est de {max} secondes.",
  "de": "Die Aufnahme dauert {n} Sekunden. Maximal {max} Sekunden.",
  "tr": "Kayıt {n} saniye. En fazla {max} saniye olabilir."
 },
 "تعذر تجهيز الملف.": {
  "en": "Could not prepare the file.",
  "fr": "Impossible de préparer le fichier.",
  "de": "Datei konnte nicht vorbereitet werden.",
  "tr": "Dosya hazırlanamadı."
 },
 "لتأكيد حذف الحساب، أدخل كلمة المرور:": {
  "en": "To confirm account deletion, enter your password:",
  "fr": "Pour confirmer la suppression du compte, saisissez votre mot de passe :",
  "de": "Geben Sie zur Bestätigung der Kontolöschung Ihr Passwort ein:",
  "tr": "Hesap silmeyi onaylamak için şifrenizi girin:"
 },
 "الملف يجب أن يكون بصيغة PDF.": {
  "en": "The file must be a PDF.",
  "fr": "Le fichier doit être au format PDF.",
  "de": "Die Datei muss eine PDF sein.",
  "tr": "Dosya PDF formatında olmalı."
 },
 "حجم ملف PDF يتجاوز 2 ميغابايت.": {
  "en": "The PDF is larger than 2 MB.",
  "fr": "Le PDF dépasse 2 Mo.",
  "de": "Die PDF ist größer als 2 MB.",
  "tr": "PDF dosyası 2 MB'ı aşıyor."
 },
 "الملف المختار ليس صورة.": {
  "en": "The selected file is not an image.",
  "fr": "Le fichier choisi n'est pas une image.",
  "de": "Die gewählte Datei ist kein Bild.",
  "tr": "Seçilen dosya bir görsel değil."
 },
 "حجم الصورة كبير جداً (الحد الأقصى 15 ميغابايت).": {
  "en": "The image is too large (max 15 MB).",
  "fr": "L'image est trop volumineuse (15 Mo max.).",
  "de": "Das Bild ist zu groß (max. 15 MB).",
  "tr": "Görsel çok büyük (en fazla 15 MB)."
 },
 "تعذر معالجة الصورة في هذا المتصفح.": {
  "en": "Could not process the image in this browser.",
  "fr": "Impossible de traiter l'image dans ce navigateur.",
  "de": "Das Bild kann in diesem Browser nicht verarbeitet werden.",
  "tr": "Görsel bu tarayıcıda işlenemedi."
 },
 "تعذر ضغط الصورة إلى حجم مناسب. جرّب صورة أخرى.": {
  "en": "Could not compress the image to a suitable size. Try another image.",
  "fr": "Impossible de réduire l'image à une taille adaptée. Essayez une autre image.",
  "de": "Bild konnte nicht ausreichend verkleinert werden. Versuchen Sie ein anderes Bild.",
  "tr": "Görsel uygun boyuta sıkıştırılamadı. Başka bir görsel deneyin."
 },
 "تعذر قراءة الصورة.": {
  "en": "Could not read the image.",
  "fr": "Impossible de lire l'image.",
  "de": "Bild konnte nicht gelesen werden.",
  "tr": "Görsel okunamadı."
 },
 "خطبة أو درس": {
  "en": "Sermon or lesson",
  "fr": "Sermon ou cours",
  "de": "Predigt oder Unterricht",
  "tr": "Hutbe veya ders"
 },
 "مقال علمي أو دعوي": {
  "en": "Scholarly or da'wah article",
  "fr": "Article scientifique ou de da'wa",
  "de": "Wissenschaftlicher oder Da'wa-Artikel",
  "tr": "İlmî veya tebliğ makalesi"
 },
 "سؤال أو موضوع للنقاش": {
  "en": "Question or discussion topic",
  "fr": "Question ou sujet de discussion",
  "de": "Frage oder Diskussionsthema",
  "tr": "Soru veya tartışma konusu"
 },
 "صورة أو تجربة ميدانية": {
  "en": "Photo or field experience",
  "fr": "Photo ou expérience de terrain",
  "de": "Foto oder Praxiserfahrung",
  "tr": "Fotoğraf veya saha tecrübesi"
 },
 "استطلاع رأي": {
  "en": "Poll",
  "fr": "Sondage",
  "de": "Umfrage",
  "tr": "Anket"
 },
 "إعلان عن نشاط أو دورة": {
  "en": "Event or course announcement",
  "fr": "Annonce d'activité ou de formation",
  "de": "Veranstaltung oder Kurs ankündigen",
  "tr": "Etkinlik veya kurs duyurusu"
 },
 "خطبة": {
  "en": "Sermon",
  "fr": "Sermon",
  "de": "Predigt",
  "tr": "Hutbe"
 },
 "استطلاع": {
  "en": "Poll",
  "fr": "Sondage",
  "de": "Umfrage",
  "tr": "Anket"
 },
 "اكتب رسالتك في 10 أحرف على الأقل.": {
  "en": "Write at least 10 characters.",
  "fr": "Écrivez au moins 10 caractères.",
  "de": "Schreiben Sie mindestens 10 Zeichen.",
  "tr": "En az 10 karakter yazın."
 },
 "العودة للرئيسية": {
  "en": "Back to home",
  "fr": "Retour à l'accueil",
  "de": "Zurück zur Startseite",
  "tr": "Ana sayfaya dön"
 },
 "رسالتك تصل إلى إدارة منصة أئمة فقط. اترك بريدك إن أردت أن نرد عليك.": {
  "en": "Your message goes to the Aemmah team only. Leave your e-mail if you'd like a reply.",
  "fr": "Votre message n'est lu que par l'équipe Aemmah. Laissez votre e-mail si vous souhaitez une réponse.",
  "de": "Ihre Nachricht erreicht nur das Aemmah-Team. Hinterlassen Sie Ihre E-Mail, wenn Sie eine Antwort möchten.",
  "tr": "Mesajınız yalnızca Aemmah yönetimine ulaşır. Yanıt almak isterseniz e-postanızı bırakın."
 },
 "أو راسلنا عبر البريد الإلكتروني:": {
  "en": "Or e-mail us:",
  "fr": "Ou écrivez-nous :",
  "de": "Oder schreiben Sie uns:",
  "tr": "Ya da bize e-posta gönderin:"
 },
 "شكراً لك، وصلت رسالتك إلى الإدارة.": {
  "en": "Thank you, your message has reached the team.",
  "fr": "Merci, votre message a bien été transmis à l'équipe.",
  "de": "Danke, Ihre Nachricht ist beim Team angekommen.",
  "tr": "Teşekkürler, mesajınız yönetime ulaştı."
 },
 "إرسال رسالة أخرى": {
  "en": "Send another message",
  "fr": "Envoyer un autre message",
  "de": "Weitere Nachricht senden",
  "tr": "Başka bir mesaj gönder"
 },
 "نوع الرسالة": {
  "en": "Message type",
  "fr": "Type de message",
  "de": "Art der Nachricht",
  "tr": "Mesaj türü"
 },
 "الاسم (اختياري)": {
  "en": "Name (optional)",
  "fr": "Nom (facultatif)",
  "de": "Name (optional)",
  "tr": "Ad (isteğe bağlı)"
 },
 "البريد الإلكتروني (اختياري، للرد)": {
  "en": "E-mail (optional, for a reply)",
  "fr": "E-mail (facultatif, pour la réponse)",
  "de": "E-Mail (optional, für eine Antwort)",
  "tr": "E-posta (isteğe bağlı, yanıt için)"
 },
 "رسالتك": {
  "en": "Your message",
  "fr": "Votre message",
  "de": "Ihre Nachricht",
  "tr": "Mesajınız"
 },
 "سياسة الخصوصية وحماية البيانات": {
  "en": "Privacy policy and data protection",
  "fr": "Politique de confidentialité et protection des données",
  "de": "Datenschutzerklärung",
  "tr": "Gizlilik politikası ve veri koruma"
 },
 "آخر تحديث: {d}": {
  "en": "Last updated: {d}",
  "fr": "Dernière mise à jour : {d}",
  "de": "Stand: {d}",
  "tr": "Son güncelleme: {d}"
 },
 "1. الجهة المسؤولة": {
  "en": "1. Controller",
  "fr": "1. Responsable du traitement",
  "de": "1. Verantwortlicher",
  "tr": "1. Veri sorumlusu"
 },
 "المسؤول عن معالجة البيانات في منصة «أئمة» هو: {name}، {address}. للتواصل بخصوص بياناتك:": {
  "en": "The controller responsible for data processing on the Aemmah platform is: {name}, {address}. For questions about your data:",
  "fr": "Le responsable du traitement des données sur la plateforme Aemmah est : {name}, {address}. Pour toute question sur vos données :",
  "de": "Verantwortlich für die Datenverarbeitung auf der Plattform Aemmah ist: {name}, {address}. Bei Fragen zu Ihren Daten:",
  "tr": "Aemmah platformunda veri işlemeden sorumlu kişi/kurum: {name}, {address}. Verilerinizle ilgili sorular için:"
 },
 "2. البيانات التي نجمعها": {
  "en": "2. Data we collect",
  "fr": "2. Données collectées",
  "de": "2. Welche Daten wir erheben",
  "tr": "2. Topladığımız veriler"
 },
 "بيانات الحساب: الاسم، والبريد الإلكتروني أو رقم الهاتف المستعمل للدخول، والصورة الرمزية التي يرسلها جوجل عند الدخول به. كلمات المرور تحفظها خدمة Firebase Authentication مشفّرة، ولا نطّلع عليها.": {
  "en": "Account data: name, the e-mail address or phone number used to sign in, and the avatar Google sends when you sign in with it. Passwords are stored encrypted by Firebase Authentication; we never see them.",
  "fr": "Données du compte : nom, e-mail ou numéro de téléphone utilisé pour se connecter, et avatar transmis par Google lors d'une connexion avec Google. Les mots de passe sont stockés chiffrés par Firebase Authentication ; nous n'y avons pas accès.",
  "de": "Kontodaten: Name, die zur Anmeldung verwendete E-Mail-Adresse oder Telefonnummer und das Profilbild, das Google bei der Anmeldung über Google übermittelt. Passwörter speichert Firebase Authentication verschlüsselt; wir sehen sie nicht.",
  "tr": "Hesap verileri: ad, giriş için kullanılan e-posta veya telefon numarası ve Google ile girişte Google'ın gönderdiği profil resmi. Şifreler Firebase Authentication tarafından şifreli saklanır; onları göremeyiz."
 },
 "ملف الإمام: الاسم، العمر، البلد، المؤهلات، الرواية، اللغات، حالة التأشيرة، السيرة الذاتية، رابط التلاوة، وصورة اختيارية.": {
  "en": "Imam profile: name, age, country, qualifications, riwaya, languages, visa status, CV, recitation link and an optional photo.",
  "fr": "Profil d'imam : nom, âge, pays, qualifications, lecture, langues, situation de visa, CV, lien de récitation et photo facultative.",
  "de": "Imam-Profil: Name, Alter, Land, Qualifikationen, Lesart, Sprachen, Visumstatus, Lebenslauf, Rezitationslink und ein optionales Foto.",
  "tr": "İmam profili: ad, yaş, ülke, nitelikler, kıraat, diller, vize durumu, özgeçmiş, kıraat bağlantısı ve isteğe bağlı fotoğraf."
 },
 "بيانات التواصل: رقم الهاتف، الواتساب، البريد الإلكتروني.": {
  "en": "Contact details: phone number, WhatsApp, e-mail.",
  "fr": "Coordonnées : téléphone, WhatsApp, e-mail.",
  "de": "Kontaktdaten: Telefonnummer, WhatsApp, E-Mail.",
  "tr": "İletişim bilgileri: telefon numarası, WhatsApp, e-posta."
 },
 "وثائق اختيارية: نسخة التأشيرة/الإقامة والشواهد العلمية.": {
  "en": "Optional documents: a copy of the visa/residence permit and certificates.",
  "fr": "Documents facultatifs : copie du visa/titre de séjour et diplômes.",
  "de": "Optionale Dokumente: Kopie von Visum/Aufenthaltstitel und Zeugnisse.",
  "tr": "İsteğe bağlı belgeler: vize/oturum kopyası ve ilmî belgeler."
 },
 "إعلانات المساجد، طلبات الترشح، الرسائل داخل المنصة، والبلاغات.": {
  "en": "Mosque ads, applications, messages within the platform, and reports.",
  "fr": "Annonces des mosquées, candidatures, messages sur la plateforme et signalements.",
  "de": "Moschee-Anzeigen, Bewerbungen, Nachrichten innerhalb der Plattform und Meldungen.",
  "tr": "Cami ilanları, başvurular, platform içi mesajlar ve bildirimler."
 },
 "رسائل نموذج «راسل الإدارة» والاقتراحات: الاسم والبريد (اختياريان) ونص الرسالة، ولا تطّلع عليها إلا الإدارة.": {
  "en": "Messages sent through the «Contact the team» form and suggestions: name and e-mail (both optional) and the message text, seen only by the team.",
  "fr": "Messages du formulaire « Contacter l'équipe » et suggestions : nom et e-mail (facultatifs) et texte du message, consultés uniquement par l'équipe.",
  "de": "Nachrichten über das Formular „Team kontaktieren“ und Vorschläge: Name und E-Mail (beide optional) sowie der Nachrichtentext; nur das Team sieht sie.",
  "tr": "«Yönetime yazın» formu mesajları ve öneriler: ad ve e-posta (isteğe bağlı) ve mesaj metni; yalnızca yönetim görür."
 },
 "3. الغرض والأساس القانوني": {
  "en": "3. Purpose and legal basis",
  "fr": "3. Finalité et base juridique",
  "de": "3. Zweck und Rechtsgrundlage",
  "tr": "3. Amaç ve hukuki dayanak"
 },
 "نعالج البيانات فقط لغرض الربط بين الأئمة والمساجد وتشغيل المنصة، على أساس موافقتك (المادة 6(1)(أ) من اللائحة العامة لحماية البيانات GDPR) وتنفيذ خدمة المنصة التي طلبتها (المادة 6(1)(ب)). لا نبيع البيانات ولا نستخدمها للإعلانات.": {
  "en": "We process data only to connect imams and mosques and to run the platform, on the basis of your consent (Art. 6(1)(a) GDPR) and to provide the platform service you requested (Art. 6(1)(b) GDPR). We do not sell data or use it for advertising.",
  "fr": "Nous traitons les données uniquement pour mettre en relation imams et mosquées et faire fonctionner la plateforme, sur la base de votre consentement (art. 6, par. 1, point a du RGPD) et pour fournir le service que vous avez demandé (art. 6, par. 1, point b). Nous ne vendons pas les données et ne les utilisons pas à des fins publicitaires.",
  "de": "Wir verarbeiten Daten nur, um Imame und Moscheen zu vermitteln und die Plattform zu betreiben, auf Grundlage Ihrer Einwilligung (Art. 6 Abs. 1 lit. a DSGVO) und zur Erbringung des von Ihnen gewünschten Dienstes (Art. 6 Abs. 1 lit. b DSGVO). Wir verkaufen keine Daten und nutzen sie nicht für Werbung.",
  "tr": "Verileri yalnızca imamlarla camileri buluşturmak ve platformu işletmek amacıyla, açık rızanıza (GDPR md. 6/1-a) ve talep ettiğiniz hizmetin sunulmasına (md. 6/1-b) dayanarak işleriz. Verileri satmayız ve reklam için kullanmayız."
 },
 "قد تراسلك إدارة المنصة على رقمك (عبر واتساب أو الهاتف) في ما يخص حسابك وملفك فقط: شكر، أو تذكير بتحديث الملف، أو تنبيه مهم. إن لم ترغب في ذلك فأخبرنا، فنتوقف عن مراسلتك.": {
  "en": "The team may contact you on your number (via WhatsApp or phone) only about your account and profile: a thank-you, a reminder to update your profile, or an important notice. If you don't want this, tell us and we will stop.",
  "fr": "L'équipe peut vous contacter sur votre numéro (WhatsApp ou téléphone) uniquement au sujet de votre compte et de votre profil : remerciement, rappel de mise à jour ou information importante. Si vous ne le souhaitez pas, dites-le-nous et nous arrêterons.",
  "de": "Das Team kann Sie über Ihre Nummer (per WhatsApp oder Telefon) ausschließlich zu Ihrem Konto und Profil kontaktieren: ein Dank, eine Erinnerung zur Aktualisierung oder ein wichtiger Hinweis. Wenn Sie das nicht möchten, teilen Sie es uns mit, dann hören wir damit auf.",
  "tr": "Yönetim size numaranız üzerinden (WhatsApp veya telefon) yalnızca hesabınız ve profilinizle ilgili ulaşabilir: teşekkür, profil güncelleme hatırlatması veya önemli bir duyuru. İstemiyorsanız bize bildirin, size yazmayı bırakırız."
 },
 "4. من يرى بياناتك": {
  "en": "4. Who can see your data",
  "fr": "4. Qui peut voir vos données",
  "de": "4. Wer Ihre Daten sieht",
  "tr": "4. Verilerinizi kimler görür"
 },
 "الملف العام للإمام (بدون أرقام التواصل) يظهر للجميع بعد موافقة الإدارة.": {
  "en": "The imam's public profile (without contact numbers) is visible to everyone after approval by the team.",
  "fr": "Le profil public de l'imam (sans coordonnées) est visible par tous après validation par l'équipe.",
  "de": "Das öffentliche Imam-Profil (ohne Kontaktnummern) ist nach Freigabe durch das Team für alle sichtbar.",
  "tr": "İmamın herkese açık profili (iletişim numaraları olmadan) yönetim onayından sonra herkese görünür."
 },
 "أرقام هاتف الإمام وبريده تظهر فقط لحسابات المساجد التي وثقتها الإدارة، وللإدارة.": {
  "en": "The imam's phone numbers and e-mail are visible only to mosque accounts verified by the team, and to the team.",
  "fr": "Les numéros et l'e-mail de l'imam ne sont visibles que par les comptes de mosquée vérifiés par l'équipe, et par l'équipe.",
  "de": "Telefonnummern und E-Mail des Imams sehen nur vom Team geprüfte Moschee-Konten und das Team.",
  "tr": "İmamın telefon numaraları ve e-postası yalnızca yönetimce doğrulanmış cami hesaplarına ve yönetime görünür."
 },
 "بيانات تواصل المساجد تظهر للمستخدمين المسجلين فقط.": {
  "en": "Mosques' contact details are visible to registered users only.",
  "fr": "Les coordonnées des mosquées ne sont visibles que par les utilisateurs inscrits.",
  "de": "Kontaktdaten der Moscheen sind nur für registrierte Nutzer sichtbar.",
  "tr": "Camilerin iletişim bilgileri yalnızca kayıtlı kullanıcılara görünür."
 },
 "الوثائق المرفوعة (التأشيرة والشواهد) لا يراها إلا صاحبها والإدارة.": {
  "en": "Uploaded documents (visa and certificates) are seen only by their owner and the team.",
  "fr": "Les documents envoyés (visa et diplômes) ne sont visibles que par leur propriétaire et l'équipe.",
  "de": "Hochgeladene Dokumente (Visum und Zeugnisse) sehen nur der Inhaber und das Team.",
  "tr": "Yüklenen belgeleri (vize ve belgeler) yalnızca sahibi ve yönetim görür."
 },
 "الرسائل لا يراها إلا المرسل والمستقبل.": {
  "en": "Messages are seen only by the sender and the recipient.",
  "fr": "Les messages ne sont visibles que par l'expéditeur et le destinataire.",
  "de": "Nachrichten sehen nur Absender und Empfänger.",
  "tr": "Mesajları yalnızca gönderen ve alıcı görür."
 },
 "5. مزودو الخدمة": {
  "en": "5. Service providers",
  "fr": "5. Prestataires",
  "de": "5. Dienstleister",
  "tr": "5. Hizmet sağlayıcılar"
 },
 "تُستضاف صفحات الموقع على GitHub Pages (شركة GitHub التابعة لـ Microsoft)، وقد يسجّل خادمها عنوان IP لأغراض الأمان والتشغيل. ويتم تسجيل الدخول عبر Google Firebase Authentication (شركة Google)، وتُحفظ بيانات المنصة وملفاتها لدى Supabase (شركة Supabase Inc.، على خوادم في الاتحاد الأوروبي، أيرلندا)، وكلاهما معالج بيانات نيابة عنا. قد تُعالَج بعض البيانات خارج الاتحاد الأوروبي وفق البنود التعاقدية القياسية المعتمدة. تُعرض مقاطع التلاوة عبر YouTube عند فتح ملف الإمام.": {
  "en": "The website is hosted on GitHub Pages (GitHub, a Microsoft company), whose server may log IP addresses for security and operation. Sign-in is handled by Google Firebase Authentication (Google), and platform data and files are stored with Supabase (Supabase Inc., on servers in the European Union, Ireland); both act as data processors on our behalf. Some data may be processed outside the European Union under approved Standard Contractual Clauses. Recitation videos are shown via YouTube when an imam's profile is opened.",
  "fr": "Le site est hébergé sur GitHub Pages (GitHub, filiale de Microsoft), dont le serveur peut enregistrer les adresses IP à des fins de sécurité et de fonctionnement. La connexion passe par Google Firebase Authentication (Google), et les données et fichiers de la plateforme sont stockés chez Supabase (Supabase Inc., sur des serveurs dans l'Union européenne, en Irlande) ; tous deux sont des sous-traitants agissant pour notre compte. Certaines données peuvent être traitées hors de l'Union européenne sur la base des clauses contractuelles types approuvées. Les vidéos de récitation sont affichées via YouTube à l'ouverture du profil d'un imam.",
  "de": "Die Website wird auf GitHub Pages (GitHub, ein Unternehmen von Microsoft) gehostet; deren Server kann IP-Adressen zu Sicherheits- und Betriebszwecken protokollieren. Die Anmeldung erfolgt über Google Firebase Authentication (Google); Plattformdaten und Dateien werden bei Supabase (Supabase Inc., auf Servern in der Europäischen Union, Irland) gespeichert. Beide sind Auftragsverarbeiter in unserem Auftrag. Einige Daten können auf Grundlage genehmigter Standardvertragsklauseln außerhalb der Europäischen Union verarbeitet werden. Rezitationsvideos werden beim Öffnen eines Imam-Profils über YouTube angezeigt.",
  "tr": "Web sitesi GitHub Pages'te (Microsoft'a bağlı GitHub) barındırılır; sunucusu güvenlik ve işletim amacıyla IP adreslerini kaydedebilir. Giriş Google Firebase Authentication (Google) üzerinden yapılır; platform verileri ve dosyaları Supabase'de (Supabase Inc., Avrupa Birliği'nde, İrlanda'daki sunucularda) saklanır. Her ikisi de adımıza veri işleyendir. Bazı veriler onaylı standart sözleşme maddelerine göre Avrupa Birliği dışında işlenebilir. Kıraat videoları, imam profili açıldığında YouTube üzerinden gösterilir."
 },
 "6. مدة الاحتفاظ": {
  "en": "6. Retention period",
  "fr": "6. Durée de conservation",
  "de": "6. Speicherdauer",
  "tr": "6. Saklama süresi"
 },
 "نحتفظ ببياناتك ما دام حسابك قائماً. عند طلب حذف حسابك يختفي ملفك وإعلاناتك العامة عادة خلال ساعة، وقد يستغرق ذلك وقتاً أطول أثناء الأعطال. يبقى الحساب سبعة أيام يمكنك خلالها استرجاعه بتسجيل الدخول؛ ثم تُحذف نهائياً من قاعدة البيانات ملفاتك وإعلاناتك وطلبات الترشح (المرسلة والمستلمة) ورسائلك، وتُحذف الرسالة كذلك من صندوق الطرف الآخر. ويمكنك اختيار «احذفه الآن نهائياً» خلال هذه المدة فيتم الحذف فوراً من قاعدة البيانات، وقد تبقى النسخة العامة المؤقتة لفترة أطول أثناء الأعطال. أما البلاغات التي أرسلتها فتحتفظ بها الإدارة للمدة اللازمة لمعالجتها فقط.": {
  "en": "We keep your data while your account exists. After a deletion request, your public profile and ads normally disappear within an hour, but may take longer during outages. Your account remains for seven days, during which you can restore it by signing in. Then your profiles, ads, applications and messages are permanently removed from the database, including the other party's inbox. You may choose permanent deletion now during this period; the public cache may remain longer during outages. Reports are kept only as long as needed to handle them.",
  "fr": "Nous conservons vos données tant que votre compte existe. Après une demande de suppression, votre profil public et vos annonces disparaissent normalement en une heure, mais cela peut prendre plus longtemps en cas de panne. Votre compte reste disponible sept jours pour restauration. Ensuite, vos profils, annonces, candidatures et messages sont supprimés de la base, y compris de la messagerie de l'autre partie. Vous pouvez demander la suppression immédiate ; le cache public peut subsister plus longtemps en cas de panne. Les signalements sont conservés uniquement le temps nécessaire à leur traitement.",
  "de": "Wir speichern Ihre Daten, solange Ihr Konto besteht. Nach einem Löschantrag verschwinden Ihr öffentliches Profil und Ihre Anzeigen normalerweise innerhalb einer Stunde, bei Störungen kann es länger dauern. Ihr Konto bleibt sieben Tage zur Wiederherstellung bestehen. Danach werden Profile, Anzeigen, Bewerbungen und Nachrichten aus der Datenbank gelöscht, auch aus dem Postfach der Gegenseite. Sie können sofortige Löschung wählen; die öffentliche Zwischenspeicherung kann bei Störungen länger bestehen bleiben. Meldungen werden nur so lange wie nötig aufbewahrt.",
  "tr": "Verilerinizi hesabınız var olduğu sürece saklarız. Silme isteğinden sonra herkese açık profiliniz ve ilanlarınız normalde bir saat içinde kaybolur, ancak kesintilerde daha uzun sürebilir. Hesabınızı yedi gün içinde giriş yaparak geri yükleyebilirsiniz. Ardından profilleriniz, ilanlarınız, başvurularınız ve mesajlarınız veritabanından ve karşı tarafın gelen kutusundan kalıcı olarak silinir. Hemen silmeyi seçebilirsiniz; herkese açık önbellek kesintilerde daha uzun süre kalabilir. Bildirimler yalnızca işlenmeleri için gereken süre boyunca saklanır."
 },
 "7. حقوقك": {
  "en": "7. Your rights",
  "fr": "7. Vos droits",
  "de": "7. Ihre Rechte",
  "tr": "7. Haklarınız"
 },
 "لك الحق في الاطلاع على بياناتك وتصحيحها وحذفها ونقلها، والاعتراض على معالجتها، وسحب موافقتك في أي وقت. يمكنك حذف حسابك بنفسك من قائمة الحساب ← «حذف حسابي وبياناتي» (نهائياً بعد سبعة أيام، أو فوراً إن اخترت ذلك)، أو مراسلتنا على البريد أعلاه. ولك الحق في تقديم شكوى لدى سلطة حماية البيانات في بلدك.": {
  "en": "You have the right to access, rectify, erase and port your data, to object to its processing, and to withdraw your consent at any time. You can delete your account yourself from the account menu → «Delete my account and data» (permanently after seven days, or immediately if you choose), or by writing to the e-mail above. You also have the right to lodge a complaint with the data protection authority in your country.",
  "fr": "Vous disposez d'un droit d'accès, de rectification, d'effacement et de portabilité de vos données, d'un droit d'opposition à leur traitement et du droit de retirer votre consentement à tout moment. Vous pouvez supprimer vous-même votre compte depuis le menu du compte → « Supprimer mon compte et mes données » (définitivement après sept jours, ou immédiatement si vous le choisissez), ou nous écrire à l'adresse ci-dessus. Vous pouvez également introduire une réclamation auprès de l'autorité de protection des données de votre pays.",
  "de": "Sie haben das Recht auf Auskunft, Berichtigung, Löschung und Übertragbarkeit Ihrer Daten, auf Widerspruch gegen die Verarbeitung sowie auf jederzeitigen Widerruf Ihrer Einwilligung. Sie können Ihr Konto selbst über das Kontomenü → „Konto und Daten löschen“ löschen (endgültig nach sieben Tagen oder auf Wunsch sofort) oder uns an die obige E-Mail-Adresse schreiben. Außerdem haben Sie das Recht, sich bei der Datenschutzaufsichtsbehörde Ihres Landes zu beschweren.",
  "tr": "Verilerinize erişme, düzeltme, silme ve taşıma, işlenmesine itiraz etme ve rızanızı istediğiniz zaman geri çekme hakkınız vardır. Hesabınızı hesap menüsünden → «Hesabımı ve verilerimi sil» ile kendiniz silebilirsiniz (yedi gün sonra kalıcı olarak ya da isterseniz hemen) veya yukarıdaki e-postaya yazabilirsiniz. Ayrıca ülkenizdeki veri koruma otoritesine şikâyette bulunma hakkınız vardır."
 },
 "8. ملفات تعريف الارتباط والتخزين المحلي": {
  "en": "8. Cookies and local storage",
  "fr": "8. Cookies et stockage local",
  "de": "8. Cookies und lokale Speicherung",
  "tr": "8. Çerezler ve yerel depolama"
 },
 "تستخدم المنصة التخزين الضروري لتسجيل الدخول (Firebase Authentication) ولحفظ اختيارك بخصوص الإحصاء. لا نستخدم ملفات تعريف ارتباط إعلانية ولا أدوات تتبع من أطراف ثالثة ولا «بصمة المتصفح».": {
  "en": "The platform uses only the storage needed for sign-in (Firebase Authentication) and to remember your choice about statistics. We use no advertising cookies, no third-party trackers and no browser fingerprinting.",
  "fr": "La plateforme n'utilise que le stockage nécessaire à la connexion (Firebase Authentication) et à la mémorisation de votre choix concernant les statistiques. Nous n'utilisons ni cookies publicitaires, ni traceurs tiers, ni empreinte du navigateur.",
  "de": "Die Plattform nutzt nur die für die Anmeldung (Firebase Authentication) und für Ihre Statistik-Entscheidung notwendige Speicherung. Wir verwenden keine Werbe-Cookies, keine Tracker Dritter und kein Browser-Fingerprinting.",
  "tr": "Platform yalnızca giriş (Firebase Authentication) ve istatistik tercihinizi hatırlamak için gerekli depolamayı kullanır. Reklam çerezi, üçüncü taraf izleyici veya tarayıcı parmak izi kullanmayız."
 },
 "9. إحصاء الزيارات": {
  "en": "9. Visit statistics",
  "fr": "9. Statistiques de visites",
  "de": "9. Besuchsstatistik",
  "tr": "9. Ziyaret istatistikleri"
 },
 "لمعرفة عدد زوار المنصة نسجّل عند كل فتحة جديدة للموقع سجلاً مجهولاً لا يحتوي إلا على وقت الزيارة (لا عنوان IP، ولا اسم، ولا معرّف للجهاز). لا يُحتسب تحديث الصفحة. لا يطّلع على هذه الأرقام إلا مدير المنصة (المادة 6/1/و من اللائحة العامة لحماية البيانات: مصلحة مشروعة في معرفة مدى استعمال المنصة).": {
  "en": "To know how many people visit the platform, each new opening of the site creates an anonymous record containing only the time of the visit (no IP address, no name, no device identifier). Page reloads are not counted. Only the platform administrator sees these figures (Art. 6(1)(f) GDPR: legitimate interest in knowing how much the platform is used).",
  "fr": "Pour connaître la fréquentation, chaque nouvelle ouverture du site crée un enregistrement anonyme contenant uniquement l'heure de la visite (ni adresse IP, ni nom, ni identifiant d'appareil). Les actualisations de page ne sont pas comptées. Seul l'administrateur de la plateforme voit ces chiffres (art. 6, par. 1, point f du RGPD : intérêt légitime à connaître l'utilisation de la plateforme).",
  "de": "Um die Nutzung zu kennen, wird bei jedem neuen Öffnen der Website ein anonymer Eintrag erstellt, der nur die Uhrzeit des Besuchs enthält (keine IP-Adresse, kein Name, keine Gerätekennung). Neuladen der Seite wird nicht gezählt. Nur der Plattformbetreiber sieht diese Zahlen (Art. 6 Abs. 1 lit. f DSGVO: berechtigtes Interesse an der Kenntnis der Nutzung der Plattform).",
  "tr": "Platformu kaç kişinin ziyaret ettiğini bilmek için sitenin her yeni açılışında yalnızca ziyaret zamanını içeren anonim bir kayıt oluşturulur (IP adresi, ad veya cihaz kimliği yok). Sayfa yenilemeleri sayılmaz. Bu rakamları yalnızca platform yöneticisi görür (GDPR md. 6/1-f: platformun ne kadar kullanıldığını bilmeye yönelik meşru menfaat)."
 },
 "بموافقتك فقط (المادة 25 من قانون TDDDG الألماني) نحفظ في متصفحك رقماً عشوائياً لا يدل عليك، لنعرف عدد الزوار المميزين تقريبياً. يمكنك سحب الموافقة في أي وقت بالزر أدناه، فيُحذف الرقم من متصفحك.": {
  "en": "Only with your consent (§ 25 of the German TDDDG) do we store a random number in your browser that does not identify you, to estimate the number of unique visitors. You can withdraw your consent at any time with the button below, and the number will be deleted from your browser.",
  "fr": "Uniquement avec votre consentement (§ 25 de la loi allemande TDDDG), nous enregistrons dans votre navigateur un nombre aléatoire qui ne vous identifie pas, afin d'estimer le nombre de visiteurs uniques. Vous pouvez retirer votre consentement à tout moment avec le bouton ci-dessous ; le nombre sera alors supprimé de votre navigateur.",
  "de": "Nur mit Ihrer Einwilligung (§ 25 TDDDG) speichern wir in Ihrem Browser eine Zufallszahl, die Sie nicht identifiziert, um die Zahl der einzelnen Besucher ungefähr zu ermitteln. Sie können die Einwilligung jederzeit mit dem Knopf unten widerrufen; die Zahl wird dann aus Ihrem Browser gelöscht.",
  "tr": "Yalnızca rızanızla (Alman TDDDG § 25) tekil ziyaretçi sayısını tahmin etmek için tarayıcınızda sizi tanımlamayan rastgele bir sayı saklarız. Rızanızı istediğiniz zaman aşağıdaki düğmeyle geri çekebilirsiniz; sayı tarayıcınızdan silinir."
 },
 "سحب الموافقة على إحصاء الزوار المميزين": {
  "en": "Withdraw consent to counting unique visitors",
  "fr": "Retirer le consentement au comptage des visiteurs uniques",
  "de": "Einwilligung zur Zählung einzelner Besucher widerrufen",
  "tr": "Tekil ziyaretçi sayımına rızayı geri çek"
 },
 "الموافقة على إحصاء الزوار المميزين": {
  "en": "Consent to counting unique visitors",
  "fr": "Consentir au comptage des visiteurs uniques",
  "de": "In die Zählung einzelner Besucher einwilligen",
  "tr": "Tekil ziyaretçi sayımına rıza ver"
 },
 "صاحب الحساب": {
  "en": "Account holder",
  "fr": "Titulaire du compte",
  "de": "Kontoinhaber",
  "tr": "Hesap sahibi"
 },
 "البنك": {
  "en": "Bank",
  "fr": "Banque",
  "de": "Bank",
  "tr": "Banka"
 },
 "سبب التحويل": {
  "en": "Payment reference",
  "fr": "Motif du virement",
  "de": "Verwendungszweck",
  "tr": "Ödeme açıklaması"
 },
 "ادعم منصة أئمة": {
  "en": "Support Aemmah",
  "fr": "Soutenir Aemmah",
  "de": "Aemmah unterstützen",
  "tr": "Aemmah'yı destekleyin"
 },
 "المنصة مجانية للأئمة والمساجد. الدعم اختياري تماماً، ويساعد على تغطية تكاليف التشغيل والتطوير. جزاكم الله خيراً.": {
  "en": "The platform is free for imams and mosques. Support is entirely optional and helps cover running and development costs. May Allah reward you.",
  "fr": "La plateforme est gratuite pour les imams et les mosquées. Le soutien est entièrement facultatif et aide à couvrir les frais de fonctionnement et de développement. Qu'Allah vous récompense.",
  "de": "Die Plattform ist für Imame und Moscheen kostenlos. Unterstützung ist völlig freiwillig und hilft, Betriebs- und Entwicklungskosten zu decken. Möge Allah Sie belohnen.",
  "tr": "Platform imamlar ve camiler için ücretsizdir. Destek tamamen isteğe bağlıdır ve işletme ile geliştirme masraflarını karşılamaya yardımcı olur. Allah razı olsun."
 },
 "التحويل البنكي": {
  "en": "Bank transfer",
  "fr": "Virement bancaire",
  "de": "Banküberweisung",
  "tr": "Banka havalesi"
 },
 "نسخ {x}": {
  "en": "Copy {x}",
  "fr": "Copier {x}",
  "de": "{x} kopieren",
  "tr": "{x} kopyala"
 },
 "الدعم عبر PayPal": {
  "en": "Support via PayPal",
  "fr": "Soutenir via PayPal",
  "de": "Über PayPal unterstützen",
  "tr": "PayPal ile destekle"
 },
 "1. عن المنصة": {
  "en": "1. About the platform",
  "fr": "1. À propos de la plateforme",
  "de": "1. Über die Plattform",
  "tr": "1. Platform hakkında"
 },
 "منصة أئمة بوابة للتواصل والربط بين الأئمة والقرّاء والمساجد والجمعيات. توضّح هذه الشروط قواعد استخدام المنصة وخدماتها.": {
  "en": "Aemmah is a gateway for contact between imams, reciters, mosques and associations. These terms set out the rules for using the platform and its services.",
  "fr": "Aemmah est un espace de mise en relation entre imams, récitants, mosquées et associations. Les présentes conditions fixent les règles d'utilisation de la plateforme et de ses services.",
  "de": "Aemmah ist ein Portal zur Vermittlung zwischen Imamen, Rezitatoren, Moscheen und Vereinen. Diese Bedingungen regeln die Nutzung der Plattform und ihrer Dienste.",
  "tr": "Aemmah; imamlar, kurralar, camiler ve dernekler arasında iletişim ve buluşma kapısıdır. Bu koşullar platformun ve hizmetlerinin kullanım kurallarını belirler."
 },
 "2. الحساب والبيانات": {
  "en": "2. Account and data",
  "fr": "2. Compte et données",
  "de": "2. Konto und Daten",
  "tr": "2. Hesap ve veriler"
 },
 "يرجى تقديم معلومات صحيحة وتحديثها عند الحاجة، واستخدام الحساب المناسب لصفتك، والمحافظة على أمان وسيلة الدخول. لا يجوز انتحال شخصية شخص أو جهة أخرى.": {
  "en": "Please provide accurate information and keep it up to date, use the account type that matches your role, and keep your sign-in method secure. Impersonating another person or organisation is not allowed.",
  "fr": "Veuillez fournir des informations exactes et les tenir à jour, utiliser le type de compte correspondant à votre rôle et protéger votre moyen de connexion. Il est interdit de se faire passer pour une autre personne ou organisation.",
  "de": "Bitte machen Sie zutreffende Angaben und halten Sie sie aktuell, nutzen Sie die zu Ihrer Rolle passende Kontoart und schützen Sie Ihre Anmeldedaten. Es ist nicht erlaubt, sich als eine andere Person oder Organisation auszugeben.",
  "tr": "Lütfen doğru bilgi verin ve güncel tutun, rolünüze uygun hesap türünü kullanın ve giriş yönteminizin güvenliğini koruyun. Başka bir kişi veya kurum adına hareket etmek yasaktır."
 },
 "3. الاستخدام المقبول": {
  "en": "3. Acceptable use",
  "fr": "3. Utilisation acceptable",
  "de": "3. Zulässige Nutzung",
  "tr": "3. Kabul edilebilir kullanım"
 },
 "يجب احترام المستخدمين والقوانين المعمول بها. لا يجوز نشر محتوى مخالف للقانون أو مضلل أو مسيء، أو إرسال رسائل مزعجة، أو محاولة الوصول غير المصرّح به إلى حسابات الآخرين أو بياناتهم.": {
  "en": "Users and applicable laws must be respected. It is not allowed to publish unlawful, misleading or offensive content, to send spam, or to attempt unauthorised access to other people's accounts or data.",
  "fr": "Les utilisateurs et les lois applicables doivent être respectés. Il est interdit de publier des contenus illégaux, trompeurs ou offensants, d'envoyer des messages indésirables ou de tenter d'accéder sans autorisation aux comptes ou données d'autrui.",
  "de": "Nutzer und geltende Gesetze sind zu respektieren. Untersagt sind rechtswidrige, irreführende oder beleidigende Inhalte, Spam sowie Versuche, unbefugt auf Konten oder Daten anderer zuzugreifen.",
  "tr": "Kullanıcılara ve yürürlükteki yasalara saygı gösterilmelidir. Hukuka aykırı, yanıltıcı veya saldırgan içerik paylaşmak, istenmeyen mesaj göndermek ya da başkalarının hesaplarına veya verilerine yetkisiz erişmeye çalışmak yasaktır."
 },
 "لا تستخدم بيانات التواصل التي تصل إليها إلا للغرض الذي أتيحت من أجله، ولا تنشر معلومات أو وثائق تخص آخرين دون إذن مناسب.": {
  "en": "Use the contact details you obtain only for the purpose for which they were made available, and do not publish information or documents concerning others without appropriate permission.",
  "fr": "N'utilisez les coordonnées obtenues que dans le but pour lequel elles ont été mises à disposition, et ne publiez pas d'informations ou de documents concernant autrui sans autorisation appropriée.",
  "de": "Nutzen Sie erhaltene Kontaktdaten nur für den Zweck, für den sie bereitgestellt wurden, und veröffentlichen Sie keine Informationen oder Dokumente über andere ohne entsprechende Erlaubnis.",
  "tr": "Eriştiğiniz iletişim bilgilerini yalnızca sağlandıkları amaç için kullanın ve başkalarına ait bilgi veya belgeleri uygun izin olmadan yayınlamayın."
 },
 "4. المحتوى والمراجعة": {
  "en": "4. Content and review",
  "fr": "4. Contenu et vérification",
  "de": "4. Inhalte und Prüfung",
  "tr": "4. İçerik ve inceleme"
 },
 "أنت مسؤول عن المعلومات والملفات والرسائل التي ترسلها، وعن امتلاك الحق في مشاركتها. قد تراجع الإدارة الملفات والإعلانات والبلاغات، وقد ترفض المحتوى المخالف أو تزيله أو تتخذ إجراءً مناسباً لحماية المنصة ومستخدميها.": {
  "en": "You are responsible for the information, files and messages you send, and for having the right to share them. The team may review profiles, ads and reports, and may refuse or remove infringing content or take appropriate action to protect the platform and its users.",
  "fr": "Vous êtes responsable des informations, fichiers et messages que vous envoyez et de disposer du droit de les partager. L'équipe peut vérifier les profils, annonces et signalements, refuser ou retirer un contenu contraire aux règles, ou prendre toute mesure appropriée pour protéger la plateforme et ses utilisateurs.",
  "de": "Sie sind für die von Ihnen gesendeten Informationen, Dateien und Nachrichten verantwortlich und dafür, sie teilen zu dürfen. Das Team kann Profile, Anzeigen und Meldungen prüfen, unzulässige Inhalte ablehnen oder entfernen oder geeignete Maßnahmen zum Schutz der Plattform und ihrer Nutzer ergreifen.",
  "tr": "Gönderdiğiniz bilgi, dosya ve mesajlardan ve bunları paylaşma hakkına sahip olmaktan siz sorumlusunuz. Yönetim profilleri, ilanları ve bildirimleri inceleyebilir; kurallara aykırı içeriği reddedebilir, kaldırabilir veya platformu ve kullanıcılarını korumak için uygun önlemi alabilir."
 },
 "5. التواصل والاتفاقات": {
  "en": "5. Contact and agreements",
  "fr": "5. Mises en relation et accords",
  "de": "5. Kontakte und Vereinbarungen",
  "tr": "5. İletişim ve anlaşmalar"
 },
 "المنصة ليست وكالة توظيف أو جهة للهجرة، ولا تصدر التأشيرات أو تتولى إجراءاتها، ولا تضمن الحصول على فرصة أو عقد أو تأشيرة. تقع مسؤولية التحقق من المعلومات والاتفاقات والمتطلبات والإجراءات الرسمية على الأطراف المعنية.": {
  "en": "The platform is not a recruitment agency or an immigration service; it does not issue visas or handle their procedures, and does not guarantee any opportunity, contract or visa. Verifying information, agreements, requirements and official procedures is the responsibility of the parties involved.",
  "fr": "La plateforme n'est ni une agence de recrutement ni un service d'immigration ; elle ne délivre pas de visas, ne s'occupe pas des démarches et ne garantit aucune opportunité, aucun contrat ni aucun visa. La vérification des informations, accords, exigences et démarches officielles incombe aux parties concernées.",
  "de": "Die Plattform ist weder eine Arbeitsvermittlung noch eine Einwanderungsbehörde; sie stellt keine Visa aus, übernimmt keine Verfahren und garantiert weder eine Stelle noch einen Vertrag oder ein Visum. Die Prüfung von Informationen, Vereinbarungen, Anforderungen und behördlichen Verfahren liegt bei den Beteiligten.",
  "tr": "Platform bir iş bulma ajansı veya göç kurumu değildir; vize vermez, işlemlerini yürütmez ve bir fırsat, sözleşme veya vize garantisi vermez. Bilgilerin, anlaşmaların, şartların ve resmî işlemlerin kontrolü ilgili tarafların sorumluluğundadır."
 },
 "6. الخصوصية وحذف الحساب": {
  "en": "6. Privacy and account deletion",
  "fr": "6. Confidentialité et suppression du compte",
  "de": "6. Datenschutz und Kontolöschung",
  "tr": "6. Gizlilik ve hesap silme"
 },
 "توضّح كيفية التعامل مع البيانات وخياراتك بشأنها.": {
  "en": "explains how data is handled and your choices about it.",
  "fr": "explique comment les données sont traitées et vos choix à leur sujet.",
  "de": "erläutert, wie mit Daten umgegangen wird und welche Wahlmöglichkeiten Sie haben.",
  "tr": "verilerin nasıl işlendiğini ve bu konudaki seçeneklerinizi açıklar."
 },
 "يمكنك طلب حذف حسابك وبياناتك من قائمة الحساب أو التواصل مع الإدارة. يختفي ملفك وإعلاناتك العامة عادة خلال ساعة، وقد يستغرق ذلك وقتاً أطول أثناء الأعطال. يُحذف الحساب نهائياً بعد سبعة أيام، ويمكنك استرجاعه قبل ذلك بتسجيل الدخول.": {
  "en": "You can request deletion from the account menu or by contacting the team. Your public profile and ads normally disappear within an hour, but may take longer during outages. The account is permanently deleted after seven days; you can restore it before then by signing in.",
  "fr": "Vous pouvez demander la suppression depuis le menu du compte ou en contactant l'équipe. Votre profil public et vos annonces disparaissent normalement en une heure, mais cela peut prendre plus longtemps en cas de panne. Le compte est supprimé après sept jours ; vous pouvez le restaurer avant en vous connectant.",
  "de": "Sie können die Löschung über das Kontomenü oder beim Team beantragen. Ihr öffentliches Profil und Ihre Anzeigen verschwinden normalerweise innerhalb einer Stunde, bei Störungen kann es länger dauern. Das Konto wird nach sieben Tagen gelöscht und kann bis dahin wiederhergestellt werden.",
  "tr": "Silme isteğini hesap menüsünden veya yönetimle iletişime geçerek yapabilirsiniz. Herkese açık profiliniz ve ilanlarınız normalde bir saat içinde kaybolur, ancak kesintilerde daha uzun sürebilir. Hesap yedi gün sonra silinir; öncesinde geri yükleyebilirsiniz."
 },
 "7. توفر الخدمة والتغييرات": {
  "en": "7. Service availability and changes",
  "fr": "7. Disponibilité du service et modifications",
  "de": "7. Verfügbarkeit und Änderungen",
  "tr": "7. Hizmetin sürekliliği ve değişiklikler"
 },
 "قد تتغير المنصة أو تتوقف بعض خدماتها مؤقتاً للصيانة أو لأسباب خارجة عن السيطرة. قد تُحدّث هذه الشروط عند الحاجة، ويُعرض تاريخ آخر تحديث في أعلى الصفحة، مع مراعاة أي إشعار تقتضيه القوانين المعمول بها.": {
  "en": "The platform may change, or some services may be temporarily unavailable for maintenance or reasons beyond our control. These terms may be updated when needed; the date of the last update is shown at the top of the page, subject to any notice required by applicable law.",
  "fr": "La plateforme peut évoluer ou certains services peuvent être temporairement indisponibles pour maintenance ou pour des raisons indépendantes de notre volonté. Ces conditions peuvent être mises à jour au besoin ; la date de dernière mise à jour figure en haut de la page, sous réserve de toute notification exigée par la loi.",
  "de": "Die Plattform kann sich ändern oder einzelne Dienste können wegen Wartung oder aus Gründen außerhalb unseres Einflusses vorübergehend nicht verfügbar sein. Diese Bedingungen können bei Bedarf aktualisiert werden; das Datum der letzten Änderung steht oben auf der Seite, vorbehaltlich gesetzlich vorgeschriebener Mitteilungen.",
  "tr": "Platform değişebilir veya bazı hizmetler bakım ya da kontrolümüz dışındaki nedenlerle geçici olarak durabilir. Bu koşullar gerektiğinde güncellenebilir; son güncelleme tarihi sayfanın üstünde gösterilir ve yürürlükteki yasaların gerektirdiği bildirimler saklıdır."
 },
 "8. التواصل": {
  "en": "8. Contact",
  "fr": "8. Contact",
  "de": "8. Kontakt",
  "tr": "8. İletişim"
 },
 "للاستفسارات أو الإبلاغ عن مشكلة، استخدم صفحة": {
  "en": "For questions or to report a problem, use the page",
  "fr": "Pour toute question ou pour signaler un problème, utilisez la page",
  "de": "Für Fragen oder um ein Problem zu melden, nutzen Sie die Seite",
  "tr": "Sorular veya bir sorunu bildirmek için şu sayfayı kullanın:"
 },
 "أو البريد الإلكتروني:": {
  "en": "or e-mail:",
  "fr": "ou l'e-mail :",
  "de": "oder die E-Mail-Adresse:",
  "tr": "ya da e-posta:"
 },
 "رسالة إلى الإدارة": {
  "en": "Message to the team",
  "fr": "Message à l'équipe",
  "de": "Nachricht an das Team",
  "tr": "Yönetime mesaj"
 },
 "اقتراح لتحسين المنصة": {
  "en": "Suggestion to improve the platform",
  "fr": "Suggestion d'amélioration",
  "de": "Verbesserungsvorschlag",
  "tr": "Platformu geliştirme önerisi"
 },
 "الإبلاغ عن مشكلة تقنية": {
  "en": "Report a technical problem",
  "fr": "Signaler un problème technique",
  "de": "Technisches Problem melden",
  "tr": "Teknik sorun bildir"
 },
 "[اسم المسؤول عن المنصة أو الجمعية]": {
  "en": "[Name of the person or association responsible for the platform]",
  "fr": "[Nom du responsable de la plateforme ou de l'association]",
  "de": "[Name der verantwortlichen Person oder des Vereins]",
  "tr": "[Platformdan sorumlu kişi veya derneğin adı]"
 },
 "[العنوان البريدي الكامل]": {
  "en": "[Full postal address]",
  "fr": "[Adresse postale complète]",
  "de": "[Vollständige Postanschrift]",
  "tr": "[Tam posta adresi]"
 },
 "أرسلنا رسالة التأكيد من جديد إلى {email}.": {
  "en": "We sent the confirmation e-mail again to {email}.",
  "fr": "Nous avons renvoyé l'e-mail de confirmation à {email}.",
  "de": "Wir haben die Bestätigungs-E-Mail erneut an {email} gesendet.",
  "tr": "Doğrulama e-postasını {email} adresine yeniden gönderdik."
 },
 "لم يُؤكَّد البريد بعد. افتح رابط التأكيد في الرسالة ثم أعد المحاولة.": {
  "en": "The e-mail is not confirmed yet. Open the confirmation link in the message, then try again.",
  "fr": "L'e-mail n'est pas encore confirmé. Ouvrez le lien de confirmation dans le message, puis réessayez.",
  "de": "Die E-Mail ist noch nicht bestätigt. Öffnen Sie den Bestätigungslink in der Nachricht und versuchen Sie es erneut.",
  "tr": "E-posta henüz doğrulanmadı. Mesajdaki doğrulama bağlantısını açıp tekrar deneyin."
 },
 "أكِّد بريد الإدارة": {
  "en": "Confirm the admin e-mail",
  "fr": "Confirmez l'e-mail d'administration",
  "de": "Admin-E-Mail bestätigen",
  "tr": "Yönetim e-postasını doğrulayın"
 },
 "هذا حساب الإدارة ({email}). يصبح حساب مدير بعد تأكيد البريد: افتح الرسالة التي أرسلناها إلى هذا البريد واضغط رابط التأكيد (تفقّد أيضاً البريد غير المرغوب فيه)، ثم اضغط «أكّدتُ بريدي».": {
  "en": "This is the admin account ({email}). It becomes an administrator once the e-mail is confirmed: open the message we sent to this address and click the confirmation link (also check the spam folder), then press «I confirmed my e-mail».",
  "fr": "Ceci est le compte d'administration ({email}). Il devient administrateur une fois l'e-mail confirmé : ouvrez le message envoyé à cette adresse et cliquez sur le lien de confirmation (vérifiez aussi les spams), puis appuyez sur « J'ai confirmé mon e-mail ».",
  "de": "Dies ist das Admin-Konto ({email}). Es wird zum Administrator, sobald die E-Mail bestätigt ist: Öffnen Sie die an diese Adresse gesendete Nachricht und klicken Sie auf den Bestätigungslink (auch im Spam-Ordner nachsehen), dann tippen Sie auf „Ich habe meine E-Mail bestätigt“.",
  "tr": "Bu yönetim hesabıdır ({email}). E-posta doğrulandığında yönetici olur: bu adrese gönderdiğimiz mesajı açıp doğrulama bağlantısına tıklayın (gereksiz klasörüne de bakın), ardından «E-postamı doğruladım»a basın."
 },
 "أكّدتُ بريدي": {
  "en": "I confirmed my e-mail",
  "fr": "J'ai confirmé mon e-mail",
  "de": "Ich habe meine E-Mail bestätigt",
  "tr": "E-postamı doğruladım"
 },
 "إرسال رسالة التأكيد من جديد": {
  "en": "Send the confirmation e-mail again",
  "fr": "Renvoyer l'e-mail de confirmation",
  "de": "Bestätigungs-E-Mail erneut senden",
  "tr": "Doğrulama e-postasını yeniden gönder"
 },
 "تسجيل الخروج": {
  "en": "Sign out",
  "fr": "Se déconnecter",
  "de": "Abmelden",
  "tr": "Çıkış yap"
 },
 "الدولة (المفتاح الدولي)": {
  "en": "Country (dialling code)",
  "fr": "Pays (indicatif)",
  "de": "Land (Vorwahl)",
  "tr": "Ülke (alan kodu)"
 },
 "اختر دولة رقم الهاتف (المفتاح الدولي) ثم اكتب رقمك دون الصفر في أوله.": {
  "en": "Choose the country of your phone number (dialling code), then type your number without the leading zero.",
  "fr": "Choisissez le pays de votre numéro (indicatif), puis saisissez votre numéro sans le zéro initial.",
  "de": "Wählen Sie das Land Ihrer Telefonnummer (Vorwahl) und geben Sie dann Ihre Nummer ohne die führende Null ein.",
  "tr": "Telefon numaranızın ülkesini (alan kodu) seçin, ardından numaranızı baştaki sıfır olmadan yazın."
 },
 "رقم الواتساب غير صحيح: اختر دولته ثم اكتب الرقم.": {
  "en": "Invalid WhatsApp number: choose its country, then type the number.",
  "fr": "Numéro WhatsApp invalide : choisissez son pays puis saisissez le numéro.",
  "de": "Ungültige WhatsApp-Nummer: Land wählen und dann die Nummer eingeben.",
  "tr": "WhatsApp numarası geçersiz: ülkesini seçip numarayı yazın."
 },
 "مراسلة الإدارة": {
  "en": "Contact the team",
  "fr": "Contacter l'équipe",
  "de": "Team kontaktieren",
  "tr": "Yönetime yaz"
 },
 "إدارة المنصة في خدمتك": {
  "en": "The Aemmah team is here for you",
  "fr": "L'équipe Aemmah est à votre écoute",
  "de": "Das Aemmah-Team ist für Sie da",
  "tr": "Aemmah yönetimi hizmetinizde"
 },
 "لديك اقتراح أو استفسار أو واجهتك مشكلة؟ راسل إدارة منصة أئمة مباشرة من هنا، ويصلك الرد في علبة رسائلك.": {
  "en": "Have a suggestion or a question, or ran into a problem? Write to the Aemmah team directly from here; the reply arrives in your inbox.",
  "fr": "Une suggestion, une question ou un problème ? Écrivez directement à l'équipe Aemmah d'ici ; la réponse arrive dans votre messagerie.",
  "de": "Haben Sie einen Vorschlag, eine Frage oder ein Problem? Schreiben Sie dem Aemmah-Team direkt von hier; die Antwort kommt in Ihr Postfach.",
  "tr": "Bir öneriniz, sorunuz ya da yaşadığınız bir sorun mu var? Buradan doğrudan Aemmah yönetimine yazın; yanıt mesaj kutunuza gelir."
 },
 "إخفاء هذا التنبيه": {
  "en": "Hide this notice",
  "fr": "Masquer ce message",
  "de": "Hinweis ausblenden",
  "tr": "Bu uyarıyı gizle"
 },
 "عيّنة تلاوة": {
  "en": "Recitation sample",
  "fr": "Extrait de récitation",
  "de": "Rezitationsprobe",
  "tr": "Kıraat örneği"
 },
 "{n} إمام": {
  "en": "{n} imams",
  "fr": "{n} imams",
  "de": "{n} Imame",
  "tr": "{n} imam"
 },
 "بطاقات صغيرة": {
  "en": "Small cards",
  "fr": "Petites cartes",
  "de": "Kleine Karten",
  "tr": "Küçük kartlar"
 },
 "بطاقات كبيرة": {
  "en": "Large cards",
  "fr": "Grandes cartes",
  "de": "Große Karten",
  "tr": "Büyük kartlar"
 },
 "طريقة العرض": {
  "en": "View",
  "fr": "Affichage",
  "de": "Ansicht",
  "tr": "Görünüm"
 },
 "أرقام الأئمة لا تراها إلا المساجد الموثقة.": {
  "en": "Imams' numbers are seen only by verified mosques.",
  "fr": "Les numéros des imams ne sont visibles que par les mosquées vérifiées.",
  "de": "Die Nummern der Imame sehen nur geprüfte Moscheen.",
  "tr": "İmamların numaralarını yalnızca doğrulanmış camiler görür."
 },
 "أسّس منصة أئمة الشيخ هشام اجحيلل (Hicham Jhilal)، إمام وقارئ للقرآن الكريم، أمّ المصلين في صلاة التراويح في مساجد بأوروبا، منها مسجد عمر بن الخطاب في دوسلدورف بألمانيا.": {
  "en": "Aemmah was founded by Sheikh Hicham Jhilal, an imam and Quran reciter who has led the Tarawih prayer in mosques in Europe, among them the Omar ibn al-Khattab Mosque in Düsseldorf, Germany.",
  "fr": "Aemmah a été fondée par Cheikh Hicham Jhilal, imam et récitant du Coran, qui a dirigé la prière de Tarawih dans des mosquées en Europe, dont la mosquée Omar ibn al-Khattab à Düsseldorf, en Allemagne.",
  "de": "Aemmah wurde von Scheich Hicham Jhilal gegründet, einem Imam und Koranrezitator, der in Moscheen in Europa das Tarawih-Gebet geleitet hat, darunter in der Omar-ibn-al-Khattab-Moschee in Düsseldorf.",
  "tr": "Aemmah, Avrupa'daki camilerde — aralarında Almanya Düsseldorf'taki Ömer bin Hattab Camii de olmak üzere — Teravih namazı kıldırmış imam ve Kur'an kurrası Şeyh Hicham Jhilal tarafından kuruldu."
 },
 "التسجيل ونشر الملفات والإعلانات مجاني للأئمة والمساجد.": {
  "en": "Registering and publishing profiles and ads is free for imams and mosques.",
  "fr": "L'inscription et la publication des profils et annonces sont gratuites pour les imams et les mosquées.",
  "de": "Registrierung und Veröffentlichung von Profilen und Anzeigen sind für Imame und Moscheen kostenlos.",
  "tr": "Kayıt olmak, profil ve ilan yayınlamak imamlar ve camiler için ücretsizdir."
 },
 "المنصة ليست وكالة توظيف ولا جهة هجرة، وإنما بوابة تواصل بين الأئمة والمساجد.": {
  "en": "The platform is neither a recruitment agency nor an immigration service, but a gateway for contact between imams and mosques.",
  "fr": "La plateforme n'est ni une agence de recrutement ni un service d'immigration, mais un lieu de mise en relation entre imams et mosquées.",
  "de": "Die Plattform ist weder Arbeitsvermittlung noch Einwanderungsbehörde, sondern ein Ort der Begegnung zwischen Imamen und Moscheen.",
  "tr": "Platform bir iş bulma ajansı ya da göç kurumu değil, imamlar ile camiler arasında bir iletişim kapısıdır."
 },
 "خصوصية الأرقام": {
  "en": "Private numbers",
  "fr": "Numéros protégés",
  "de": "Geschützte Nummern",
  "tr": "Numaralar gizli"
 },
 "رأيتُ عن قرب كيف تبحث المساجد والجمعيات في أوروبا كل عام عن إمام مؤهل، خاصة لصلاة التراويح في رمضان، فلا تجد طريقاً واضحاً إليه إلا المعارف والرسائل المتفرقة. ورأيت في المقابل أئمة وقرّاء متقنين لا يعرفون أي المساجد تحتاج إليهم، ولا ما شروطها، ولا كيف يصلون إليها.": {
  "en": "I saw up close how mosques and associations in Europe look every year for a qualified imam, especially for the Tarawih prayer in Ramadan, with no clear way to find one other than personal contacts and scattered messages. And I saw skilled imams and reciters who did not know which mosques needed them, what their requirements were, or how to reach them.",
  "fr": "J'ai vu de près comment les mosquées et associations en Europe cherchent chaque année un imam qualifié, surtout pour la prière de Tarawih pendant le Ramadan, sans autre moyen que les connaissances et des messages épars. Et j'ai vu des imams et récitants compétents qui ne savaient pas quelles mosquées avaient besoin d'eux, quelles étaient leurs conditions, ni comment les joindre.",
  "de": "Ich habe aus nächster Nähe erlebt, wie Moscheen und Vereine in Europa jedes Jahr einen qualifizierten Imam suchen, besonders für das Tarawih-Gebet im Ramadan – ohne klaren Weg außer Bekanntschaften und verstreuten Nachrichten. Und ich habe fähige Imame und Rezitatoren gesehen, die nicht wussten, welche Moscheen sie brauchen, welche Anforderungen diese haben und wie sie sie erreichen.",
  "tr": "Avrupa'daki cami ve derneklerin her yıl, özellikle Ramazan'da Teravih için ehil bir imamı nasıl aradığını, tanıdıklar ve dağınık mesajlardan başka açık bir yol bulamadığını yakından gördüm. Öte yandan hangi camilerin kendilerine ihtiyaç duyduğunu, şartlarının ne olduğunu ve onlara nasıl ulaşacaklarını bilmeyen yetkin imam ve kurraları da gördüm."
 },
 "فأنشأت منصة أئمة لتجمع الطرفين في مكان واحد: يعرض الإمام سيرته وتلاوته ومؤهلاته بوضوح، وينشر المسجد احتياجه وشروطه، ويتواصلان مباشرة بثقة واحترام، ومجاناً.": {
  "en": "So I created Aemmah to bring both sides together in one place: the imam presents his CV, recitation and qualifications clearly, the mosque publishes its needs and requirements, and they get in touch directly, with trust and respect, free of charge.",
  "fr": "J'ai donc créé Aemmah pour réunir les deux en un seul lieu : l'imam présente clairement son CV, sa récitation et ses qualifications, la mosquée publie ses besoins et ses conditions, et ils se contactent directement, en confiance, avec respect et gratuitement.",
  "de": "Deshalb habe ich Aemmah gegründet, um beide Seiten an einem Ort zusammenzubringen: Der Imam stellt Lebenslauf, Rezitation und Qualifikationen klar vor, die Moschee veröffentlicht Bedarf und Anforderungen, und beide kommen direkt in Kontakt – mit Vertrauen, Respekt und kostenlos.",
  "tr": "Bu yüzden iki tarafı tek bir yerde buluşturmak için Aemmah'yı kurdum: İmam özgeçmişini, kıraatini ve niteliklerini açıkça sunar, cami ihtiyacını ve şartlarını yayınlar; güven ve saygıyla, ücretsiz olarak doğrudan iletişime geçerler."
 },
 "لا توجد آراء منشورة بعد. كن أول من يكتب رأيه.": {
  "en": "No opinions published yet. Be the first to share yours.",
  "fr": "Aucun avis publié pour l'instant. Soyez le premier à donner le vôtre.",
  "de": "Noch keine Meinungen veröffentlicht. Schreiben Sie als Erster Ihre Meinung.",
  "tr": "Henüz yayınlanmış görüş yok. Görüşünü ilk yazan siz olun."
 },
 "لا يظهر ملف ولا إعلان للعموم قبل أن تراجعه الإدارة.": {
  "en": "No profile or ad is public before the team reviews it.",
  "fr": "Aucun profil ni annonce n'est public avant vérification par l'équipe.",
  "de": "Kein Profil und keine Anzeige wird vor der Prüfung durch das Team öffentlich.",
  "tr": "Hiçbir profil veya ilan yönetim incelemeden yayınlanmaz."
 },
 "لديك فكرة أو ملاحظة تحسّن المنصة؟ يسعدنا أن نسمع منك.": {
  "en": "Have an idea or a remark to improve the platform? We'd be glad to hear from you.",
  "fr": "Une idée ou une remarque pour améliorer la plateforme ? Nous serons ravis de vous lire.",
  "de": "Haben Sie eine Idee oder Anmerkung zur Verbesserung der Plattform? Wir freuen uns, von Ihnen zu hören.",
  "tr": "Platformu geliştirecek bir fikriniz veya notunuz mu var? Sizden duymaktan memnuniyet duyarız."
 },
 "لماذا أنشأت هذه المنصة؟": {
  "en": "Why I created this platform",
  "fr": "Pourquoi j'ai créé cette plateforme",
  "de": "Warum ich diese Plattform gegründet habe",
  "tr": "Bu platformu neden kurdum?"
 },
 "مؤسس المنصة": {
  "en": "The founder",
  "fr": "Le fondateur",
  "de": "Der Gründer",
  "tr": "Kurucu"
 },
 "ماذا قالوا عن منصة أئمة": {
  "en": "What people say about Aemmah",
  "fr": "Ce que disent les utilisateurs d'Aemmah",
  "de": "Was andere über Aemmah sagen",
  "tr": "Aemmah hakkında ne dediler?"
 },
 "مبادئ المنصة": {
  "en": "Our principles",
  "fr": "Nos principes",
  "de": "Unsere Grundsätze",
  "tr": "İlkelerimiz"
 },
 "مجانية": {
  "en": "Free",
  "fr": "Gratuite",
  "de": "Kostenlos",
  "tr": "Ücretsiz"
 },
 "مراجعة قبل النشر": {
  "en": "Reviewed before publishing",
  "fr": "Vérifié avant publication",
  "de": "Prüfung vor Veröffentlichung",
  "tr": "Yayından önce inceleme"
 },
 "مساحة يتبادل فيها الأئمة الخطب والدروس والتجارب.": {
  "en": "A space where imams share sermons, lessons and experience.",
  "fr": "Un espace où les imams partagent sermons, cours et expériences.",
  "de": "Ein Raum, in dem Imame Predigten, Unterricht und Erfahrungen teilen.",
  "tr": "İmamların hutbe, ders ve tecrübe paylaştığı bir alan."
 },
 "ملتقى للأئمة": {
  "en": "An imams' forum",
  "fr": "Un forum des imams",
  "de": "Ein Forum für Imame",
  "tr": "İmamlar forumu"
 },
 "من نحن": {
  "en": "About us",
  "fr": "Qui sommes-nous",
  "de": "Über uns",
  "tr": "Hakkımızda"
 },
 "منصة أئمة: جسر بين الأئمة والمساجد": {
  "en": "Aemmah: a bridge between imams and mosques",
  "fr": "Aemmah : un pont entre imams et mosquées",
  "de": "Aemmah: eine Brücke zwischen Imamen und Moscheen",
  "tr": "Aemmah: imamlar ile camiler arasında bir köprü"
 },
 "أضف رأيك في المنصة": {
  "en": "Share your opinion of the platform",
  "fr": "Donnez votre avis sur la plateforme",
  "de": "Ihre Meinung zur Plattform",
  "tr": "Platform hakkındaki görüşünüzü yazın"
 },
 "إرسال الرأي": {
  "en": "Send",
  "fr": "Envoyer",
  "de": "Senden",
  "tr": "Gönder"
 },
 "إرسال رأي آخر": {
  "en": "Send another opinion",
  "fr": "Envoyer un autre avis",
  "de": "Weitere Meinung senden",
  "tr": "Başka bir görüş gönder"
 },
 "اكتب اسمك.": {
  "en": "Enter your name.",
  "fr": "Indiquez votre nom.",
  "de": "Geben Sie Ihren Namen ein.",
  "tr": "Adınızı yazın."
 },
 "اكتب رأيك في {n} حرفاً على الأقل.": {
  "en": "Write at least {n} characters.",
  "fr": "Écrivez au moins {n} caractères.",
  "de": "Schreiben Sie mindestens {n} Zeichen.",
  "tr": "En az {n} karakter yazın."
 },
 "الاسم *": {
  "en": "Name *",
  "fr": "Nom *",
  "de": "Name *",
  "tr": "Ad *"
 },
 "المدينة أو البلد (اختياري)": {
  "en": "City or country (optional)",
  "fr": "Ville ou pays (facultatif)",
  "de": "Stadt oder Land (optional)",
  "tr": "Şehir veya ülke (isteğe bağlı)"
 },
 "تعذر الإرسال. حاول مرة أخرى.": {
  "en": "Could not send. Please try again.",
  "fr": "Impossible d'envoyer. Réessayez.",
  "de": "Senden fehlgeschlagen. Bitte erneut versuchen.",
  "tr": "Gönderilemedi. Tekrar deneyin."
 },
 "جزاك الله خيراً، وصل رأيك.": {
  "en": "Thank you, your opinion has been received.",
  "fr": "Merci, votre avis a bien été reçu.",
  "de": "Danke, Ihre Meinung ist angekommen.",
  "tr": "Teşekkürler, görüşünüz bize ulaştı."
 },
 "رأيك *": {
  "en": "Your opinion *",
  "fr": "Votre avis *",
  "de": "Ihre Meinung *",
  "tr": "Görüşünüz *"
 },
 "سيظهر رأيك على المنصة بعد أن تراجعه الإدارة وتوافق عليه.": {
  "en": "It will appear on the platform once the team has reviewed and approved it.",
  "fr": "Il apparaîtra sur la plateforme après vérification et validation par l'équipe.",
  "de": "Sie erscheint auf der Plattform, sobald das Team sie geprüft und freigegeben hat.",
  "tr": "Yönetim inceleyip onayladıktan sonra platformda görünecek."
 },
 "كل الآراء — وأضف رأيك": {
  "en": "All opinions — add yours",
  "fr": "Tous les avis — ajoutez le vôtre",
  "de": "Alle Meinungen – und Ihre eigene",
  "tr": "Tüm görüşler — sizinkini ekleyin"
 },
 "لا يُنشر أي رأي إلا بعد موافقة الإدارة.": {
  "en": "No opinion is published without the team's approval.",
  "fr": "Aucun avis n'est publié sans l'accord de l'équipe.",
  "de": "Keine Meinung wird ohne Freigabe des Teams veröffentlicht.",
  "tr": "Hiçbir görüş yönetim onayı olmadan yayınlanmaz."
 },
 "ما الذي أعجبك في المنصة؟ وكيف أفادتك؟": {
  "en": "What did you like about the platform? How did it help you?",
  "fr": "Qu'avez-vous aimé sur la plateforme ? En quoi vous a-t-elle aidé ?",
  "de": "Was hat Ihnen an der Plattform gefallen? Wie hat sie Ihnen geholfen?",
  "tr": "Platformda neyi beğendiniz? Size nasıl faydası oldu?"
 },
 "إمام / قارئ": {
  "en": "Imam / reciter",
  "fr": "Imam / récitant",
  "de": "Imam / Rezitator",
  "tr": "İmam / kurra"
 },
 "مسجد / جمعية": {
  "en": "Mosque / association",
  "fr": "Mosquée / association",
  "de": "Moschee / Verein",
  "tr": "Cami / dernek"
 },
 "من نحن | منصة أئمة": {
  "en": "About us | Aemmah",
  "fr": "Qui sommes-nous | Aemmah",
  "de": "Über uns | Aemmah",
  "tr": "Hakkımızda | Aemmah"
 },
 "اقرأ آراء الأئمة والمساجد والزوار، وأضف رأيك.": {
  "en": "Read what imams, mosques and visitors say, and add yours.",
  "fr": "Lisez les avis des imams, des mosquées et des visiteurs, et ajoutez le vôtre.",
  "de": "Lesen Sie die Meinungen von Imamen, Moscheen und Besuchern – und schreiben Sie Ihre eigene.",
  "tr": "İmamların, camilerin ve ziyaretçilerin görüşlerini okuyun, sizinkini ekleyin."
 },
 "الآراء": {
  "en": "Opinions",
  "fr": "Avis",
  "de": "Meinungen",
  "tr": "Görüşler"
 },
 "ماذا قالوا عن المنصة": {
  "en": "What people say",
  "fr": "Ce qu'ils en disent",
  "de": "Was andere sagen",
  "tr": "Ne dediler?"
 },
 "آراء الأئمة والمساجد والزوار في المنصة.": {
  "en": "What imams, mosques and visitors think of the platform.",
  "fr": "Les avis des imams, des mosquées et des visiteurs sur la plateforme.",
  "de": "Was Imame, Moscheen und Besucher über die Plattform denken.",
  "tr": "İmamların, camilerin ve ziyaretçilerin platform hakkındaki görüşleri."
 },
 "آراء مختارة": {
  "en": "Featured opinions",
  "fr": "Avis sélectionnés",
  "de": "Ausgewählte Meinungen",
  "tr": "Seçilmiş görüşler"
 },
 "أجب عن سؤال واحد على الأقل ({n} أحرف أو أكثر).": {
  "en": "Answer at least one question ({n} characters or more).",
  "fr": "Répondez à au moins une question ({n} caractères ou plus).",
  "de": "Beantworten Sie mindestens eine Frage ({n} Zeichen oder mehr).",
  "tr": "En az bir soruyu yanıtlayın ({n} karakter veya daha fazla)."
 },
 "أجب عن سؤال واحد على الأقل:": {
  "en": "Answer at least one question:",
  "fr": "Répondez à au moins une question :",
  "de": "Beantworten Sie mindestens eine Frage:",
  "tr": "En az bir soruyu yanıtlayın:"
 },
 "أضف رأيك": {
  "en": "Add your opinion",
  "fr": "Donnez votre avis",
  "de": "Ihre Meinung",
  "tr": "Görüşünüzü ekleyin"
 },
 "المسمّى الوظيفي أو تعريف قصير بنفسك": {
  "en": "Job title or a short introduction",
  "fr": "Fonction ou courte présentation",
  "de": "Berufsbezeichnung oder kurze Vorstellung",
  "tr": "Unvan veya kısa tanıtım"
 },
 "رأي مختار": {
  "en": "Featured",
  "fr": "Sélectionné",
  "de": "Ausgewählt",
  "tr": "Seçilmiş"
 },
 "كل الآراء": {
  "en": "All opinions",
  "fr": "Tous les avis",
  "de": "Alle Meinungen",
  "tr": "Tüm görüşler"
 },
 "كل الآراء ({n}) — وأضف رأيك": {
  "en": "All opinions ({n}) — add yours",
  "fr": "Tous les avis ({n}) — ajoutez le vôtre",
  "de": "Alle Meinungen ({n}) – und Ihre eigene",
  "tr": "Tüm görüşler ({n}) — sizinkini ekleyin"
 },
 "مثال: إمام وخطيب مسجد النور بليون": {
  "en": "e.g. Imam and preacher at An-Nur Mosque, Lyon",
  "fr": "ex. Imam et prédicateur à la mosquée An-Nour, Lyon",
  "de": "z. B. Imam und Prediger der An-Nur-Moschee, Lyon",
  "tr": "ör. Lyon Nur Camii imam-hatibi"
 },
 "ما رأيك في فكرة المنصة؟": {
  "en": "What do you think of the idea of the platform?",
  "fr": "Que pensez-vous de l'idée de la plateforme ?",
  "de": "Was halten Sie von der Idee der Plattform?",
  "tr": "Platformun fikri hakkında ne düşünüyorsunuz?"
 },
 "هل تراها نافعة للأئمة والمساجد؟ ولماذا؟": {
  "en": "Do you find it useful for imams and mosques? Why?",
  "fr": "La trouvez-vous utile pour les imams et les mosquées ? Pourquoi ?",
  "de": "Finden Sie sie nützlich für Imame und Moscheen? Warum?",
  "tr": "İmamlar ve camiler için faydalı buluyor musunuz? Neden?"
 },
 "ما رأيك في تصميمها ومحتواها؟": {
  "en": "What do you think of its design and content?",
  "fr": "Que pensez-vous de son design et de son contenu ?",
  "de": "Was halten Sie von Gestaltung und Inhalt?",
  "tr": "Tasarımı ve içeriği hakkında ne düşünüyorsunuz?"
 },
 "الشكل، سهولة الاستعمال، المعلومات المعروضة…": {
  "en": "Look, ease of use, the information shown…",
  "fr": "Apparence, facilité d'utilisation, informations affichées…",
  "de": "Aussehen, Bedienbarkeit, angezeigte Informationen…",
  "tr": "Görünüm, kullanım kolaylığı, gösterilen bilgiler…"
 },
 "ما اقتراحاتك لتطويرها؟": {
  "en": "What are your suggestions to improve it?",
  "fr": "Quelles sont vos suggestions pour l'améliorer ?",
  "de": "Welche Vorschläge haben Sie zur Weiterentwicklung?",
  "tr": "Geliştirilmesi için önerileriniz neler?"
 },
 "ما الذي تتمنى أن نضيفه أو نحسّنه؟": {
  "en": "What would you like us to add or improve?",
  "fr": "Qu'aimeriez-vous que nous ajoutions ou améliorions ?",
  "de": "Was sollen wir hinzufügen oder verbessern?",
  "tr": "Neyi eklememizi veya iyileştirmemizi istersiniz?"
 },
 "ماذا قالوا عن منصة أئمة | منصة أئمة": {
  "en": "What people say | Aemmah",
  "fr": "Ce qu'ils en disent | Aemmah",
  "de": "Was andere sagen | Aemmah",
  "tr": "Ne dediler? | Aemmah"
 },
 "أسّس منصة أئمة الشيخ هشام اجحيلل (Hicham Jhilal)، إمام وخطيب ومدرّس للقرآن الكريم، يعيش في ألمانيا ويؤمّ الناس في مساجدها منذ سنة 2018.": {
  "en": "Aemmah was founded by Sheikh Hicham Jhilal, an imam, preacher and Quran teacher who lives in Germany and has led prayers in its mosques since 2018.",
  "fr": "Aemmah a été fondée par Cheikh Hicham Jhilal, imam, prédicateur et enseignant du Coran, qui vit en Allemagne et y dirige la prière dans des mosquées depuis 2018.",
  "de": "Aemmah wurde von Scheich Hicham Jhilal gegründet, Imam, Prediger und Koranlehrer, der in Deutschland lebt und seit 2018 in deutschen Moscheen als Vorbeter tätig ist.",
  "tr": "Aemmah, Almanya'da yaşayan ve 2018'den beri oradaki camilerde imamlık yapan imam, hatip ve Kur'an hocası Şeyh Hicham Jhilal tarafından kuruldu."
 },
 "القرآن والعلم": {
  "en": "Quran and learning",
  "fr": "Coran et études",
  "de": "Koran und Ausbildung",
  "tr": "Kur'an ve ilim"
 },
 "التجربة": {
  "en": "Experience",
  "fr": "Expérience",
  "de": "Erfahrung",
  "tr": "Tecrübe"
 },
 "حافظ لكتاب الله برواية ورش عن نافع ورواية حفص عن عاصم، بالسند المتصل.": {
  "en": "Has memorised the Quran in the Warsh (from Nafi') and Hafs (from 'Asim) riwayas, with an unbroken chain of transmission (sanad).",
  "fr": "A mémorisé le Coran selon les lectures Warsh (d'après Nâfi') et Hafs (d'après 'Âsim), avec une chaîne de transmission ininterrompue (sanad).",
  "de": "Hat den Koran in den Lesarten Warsch (nach Nafi') und Hafs (nach 'Asim) mit lückenloser Überlieferungskette (Sanad) auswendig gelernt.",
  "tr": "Kur'an'ı Verş (Nâfi') ve Hafs (Âsım) rivayetleriyle, kesintisiz senetle hıfzetti."
 },
 "حاصل على إجازة في الشريعة وأصول الدين.": {
  "en": "Holds a degree in Sharia and the fundamentals of religion (Usul al-Din).",
  "fr": "Titulaire d'une licence en charia et fondements de la religion (Usul al-Din).",
  "de": "Abschluss in Scharia und Grundlagen der Religion (Usul ad-Din).",
  "tr": "Şeriat ve Usûlüddin alanında lisans sahibi."
 },
 "درس الفقه الإسلامي بالمعهد الأوروبي للعلوم الإنسانية بباريس (تخرّج سنة 2021)، وقبل ذلك بكلية الشريعة بفاس ومعهد الفتح بمكناس ومعهد الإمام الهبطي بتاونات.": {
  "en": "Studied Islamic law at the European Institute of Human Sciences in Paris (graduated 2021), and before that at the Faculty of Sharia in Fes, the Al-Fath Institute in Meknes and the Imam Habti Institute in Taounat.",
  "fr": "A étudié le droit musulman à l'Institut européen des sciences humaines de Paris (diplômé en 2021), et auparavant à la Faculté de charia de Fès, à l'Institut Al-Fath de Meknès et à l'Institut Imam Habti de Taounate.",
  "de": "Studierte islamisches Recht am Europäischen Institut für Humanwissenschaften in Paris (Abschluss 2021), zuvor an der Scharia-Fakultät in Fès, am Institut Al-Fath in Meknès und am Institut Imam Habti in Taounat.",
  "tr": "İslam hukukunu Paris'teki Avrupa İnsan Bilimleri Enstitüsü'nde okudu (2021'de mezun oldu); daha önce Fes Şeriat Fakültesi'nde, Meknes'teki el-Feth Enstitüsü'nde ve Taounat'taki İmam Habtî Enstitüsü'nde öğrenim gördü."
 },
 "حاصل على شهادة من جامعة مونستر الألمانية.": {
  "en": "Holds a certificate from the University of Münster, Germany.",
  "fr": "Titulaire d'un certificat de l'Université de Münster (Allemagne).",
  "de": "Hat ein Zertifikat der Universität Münster.",
  "tr": "Almanya'daki Münster Üniversitesi'nden sertifika sahibi."
 },
 "نال جائزة في تلاوة القرآن الكريم بالإمارات (2017)، وجائزة في الخطابة والوعظ بالمغرب (2011).": {
  "en": "Received an award for Quran recitation in the UAE (2017) and an award for preaching and lecturing in Morocco (2011).",
  "fr": "A reçu un prix de récitation du Coran aux Émirats (2017) et un prix de prédication au Maroc (2011).",
  "de": "Auszeichnung für Koranrezitation in den VAE (2017) und für Predigt und Vortrag in Marokko (2011).",
  "tr": "BAE'de Kur'an tilaveti ödülü (2017) ve Fas'ta hitabet ve vaaz ödülü (2011) aldı."
 },
 "في ألمانيا منذ 2018: إمام وخطيب ومدرّس في الجمعية الإسلامية المغربية بدوسلدورف، وأمّ الناس في عدة مساجد بولاية شمال الراين وستفاليا (NRW)، منها صلاة التراويح في مسجد عمر بن الخطاب بدوسلدورف.": {
  "en": "In Germany since 2018: imam, preacher and teacher at the Moroccan-Islamic mosque community in Düsseldorf, and has led prayers in several mosques in North Rhine-Westphalia (NRW), including the Tarawih prayer at the Omar ibn al-Khattab Mosque in Düsseldorf.",
  "fr": "En Allemagne depuis 2018 : imam, prédicateur et enseignant à la communauté de la mosquée marocaine-islamique de Düsseldorf ; il a dirigé la prière dans plusieurs mosquées de Rhénanie-du-Nord-Westphalie (NRW), dont la prière de Tarawih à la mosquée Omar ibn al-Khattab de Düsseldorf.",
  "de": "In Deutschland seit 2018: Imam, Prediger und Lehrkraft in der Marokkanisch-Islamischen Moscheegemeinde in Düsseldorf; Vorbeter in mehreren Moscheen in Nordrhein-Westfalen, darunter beim Tarawih-Gebet in der Omar-ibn-al-Khattab-Moschee in Düsseldorf.",
  "tr": "2018'den beri Almanya'da: Düsseldorf'taki Fas-İslam cami cemaatinde imam, hatip ve öğretmen; Kuzey Ren-Vestfalya'da (NRW) birçok camide, aralarında Düsseldorf Ömer bin Hattab Camii'nde Teravih olmak üzere imamlık yaptı."
 },
 "في الإمارات (2013–2018): إمام وخطيب ومحاضر في مساجد مدينة العين، تابعاً للجهة الرسمية للشؤون الإسلامية، وأشرف على دورات في تلاوة القرآن للأئمة والخطباء.": {
  "en": "In the UAE (2013–2018): imam, preacher and lecturer in mosques of Al Ain for the official authority for Islamic affairs, where he also ran Quran-recitation workshops for imams and preachers.",
  "fr": "Aux Émirats (2013–2018) : imam, prédicateur et conférencier dans des mosquées d'Al-Aïn pour l'autorité officielle des affaires islamiques, où il a aussi animé des ateliers de récitation du Coran pour imams et prédicateurs.",
  "de": "In den VAE (2013–2018): Imam, Prediger und Dozent in Moscheen in Al-Ain für die staatliche Einrichtung für religiöse Angelegenheiten; leitete dort auch Workshops zur Koranrezitation für Imame und Prediger.",
  "tr": "BAE'de (2013–2018): resmî din işleri kurumu bünyesinde El-Ayn camilerinde imam, hatip ve vaiz; imam ve hatiplere yönelik kıraat atölyeleri de yürüttü."
 },
 "في المغرب (2006–2009): أستاذ لتلاوة القرآن الكريم والخط العربي بمعهد الإمام الهبطي بتاونات.": {
  "en": "In Morocco (2006–2009): teacher of Quran recitation and Arabic calligraphy at the Imam Habti Institute in Taounat.",
  "fr": "Au Maroc (2006–2009) : enseignant de récitation du Coran et de calligraphie arabe à l'Institut Imam Habti de Taounate.",
  "de": "In Marokko (2006–2009): Lehrer für Koranrezitation und arabische Kalligrafie am Institut Imam Habti in Taounat.",
  "tr": "Fas'ta (2006–2009): Taounat'taki İmam Habtî Enstitüsü'nde Kur'an tilaveti ve Arap hattı öğretmeni."
 },
 "خبرة في تحفيظ القرآن الكريم وتدريس التجويد للكبار والصغار.": {
  "en": "Experienced in teaching Quran memorisation and tajwid to adults and children.",
  "fr": "Expérience de l'enseignement de la mémorisation du Coran et du tajwid aux adultes et aux enfants.",
  "de": "Erfahrung im Unterrichten von Koran-Auswendiglernen und Tadschwid für Erwachsene und Kinder.",
  "tr": "Yetişkinlere ve çocuklara hıfz ve tecvit öğretiminde tecrübe."
 },
 "ماذا قالوا عنا": {
  "en": "What people say",
  "fr": "Ce qu'ils disent",
  "de": "Was andere sagen",
  "tr": "Ne dediler?"
 },
 "(اختياري، خاص بالإدارة ولا يُنشر)": {
  "en": "(optional, for the team only, never published)",
  "fr": "(facultatif, réservé à l'équipe, jamais publié)",
  "de": "(optional, nur für das Team, wird nicht veröffentlicht)",
  "tr": "(isteğe bağlı, yalnızca yönetim için, yayınlanmaz)"
 },
 "البريد الإلكتروني أو رقم الهاتف": {
  "en": "E-mail or phone number",
  "fr": "E-mail ou numéro de téléphone",
  "de": "E-Mail oder Telefonnummer",
  "tr": "E-posta veya telefon numarası"
 },
 "آراء الزوار في المنصة: الاسم والتعريف القصير والأجوبة تُنشر بعد موافقة الإدارة؛ أما البريد أو رقم الهاتف، إن تُرك، فلا تراه إلا الإدارة ولا يُنشر.": {
  "en": "Opinions about the platform: the name, short introduction and answers are published after the team approves them; an e-mail or phone number, if given, is seen only by the team and never published.",
  "fr": "Avis sur la plateforme : le nom, la courte présentation et les réponses sont publiés après validation par l'équipe ; l'e-mail ou le numéro de téléphone, s'il est indiqué, n'est vu que par l'équipe et n'est jamais publié.",
  "de": "Meinungen zur Plattform: Name, Kurzvorstellung und Antworten werden nach Freigabe durch das Team veröffentlicht; eine angegebene E-Mail-Adresse oder Telefonnummer sieht nur das Team, sie wird nie veröffentlicht.",
  "tr": "Platform hakkındaki görüşler: ad, kısa tanıtım ve yanıtlar yönetim onayından sonra yayınlanır; verilmişse e-posta veya telefon numarasını yalnızca yönetim görür ve asla yayınlanmaz."
 },
 "أسّس منصة أئمة الشيخ هشام اجحيلل (Hichame Jhilal)، إمام وخطيب ومحفّظ للقرآن الكريم، من مدينة صفرو بالمغرب، ويقيم في دوسلدورف بألمانيا.": {
  "en": "Aemmah was founded by Sheikh Hichame Jhilal, an imam, preacher and Quran teacher from Sefrou, Morocco, who lives in Düsseldorf, Germany.",
  "fr": "Aemmah a été fondée par Cheikh Hichame Jhilal, imam, prédicateur et enseignant du Coran, originaire de Sefrou (Maroc) et établi à Düsseldorf (Allemagne).",
  "de": "Aemmah wurde von Scheich Hichame Jhilal gegründet, Imam, Prediger und Koranlehrer aus Sefrou (Marokko), der in Düsseldorf lebt.",
  "tr": "Aemmah, Fas'ın Sefrou şehrinden olup Almanya'nın Düsseldorf şehrinde yaşayan imam, hatip ve Kur'an hocası Şeyh Hichame Jhilal tarafından kuruldu."
 },
 "التجارب المهنية": {
  "en": "Work experience",
  "fr": "Expérience professionnelle",
  "de": "Berufserfahrung",
  "tr": "İş tecrübesi"
 },
 "التعليم": {
  "en": "Education",
  "fr": "Formation",
  "de": "Ausbildung",
  "tr": "Eğitim"
 },
 "الشواهد المحصّل عليها": {
  "en": "Certificates",
  "fr": "Diplômes obtenus",
  "de": "Abschlüsse und Zeugnisse",
  "tr": "Alınan belgeler"
 },
 "وحاصل على عدة جوائز وشواهد في حفظ القرآن الكريم وتجويده وتدريسه.": {
  "en": "He has also received several awards and certificates in memorising, reciting (tajwid) and teaching the Quran.",
  "fr": "Il a également reçu plusieurs prix et diplômes en mémorisation, récitation (tajwid) et enseignement du Coran.",
  "de": "Außerdem mehrere Auszeichnungen und Zeugnisse im Auswendiglernen, in der Rezitation (Tadschwid) und im Unterrichten des Korans.",
  "tr": "Ayrıca Kur'an hıfzı, tecvidi ve öğretimi alanında birçok ödül ve belge sahibidir."
 },
 "وما زال إلى اليوم إماماً ومحفّظاً للقرآن الكريم في خدمة بيوت الله.": {
  "en": "To this day he serves as an imam and Quran teacher in the service of the houses of Allah.",
  "fr": "Il est aujourd'hui encore imam et enseignant du Coran au service des maisons d'Allah.",
  "de": "Bis heute ist er als Imam und Koranlehrer im Dienst der Häuser Allahs tätig.",
  "tr": "Bugün de Allah'ın evlerinin hizmetinde imam ve Kur'an hocası olarak görev yapmaktadır."
 },
 "مدرسة الحسن الداخل": {
  "en": "Al-Hassan Ad-Dakhil school",
  "fr": "École Al-Hassan Ad-Dakhil",
  "de": "Schule Al-Hassan Ad-Dakhil",
  "tr": "Hasan ed-Dâhil okulu"
 },
 "صفرو": {
  "en": "Sefrou",
  "fr": "Sefrou",
  "de": "Sefrou",
  "tr": "Sefrou"
 },
 "حفظ القرآن الكريم": {
  "en": "Memorising the Quran",
  "fr": "Mémorisation du Coran",
  "de": "Auswendiglernen des Korans",
  "tr": "Kur'an hıfzı"
 },
 "مكناس، قرية با محمد": {
  "en": "Meknes, Karia Ba Mohamed",
  "fr": "Meknès, Karia Ba Mohamed",
  "de": "Meknès, Karia Ba Mohamed",
  "tr": "Meknes, Karia Ba Mohamed"
 },
 "مدرسة الإمام الهبطي للتعليم العتيق": {
  "en": "Imam Al-Habti school of traditional Islamic education",
  "fr": "École Imam Al-Habti d'enseignement traditionnel",
  "de": "Imam-Al-Habti-Schule für traditionelle islamische Bildung",
  "tr": "İmam el-Habtî geleneksel İslami eğitim okulu"
 },
 "قرية با محمد": {
  "en": "Karia Ba Mohamed",
  "fr": "Karia Ba Mohamed",
  "de": "Karia Ba Mohamed",
  "tr": "Karia Ba Mohamed"
 },
 "مؤسسة الفتح للتعليم العتيق": {
  "en": "Al-Fath institute of traditional Islamic education",
  "fr": "Institut Al-Fath d'enseignement traditionnel",
  "de": "Institut Al-Fath für traditionelle islamische Bildung",
  "tr": "El-Feth geleneksel İslami eğitim kurumu"
 },
 "مكناس": {
  "en": "Meknes",
  "fr": "Meknès",
  "de": "Meknès",
  "tr": "Meknes"
 },
 "سنة في كلية الشريعة والقانون": {
  "en": "One year at the Faculty of Sharia and Law",
  "fr": "Une année à la Faculté de charia et de droit",
  "de": "Ein Jahr an der Fakultät für Scharia und Recht",
  "tr": "Şeriat ve Hukuk Fakültesi'nde bir yıl"
 },
 "فاس": {
  "en": "Fes",
  "fr": "Fès",
  "de": "Fès",
  "tr": "Fes"
 },
 "إجازة في الشريعة وأصول الدين": {
  "en": "Degree in Sharia and Usul al-Din",
  "fr": "Licence en charia et fondements de la religion",
  "de": "Abschluss in Scharia und Usul ad-Din",
  "tr": "Şeriat ve Usûlüddin lisansı"
 },
 "شهادة حفظ القرآن الكريم برواية ورش عن نافع": {
  "en": "Certificate of Quran memorisation in the Warsh riwaya (from Nafi')",
  "fr": "Certificat de mémorisation du Coran selon la lecture Warsh (d'après Nâfi')",
  "de": "Zeugnis über das Auswendiglernen des Korans in der Lesart Warsch (nach Nafi')",
  "tr": "Verş (Nâfi') rivayetiyle Kur'an hıfzı belgesi"
 },
 "المغرب": {
  "en": "Morocco",
  "fr": "Maroc",
  "de": "Marokko",
  "tr": "Fas"
 },
 "شهادة الإمامة": {
  "en": "Imamate certificate",
  "fr": "Certificat d'imamat",
  "de": "Zeugnis als Vorbeter (Imam)",
  "tr": "İmamlık belgesi"
 },
 "شهادة الوعظ والإرشاد": {
  "en": "Certificate in preaching and religious guidance",
  "fr": "Certificat de prédication et d'orientation religieuse",
  "de": "Zeugnis in Predigt und religiöser Beratung",
  "tr": "Vaaz ve irşat belgesi"
 },
 "شهادة الثانوية العامة في التعليم الإسلامي العتيق": {
  "en": "Secondary school diploma in traditional Islamic education",
  "fr": "Baccalauréat de l'enseignement islamique traditionnel",
  "de": "Abitur im traditionellen islamischen Bildungssystem",
  "tr": "Geleneksel İslami eğitimde lise diploması"
 },
 "شهادة الخطابة": {
  "en": "Certificate in Friday preaching (khutba)",
  "fr": "Certificat de prédication (khutba)",
  "de": "Zeugnis in Predigt (Chutba)",
  "tr": "Hitabet (hutbe) belgesi"
 },
 "إجازة برواية حفص عن عاصم بالسند المتصل إلى رسول الله ﷺ": {
  "en": "Ijaza in the Hafs riwaya (from 'Asim) with an unbroken chain to the Prophet ﷺ",
  "fr": "Ijaza dans la lecture Hafs (d'après 'Âsim) avec une chaîne ininterrompue jusqu'au Prophète ﷺ",
  "de": "Idschaza in der Lesart Hafs (nach 'Asim) mit lückenloser Kette bis zum Propheten ﷺ",
  "tr": "Hafs (Âsım) rivayetinde Hz. Peygamber'e ﷺ kadar kesintisiz senetli icazet"
 },
 "الإمارات": {
  "en": "UAE",
  "fr": "Émirats arabes unis",
  "de": "VAE",
  "tr": "BAE"
 },
 "إجازة وإسناد في متن الجزرية في تجويد القرآن الكريم": {
  "en": "Ijaza with chain in the Jazariyya text on Quran recitation (tajwid)",
  "fr": "Ijaza avec chaîne dans le texte de la Jazariyya (tajwid)",
  "de": "Idschaza mit Überlieferungskette im Lehrgedicht al-Dschazariyya (Tadschwid)",
  "tr": "Tecvitte Cezeriyye metni icazeti ve senedi"
 },
 "الإجازة في الشريعة وأصول الدين بالعربية": {
  "en": "Degree in Sharia and Usul al-Din (in Arabic)",
  "fr": "Licence en charia et fondements de la religion (en arabe)",
  "de": "Abschluss in Scharia und Usul ad-Din (auf Arabisch)",
  "tr": "Şeriat ve Usûlüddin lisansı (Arapça)"
 },
 "شهادة من جامعة مونستر": {
  "en": "Certificate from the University of Münster",
  "fr": "Certificat de l'Université de Münster",
  "de": "Zertifikat der Universität Münster",
  "tr": "Münster Üniversitesi belgesi"
 },
 "تدريس التجويد والخط العربي للطلاب": {
  "en": "Teaching tajwid and Arabic calligraphy to students",
  "fr": "Enseignement du tajwid et de la calligraphie arabe",
  "de": "Unterricht in Tadschwid und arabischer Kalligrafie",
  "tr": "Öğrencilere tecvit ve Arap hattı öğretimi"
 },
 "مدرسة الإمام الهبطي للتعليم العتيق، قرية با محمد (تاونات، المغرب)": {
  "en": "Imam Al-Habti school, Karia Ba Mohamed (Taounate, Morocco)",
  "fr": "École Imam Al-Habti, Karia Ba Mohamed (Taounate, Maroc)",
  "de": "Imam-Al-Habti-Schule, Karia Ba Mohamed (Taounate, Marokko)",
  "tr": "İmam el-Habtî okulu, Karia Ba Mohamed (Taounate, Fas)"
 },
 "إمام وخطيب ومحفّظ ومدرّس بمسجد حمد سهيل الخييلي": {
  "en": "Imam, preacher, Quran and religion teacher at the Hamad Suhail Al Khaili Mosque",
  "fr": "Imam, prédicateur et enseignant à la mosquée Hamad Suhail Al Khaili",
  "de": "Imam, Prediger und Lehrer an der Hamad-Suhail-Al-Khaili-Moschee",
  "tr": "Hamad Suhail el-Huyeylî Camii imamı, hatibi ve hocası"
 },
 "الهيئة العامة للشؤون الإسلامية والأوقاف (العين، الإمارات)": {
  "en": "General Authority of Islamic Affairs and Endowments (Al Ain, UAE)",
  "fr": "Autorité générale des affaires islamiques et des waqfs (Al-Aïn, Émirats)",
  "de": "Generalbehörde für Islamische Angelegenheiten und Stiftungen (Al-Ain, VAE)",
  "tr": "İslami İşler ve Vakıflar Genel Kurumu (El-Ayn, BAE)"
 },
 "تدريس مادة التجويد للأئمة": {
  "en": "Teaching tajwid to imams",
  "fr": "Enseignement du tajwid aux imams",
  "de": "Tadschwid-Unterricht für Imame",
  "tr": "İmamlara tecvit dersi"
 },
 "2018 – اليوم": {
  "en": "2018 – today",
  "fr": "2018 – aujourd'hui",
  "de": "2018 – heute",
  "tr": "2018 – bugün"
 },
 "إمام وخطيب ومحفّظ ومدرّس بمسجد عمر بن الخطاب": {
  "en": "Imam, preacher, Quran and religion teacher at the Omar ibn al-Khattab Mosque",
  "fr": "Imam, prédicateur et enseignant à la mosquée Omar ibn al-Khattab",
  "de": "Imam, Prediger und Lehrer an der Omar-ibn-al-Khattab-Moschee",
  "tr": "Ömer bin Hattab Camii imamı, hatibi ve hocası"
 },
 "الجمعية المغربية الإسلامية، دوسلدورف (ألمانيا)": {
  "en": "Moroccan-Islamic association, Düsseldorf (Germany)",
  "fr": "Association islamique marocaine, Düsseldorf (Allemagne)",
  "de": "Marokkanisch-Islamische Gemeinde, Düsseldorf",
  "tr": "Fas-İslam Derneği, Düsseldorf (Almanya)"
 },
 "إجازة برواية حفص عن عاصم بالسند المتصل إلى رسول الله صلى الله عليه وسلم": {
  "en": "Ijaza in the Hafs riwaya (from 'Asim) with an unbroken chain to the Prophet (peace be upon him)",
  "fr": "Ijaza dans la lecture Hafs (d'après 'Âsim) avec une chaîne ininterrompue jusqu'au Prophète (paix et bénédictions sur lui)",
  "de": "Idschaza in der Lesart Hafs (nach 'Asim) mit lückenloser Kette bis zum Propheten (Friede sei mit ihm)",
  "tr": "Hafs (Âsım) rivayetinde Hz. Peygamber'e (s.a.v.) kadar kesintisiz senetli icazet"
 },
 "المحادثات ({n})": {
  "en": "Conversations ({n})",
  "fr": "Conversations ({n})",
  "de": "Unterhaltungen ({n})",
  "tr": "Sohbetler ({n})"
 },
 "جميع المحادثات ({n})": {
  "en": "All conversations ({n})",
  "fr": "Toutes les conversations ({n})",
  "de": "Alle Unterhaltungen ({n})",
  "tr": "Tüm sohbetler ({n})"
 },
 "قُرئت {time}": {
  "en": "Read {time}",
  "fr": "Lu {time}",
  "de": "Gelesen {time}",
  "tr": "Okundu {time}"
 },
 "قُرئت": {
  "en": "Read",
  "fr": "Lu",
  "de": "Gelesen",
  "tr": "Okundu"
 },
 "أُرسلت": {
  "en": "Sent",
  "fr": "Envoyé",
  "de": "Gesendet",
  "tr": "Gönderildi"
 },
 "رجوع إلى المحادثات": {
  "en": "Back to conversations",
  "fr": "Retour aux conversations",
  "de": "Zurück zu den Unterhaltungen",
  "tr": "Sohbetlere dön"
 },
 "{n} رسالة": {
  "en": "{n} messages",
  "fr": "{n} messages",
  "de": "{n} Nachrichten",
  "tr": "{n} mesaj"
 },
 "دعوة لمقابلة": {
  "en": "Interview invitation",
  "fr": "Invitation à un entretien",
  "de": "Einladung zum Gespräch",
  "tr": "Görüşme daveti"
 },
 "اكتب ردك إلى {name}...": {
  "en": "Write your reply to {name}...",
  "fr": "Écrivez votre réponse à {name}...",
  "de": "Ihre Antwort an {name}...",
  "tr": "{name} kişisine yanıtınızı yazın..."
 },
 "الرد": {
  "en": "Reply",
  "fr": "Réponse",
  "de": "Antwort",
  "tr": "Yanıt"
 },
 "اختر محادثة من القائمة.": {
  "en": "Choose a conversation from the list.",
  "fr": "Choisissez une conversation dans la liste.",
  "de": "Wählen Sie eine Unterhaltung aus der Liste.",
  "tr": "Listeden bir sohbet seçin."
 },
 "🌍 الدول التي ينتمي إليها الأئمة": {
  "en": "🌍 Imams' countries of origin",
  "fr": "🌍 Pays d'origine des imams",
  "de": "🌍 Herkunftsländer der Imame",
  "tr": "🌍 İmamların geldiği ülkeler"
 },
 "حسب الجنسية المذكورة في ملفات الأئمة": {
  "en": "By the nationality stated in the imams' profiles",
  "fr": "Selon la nationalité indiquée dans les profils",
  "de": "Nach der in den Profilen angegebenen Staatsangehörigkeit",
  "tr": "Profillerde belirtilen uyruğa göre"
 },
 "{n} دولة": {
  "en": "{n} countries",
  "fr": "{n} pays",
  "de": "{n} Länder",
  "tr": "{n} ülke"
 },
 "لا توجد بيانات بعد.": {
  "en": "No data yet.",
  "fr": "Pas encore de données.",
  "de": "Noch keine Daten.",
  "tr": "Henüz veri yok."
 },
 "كل الأخبار": {
  "en": "All news",
  "fr": "Toutes les actualités",
  "de": "Alle Nachrichten",
  "tr": "Tüm haberler"
 },
 "المصدر:": {
  "en": "Source:",
  "fr": "Source :",
  "de": "Quelle:",
  "tr": "Kaynak:"
 },
 "أخبار الأئمة": {
  "en": "Imams' news",
  "fr": "Actualités des imams",
  "de": "Imam-Nachrichten",
  "tr": "İmam haberleri"
 },
 "أخبار مختصرة عن الأئمة والمساجد، مع ذكر المصدر.": {
  "en": "Short news about imams and mosques, with the source.",
  "fr": "Brèves sur les imams et les mosquées, avec la source.",
  "de": "Kurznachrichten über Imame und Moscheen, mit Quelle.",
  "tr": "İmamlar ve camiler hakkında kısa haberler, kaynağıyla."
 },
 "أخبار أخرى": {
  "en": "More news",
  "fr": "Autres actualités",
  "de": "Weitere Nachrichten",
  "tr": "Diğer haberler"
 },
 "خبر": {
  "en": "News",
  "fr": "Actualité",
  "de": "Nachricht",
  "tr": "Haber"
 },
 "اقرأ الخبر": {
  "en": "Read the news",
  "fr": "Lire l'article",
  "de": "Weiterlesen",
  "tr": "Haberi oku"
 },
 "أخبار الأئمة | منصة أئمة": {
  "en": "Imams' news | Aemmah",
  "fr": "Actualités des imams | Aemmah",
  "de": "Imam-Nachrichten | Aemmah",
  "tr": "İmam haberleri | Aemmah"
 },
 "معاينة سيرتي وتحميلها صورة": {
  "en": "Preview my CV and download it as an image",
  "fr": "Voir mon CV et le télécharger en image",
  "de": "Meinen Lebenslauf ansehen und als Bild laden",
  "tr": "Özgeçmişimi gör ve görsel olarak indir"
 },
 "ملفك مكتمل، بارك الله فيك": {
  "en": "Your profile is complete — may Allah bless you",
  "fr": "Votre profil est complet, qu'Allah vous bénisse",
  "de": "Ihr Profil ist vollständig – Allah segne Sie",
  "tr": "Profiliniz tamam, Allah razı olsun"
 },
 "حمّل سيرتك الذاتية صورةً جميلة وانشرها على وسائل التواصل، فهذا يعرّف المساجد بك وبالمنصة.": {
  "en": "Download your CV as a nice image and share it on social media: it introduces you and the platform to mosques.",
  "fr": "Téléchargez votre CV en belle image et partagez-le sur les réseaux sociaux : il vous fait connaître, vous et la plateforme, auprès des mosquées.",
  "de": "Laden Sie Ihren Lebenslauf als schönes Bild herunter und teilen Sie ihn in sozialen Netzwerken – so lernen Moscheen Sie und die Plattform kennen.",
  "tr": "Özgeçmişinizi güzel bir görsel olarak indirip sosyal medyada paylaşın; bu sizi ve platformu camilere tanıtır."
 },
 "أكمل ملفك": {
  "en": "Complete your profile",
  "fr": "Complétez votre profil",
  "de": "Vervollständigen Sie Ihr Profil",
  "tr": "Profilinizi tamamlayın"
 },
 "أكمل ملفك ليصل إلى المساجد بأفضل صورة": {
  "en": "Complete your profile so it reaches mosques at its best",
  "fr": "Complétez votre profil pour toucher les mosquées au mieux",
  "de": "Vervollständigen Sie Ihr Profil, damit es Moscheen bestmöglich erreicht",
  "tr": "Profilinizi tamamlayın ki camilere en iyi şekilde ulaşsın"
 },
 "الملفات المكتملة تراها المساجد أولاً وتثق بها أكثر.": {
  "en": "Mosques look at complete profiles first and trust them more.",
  "fr": "Les mosquées regardent d'abord les profils complets et leur font davantage confiance.",
  "de": "Moscheen schauen zuerst auf vollständige Profile und vertrauen ihnen mehr.",
  "tr": "Camiler önce tamamlanmış profillere bakar ve onlara daha çok güvenir."
 },
 "أضف": {
  "en": "Add",
  "fr": "Ajouter",
  "de": "Hinzufügen",
  "tr": "Ekle"
 },
 "حين يكتمل عدد مهم من الأئمة سنطلق حملة إعلانية لتصل المنصة إلى أغلب المساجد بإذن الله. ويمكنك تحميل سيرتك صورةً جميلة ونشرها على وسائل التواصل.": {
  "en": "Once enough imams have registered, we will launch an advertising campaign so the platform reaches most mosques, God willing. You can also download your CV as a nice image and share it on social media.",
  "fr": "Lorsqu'un nombre important d'imams sera inscrit, nous lancerons une campagne publicitaire pour que la plateforme atteigne la plupart des mosquées, si Allah le veut. Vous pouvez aussi télécharger votre CV en belle image et le partager sur les réseaux sociaux.",
  "de": "Sobald sich genug Imame angemeldet haben, starten wir eine Werbekampagne, damit die Plattform die meisten Moscheen erreicht, so Allah will. Sie können Ihren Lebenslauf auch als schönes Bild herunterladen und in sozialen Netzwerken teilen.",
  "tr": "Yeterli sayıda imam kaydolduğunda, platformun camilerin çoğuna ulaşması için bir reklam kampanyası başlatacağız inşallah. Özgeçmişinizi güzel bir görsel olarak indirip sosyal medyada da paylaşabilirsiniz."
 },
 "صورة شخصية واضحة": {
  "en": "A clear profile photo",
  "fr": "Une photo de profil nette",
  "de": "Ein klares Profilfoto",
  "tr": "Net bir profil fotoğrafı"
 },
 "الملف بصورة حقيقية يلفت انتباه المساجد أكثر.": {
  "en": "A profile with a real photo catches mosques' attention more.",
  "fr": "Un profil avec une vraie photo attire davantage l'attention des mosquées.",
  "de": "Ein Profil mit echtem Foto fällt Moscheen eher auf.",
  "tr": "Gerçek fotoğraflı profil camilerin daha çok dikkatini çeker."
 },
 "عيّنة تلاوة أو خطبة": {
  "en": "A recitation or sermon sample",
  "fr": "Un extrait de récitation ou de sermon",
  "de": "Eine Rezitations- oder Predigtprobe",
  "tr": "Kıraat veya hutbe örneği"
 },
 "تسجيل قصير من هاتفك يكفي، وهو أول ما تسمعه المساجد.": {
  "en": "A short recording from your phone is enough — it is the first thing mosques listen to.",
  "fr": "Un court enregistrement depuis votre téléphone suffit : c'est la première chose qu'écoutent les mosquées.",
  "de": "Eine kurze Aufnahme mit dem Handy genügt – das hören Moscheen als Erstes.",
  "tr": "Telefonunuzdan kısa bir kayıt yeterli; camilerin ilk dinlediği şey budur."
 },
 "اذكر إجازاتك وشهاداتك وسنواتها.": {
  "en": "List your ijazas and certificates with their years.",
  "fr": "Indiquez vos ijazas et diplômes avec leurs années.",
  "de": "Nennen Sie Ihre Idschazas und Zeugnisse mit Jahreszahlen.",
  "tr": "İcazet ve belgelerinizi yıllarıyla yazın."
 },
 "الخبرات (الإمامة والخطابة والتحفيظ)": {
  "en": "Experience (imamate, preaching, Quran teaching)",
  "fr": "Expérience (imamat, prédication, enseignement du Coran)",
  "de": "Erfahrung (Imamat, Predigt, Koranunterricht)",
  "tr": "Tecrübe (imamlık, hatiplik, Kur'an öğretimi)"
 },
 "أين أممت أو خطبت أو درّست، ومتى.": {
  "en": "Where and when you led prayers, preached or taught.",
  "fr": "Où et quand vous avez dirigé la prière, prêché ou enseigné.",
  "de": "Wo und wann Sie vorgebetet, gepredigt oder unterrichtet haben.",
  "tr": "Nerede ve ne zaman imamlık, hatiplik veya öğretmenlik yaptınız."
 },
 "نبذة قصيرة في السيرة الذاتية": {
  "en": "A short introduction in your CV",
  "fr": "Une courte présentation dans votre CV",
  "de": "Eine kurze Vorstellung im Lebenslauf",
  "tr": "Özgeçmişte kısa bir tanıtım"
 },
 "بضعة أسطر تعرّف بك وبما تقدّمه.": {
  "en": "A few lines about you and what you offer.",
  "fr": "Quelques lignes sur vous et ce que vous proposez.",
  "de": "Ein paar Zeilen über Sie und was Sie anbieten.",
  "tr": "Sizi ve sunduklarınızı anlatan birkaç satır."
 },
 "اللغات ومستواك فيها": {
  "en": "Languages and your level",
  "fr": "Langues et votre niveau",
  "de": "Sprachen und Ihr Niveau",
  "tr": "Diller ve seviyeniz"
 },
 "لغة البلد مهمة كثيراً للمساجد في أوروبا.": {
  "en": "The local language matters a lot to mosques in Europe.",
  "fr": "La langue du pays compte beaucoup pour les mosquées en Europe.",
  "de": "Die Landessprache ist für Moscheen in Europa sehr wichtig.",
  "tr": "Ülkenin dili Avrupa'daki camiler için çok önemlidir."
 },
 "دليل الاستعمال": {
  "en": "User guide",
  "fr": "Guide d'utilisation",
  "de": "Anleitung",
  "tr": "Kullanım kılavuzu"
 },
 "دليل الاستعمال | منصة أئمة": {
  "en": "User guide | Aemmah",
  "fr": "Guide d'utilisation | Aemmah",
  "de": "Anleitung | Aemmah",
  "tr": "Kullanım kılavuzu | Aemmah"
 },
 "دليل الأئمة خطوة بخطوة": {
  "en": "Imams' guide, step by step",
  "fr": "Guide des imams, étape par étape",
  "de": "Leitfaden für Imame, Schritt für Schritt",
  "tr": "İmamlar için adım adım kılavuz"
 },
 "دليل المساجد خطوة بخطوة": {
  "en": "Mosques' guide, step by step",
  "fr": "Guide des mosquées, étape par étape",
  "de": "Leitfaden für Moscheen, Schritt für Schritt",
  "tr": "Camiler için adım adım kılavuz"
 },
 "أهلاً بك في منصة أئمة": {
  "en": "Welcome to Aemmah",
  "fr": "Bienvenue sur Aemmah",
  "de": "Willkommen bei Aemmah",
  "tr": "Aemmah'a hoş geldiniz"
 },
 "هنا تعرض علمك وتلاوتك ومؤهلاتك على مساجد أوروبا وجمعياتها، ومجاناً.": {
  "en": "Here you present your knowledge, your recitation and your qualifications to the mosques and associations of Europe, free of charge.",
  "fr": "Ici, vous présentez votre savoir, votre récitation et vos qualifications aux mosquées et associations d'Europe, gratuitement.",
  "de": "Hier präsentieren Sie Ihr Wissen, Ihre Rezitation und Ihre Qualifikationen den Moscheen und Vereinen in Europa – kostenlos.",
  "tr": "Burada bilginizi, kıraatinizi ve niteliklerinizi Avrupa'daki cami ve derneklere ücretsiz olarak sunarsınız."
 },
 "صورة، ونبذة، وشواهد، وحالة تفرغ: كلما اكتمل ملفك وثقت به المساجد أكثر. وتجد في حسابك قائمة بما ينقصه.": {
  "en": "A photo, a short bio, certificates and your availability: the more complete your profile, the more mosques trust it. Your account shows a list of what is missing.",
  "fr": "Une photo, une courte présentation, des certificats et votre disponibilité : plus votre profil est complet, plus les mosquées lui font confiance. Votre compte affiche la liste de ce qui manque.",
  "de": "Foto, Kurzvorstellung, Zeugnisse und Verfügbarkeit: Je vollständiger Ihr Profil, desto mehr vertrauen ihm die Moscheen. In Ihrem Konto sehen Sie, was noch fehlt.",
  "tr": "Fotoğraf, kısa tanıtım, belgeler ve müsaitlik durumu: Profiliniz ne kadar eksiksizse camiler ona o kadar güvenir. Hesabınızda eksiklerin listesini bulursunuz."
 },
 "سجّل عيّنة من تلاوتك": {
  "en": "Record a sample of your recitation",
  "fr": "Enregistrez un extrait de votre récitation",
  "de": "Nehmen Sie eine Rezitationsprobe auf",
  "tr": "Kıraatinizden bir örnek kaydedin"
 },
 "دقيقة من تلاوتك تسجّلها بهاتفك، فتسمع المساجد صوتك قبل أن تلقاك.": {
  "en": "One minute of recitation recorded with your phone lets mosques hear your voice before they meet you.",
  "fr": "Une minute de récitation enregistrée avec votre téléphone permet aux mosquées d'entendre votre voix avant de vous rencontrer.",
  "de": "Eine Minute Rezitation, mit dem Handy aufgenommen – so hören die Moscheen Ihre Stimme, bevor sie Sie treffen.",
  "tr": "Telefonunuzla kaydedeceğiniz bir dakikalık kıraat, camilerin sizinle tanışmadan önce sesinizi duymasını sağlar."
 },
 "تقدّم إلى إعلانات المساجد": {
  "en": "Apply to mosque listings",
  "fr": "Postulez aux annonces des mosquées",
  "de": "Bewerben Sie sich auf Moschee-Anzeigen",
  "tr": "Cami ilanlarına başvurun"
 },
 "تصفّح ما تحتاجه المساجد، وتقدّم برسالة قصيرة، وتابع الردود في علبة رسائلك.": {
  "en": "Browse what mosques need, apply with a short message and follow the replies in your inbox.",
  "fr": "Parcourez les besoins des mosquées, postulez avec un court message et suivez les réponses dans votre messagerie.",
  "de": "Sehen Sie, was Moscheen suchen, bewerben Sie sich mit einer kurzen Nachricht und verfolgen Sie die Antworten in Ihrem Postfach.",
  "tr": "Camilerin ihtiyaçlarına göz atın, kısa bir mesajla başvurun ve yanıtları gelen kutunuzdan takip edin."
 },
 "أهلاً بكم في منصة أئمة": {
  "en": "Welcome to Aemmah",
  "fr": "Bienvenue sur Aemmah",
  "de": "Willkommen bei Aemmah",
  "tr": "Aemmah'a hoş geldiniz"
 },
 "أئمة وقرّاء وخطباء بسيرهم ومؤهلاتهم وتلاواتهم في مكان واحد، ومجاناً.": {
  "en": "Imams, reciters and preachers with their CVs, qualifications and recitations in one place, free of charge.",
  "fr": "Des imams, récitateurs et prédicateurs avec leurs CV, qualifications et récitations, au même endroit et gratuitement.",
  "de": "Imame, Rezitatoren und Prediger mit Lebenslauf, Qualifikationen und Rezitationen an einem Ort – kostenlos.",
  "tr": "İmamlar, kurrâlar ve hatipler; özgeçmişleri, nitelikleri ve kıraatleriyle tek bir yerde, ücretsiz."
 },
 "انشروا إعلان مسجدكم": {
  "en": "Publish your mosque's listing",
  "fr": "Publiez l'annonce de votre mosquée",
  "de": "Veröffentlichen Sie die Anzeige Ihrer Moschee",
  "tr": "Caminizin ilanını yayınlayın"
 },
 "نوع الحاجة، والرواية، والشروط، والسكن والمقابل… ليتقدّم إليكم الأئمة المناسبون.": {
  "en": "The type of need, the riwaya, the requirements, housing and pay… so that the right imams apply.",
  "fr": "Le type de besoin, la riwaya, les conditions, le logement et la rémunération… pour que les bons imams postulent.",
  "de": "Art des Bedarfs, Riwaya, Anforderungen, Unterkunft und Vergütung … damit sich die passenden Imame bewerben.",
  "tr": "İhtiyaç türü, rivayet, şartlar, konaklama ve ücret… böylece uygun imamlar size başvurur."
 },
 "استمعوا قبل أن تختاروا": {
  "en": "Listen before you choose",
  "fr": "Écoutez avant de choisir",
  "de": "Hören Sie zu, bevor Sie wählen",
  "tr": "Seçmeden önce dinleyin"
 },
 "افتحوا ملف الإمام، واطّلعوا على مؤهلاته وخبراته، واستمعوا لعيّنة تلاوته.": {
  "en": "Open the imam's profile, review his qualifications and experience, and listen to his recitation sample.",
  "fr": "Ouvrez le profil de l'imam, consultez ses qualifications et son expérience, et écoutez son extrait de récitation.",
  "de": "Öffnen Sie das Profil des Imams, sehen Sie sich Qualifikationen und Erfahrung an und hören Sie seine Rezitationsprobe.",
  "tr": "İmamın profilini açın, niteliklerini ve tecrübesini inceleyin, kıraat örneğini dinleyin."
 },
 "تابعوا الطلبات وتواصلوا": {
  "en": "Follow applications and get in touch",
  "fr": "Suivez les candidatures et prenez contact",
  "de": "Bewerbungen verfolgen und Kontakt aufnehmen",
  "tr": "Başvuruları takip edin ve iletişime geçin"
 },
 "طلبات الأئمة تصلكم في «طلبات الترشيح»، ومنها تحددون موعداً للتواصل أو المقابلة.": {
  "en": "Imams' applications arrive under “Applications”, where you can set a time for a call or an interview.",
  "fr": "Les candidatures des imams arrivent dans « Candidatures », d'où vous fixez un rendez-vous d'échange ou d'entretien.",
  "de": "Die Bewerbungen der Imame kommen unter „Bewerbungen“ an; dort vereinbaren Sie einen Termin für Kontakt oder Gespräch.",
  "tr": "İmamların başvuruları “Başvurular” bölümüne gelir; buradan görüşme ya da mülakat zamanı belirlersiniz."
 },
 "تخطَّ": {
  "en": "Skip",
  "fr": "Passer",
  "de": "Überspringen",
  "tr": "Atla"
 },
 "الخطوة {n} من {total}": {
  "en": "Step {n} of {total}",
  "fr": "Étape {n} sur {total}",
  "de": "Schritt {n} von {total}",
  "tr": "Adım {n} / {total}"
 },
 "أكمل ملفي الآن": {
  "en": "Complete my profile now",
  "fr": "Compléter mon profil maintenant",
  "de": "Mein Profil jetzt vervollständigen",
  "tr": "Profilimi şimdi tamamla"
 },
 "انشر إعلان مسجدي": {
  "en": "Publish my mosque's listing",
  "fr": "Publier l'annonce de ma mosquée",
  "de": "Anzeige meiner Moschee veröffentlichen",
  "tr": "Camimin ilanını yayınla"
 },
 "دليل الاستعمال خطوة بخطوة": {
  "en": "Step-by-step user guide",
  "fr": "Guide d'utilisation étape par étape",
  "de": "Anleitung Schritt für Schritt",
  "tr": "Adım adım kullanım kılavuzu"
 },
 "السابق": {
  "en": "Back",
  "fr": "Précédent",
  "de": "Zurück",
  "tr": "Geri"
 },
 "التالي": {
  "en": "Next",
  "fr": "Suivant",
  "de": "Weiter",
  "tr": "İleri"
 },
 "نصيحة": {
  "en": "Tip",
  "fr": "Conseil",
  "de": "Tipp",
  "tr": "İpucu"
 },
 "مثال": {
  "en": "Example",
  "fr": "Exemple",
  "de": "Beispiel",
  "tr": "Örnek"
 },
 "كيف تستعمل منصة أئمة، خطوة بخطوة": {
  "en": "How to use Aemmah, step by step",
  "fr": "Comment utiliser Aemmah, étape par étape",
  "de": "So nutzen Sie Aemmah, Schritt für Schritt",
  "tr": "Aemmah adım adım nasıl kullanılır"
 },
 "اختر ما يناسبك: دليل الأئمة والقرّاء، أو دليل المساجد والجمعيات. لكل خطوة شرح وصورة، ومثال حين يفيد.": {
  "en": "Choose your guide: for imams and reciters, or for mosques and associations. Each step has an explanation, a picture and, where useful, an example.",
  "fr": "Choisissez votre guide : imams et récitateurs, ou mosquées et associations. Chaque étape a une explication, une image et, si utile, un exemple.",
  "de": "Wählen Sie Ihren Leitfaden: für Imame und Rezitatoren oder für Moscheen und Vereine. Jeder Schritt mit Erklärung, Bild und – wo sinnvoll – Beispiel.",
  "tr": "Size uygun kılavuzu seçin: imamlar ve kurrâlar ya da camiler ve dernekler. Her adımda açıklama, görsel ve gerektiğinde örnek var."
 },
 "محتويات الدليل": {
  "en": "Contents of the guide",
  "fr": "Sommaire du guide",
  "de": "Inhalt des Leitfadens",
  "tr": "Kılavuzun içeriği"
 },
 "الصور من الواجهة العربية، والأسماء والمساجد فيها افتراضية للتوضيح.": {
  "en": "Pictures are from the Arabic interface; the names and mosques in them are fictional, for illustration.",
  "fr": "Les images viennent de l'interface arabe ; les noms et mosquées y sont fictifs, à titre d'illustration.",
  "de": "Die Bilder stammen aus der arabischen Oberfläche; Namen und Moscheen darin sind zur Veranschaulichung erfunden.",
  "tr": "Görseller Arapça arayüzden alınmıştır; içindeki isimler ve camiler örnek amaçlı hayalîdir."
 },
 "أنشئ ملفك الآن": {
  "en": "Create your profile now",
  "fr": "Créez votre profil maintenant",
  "de": "Erstellen Sie jetzt Ihr Profil",
  "tr": "Profilinizi şimdi oluşturun"
 },
 "لم تجد جواب سؤالك؟ راسل الإدارة ويصلك الرد في علبة رسائلك.": {
  "en": "Didn't find your answer? Write to the administration and the reply will reach your inbox.",
  "fr": "Vous n'avez pas trouvé de réponse ? Écrivez à l'administration, la réponse arrivera dans votre messagerie.",
  "de": "Keine Antwort gefunden? Schreiben Sie der Verwaltung – die Antwort kommt in Ihr Postfach.",
  "tr": "Sorunuzun cevabını bulamadınız mı? Yönetime yazın, yanıt gelen kutunuza gelsin."
 },
 "لماذا لا يظهر ملفي أو إعلاني بعد؟": {
  "en": "Why isn't my profile or listing visible yet?",
  "fr": "Pourquoi mon profil ou mon annonce n'apparaît-il pas encore ?",
  "de": "Warum ist mein Profil oder meine Anzeige noch nicht sichtbar?",
  "tr": "Profilim veya ilanım neden henüz görünmüyor?"
 },
 "لأن الإدارة تراجع كل ملف وإعلان قبل نشره، حفاظاً على جودة المنصة وثقة مستعمليها. تابع حالته في «حسابي»، وإن تأخّر فراسل الإدارة.": {
  "en": "Because the administration reviews every profile and listing before publishing it, to keep the platform reliable. Check its status in “Account”, and write to the administration if it takes long.",
  "fr": "Parce que l'administration vérifie chaque profil et annonce avant publication, pour préserver la qualité et la confiance. Suivez son statut dans « Compte » et écrivez à l'administration si cela tarde.",
  "de": "Weil die Verwaltung jedes Profil und jede Anzeige vor der Veröffentlichung prüft, um Qualität und Vertrauen zu sichern. Den Status sehen Sie unter „Konto“; dauert es lange, schreiben Sie der Verwaltung.",
  "tr": "Çünkü yönetim, platformun kalitesini ve güvenilirliğini korumak için her profili ve ilanı yayından önce inceler. Durumunu “Hesabım”dan takip edin; gecikirse yönetime yazın."
 },
 "من يرى رقم هاتفي وبريدي؟": {
  "en": "Who can see my phone number and e-mail?",
  "fr": "Qui voit mon numéro et mon e-mail ?",
  "de": "Wer sieht meine Telefonnummer und E-Mail?",
  "tr": "Telefon numaramı ve e-postamı kim görebilir?"
 },
 "بيانات تواصل الإمام لا تراها إلا المساجد التي وثّقتها الإدارة. وبيانات تواصل المسجد لا يراها إلا الأئمة الذين وافقت الإدارة على ملفاتهم. ولا يرى الزوار أياً منها.": {
  "en": "An imam's contact details are only visible to mosques verified by the administration. A mosque's contact details are only visible to imams whose profile the administration approved. Visitors see neither.",
  "fr": "Les coordonnées d'un imam ne sont visibles que par les mosquées vérifiées par l'administration. Celles d'une mosquée, que par les imams dont le profil a été approuvé. Les visiteurs ne voient ni les unes ni les autres.",
  "de": "Kontaktdaten eines Imams sehen nur von der Verwaltung verifizierte Moscheen. Kontaktdaten einer Moschee sehen nur Imame, deren Profil freigegeben wurde. Besucher sehen keines von beiden.",
  "tr": "İmamın iletişim bilgilerini yalnızca yönetimin doğruladığı camiler görür. Caminin iletişim bilgilerini yalnızca profili onaylanmış imamlar görür. Ziyaretçiler hiçbirini göremez."
 },
 "هل المنصة مجانية؟": {
  "en": "Is the platform free?",
  "fr": "La plateforme est-elle gratuite ?",
  "de": "Ist die Plattform kostenlos?",
  "tr": "Platform ücretsiz mi?"
 },
 "نعم، التسجيل ونشر الملفات والإعلانات والتواصل مجاني للأئمة والمساجد.": {
  "en": "Yes: signing up, publishing profiles and listings, and getting in touch are free for imams and mosques.",
  "fr": "Oui : l'inscription, la publication des profils et annonces et la mise en contact sont gratuites pour les imams et les mosquées.",
  "de": "Ja: Registrierung, Profile, Anzeigen und Kontaktaufnahme sind für Imame und Moscheen kostenlos.",
  "tr": "Evet; kayıt, profil ve ilan yayınlama ve iletişim, imamlar ve camiler için ücretsizdir."
 },
 "هل تساعد المنصة في التأشيرة أو العقد؟": {
  "en": "Does the platform help with the visa or the contract?",
  "fr": "La plateforme aide-t-elle pour le visa ou le contrat ?",
  "de": "Hilft die Plattform beim Visum oder Vertrag?",
  "tr": "Platform vize veya sözleşme konusunda yardım ediyor mu?"
 },
 "لا. المنصة بوابة تواصل بين الأئمة والمساجد، وليست وكالة توظيف ولا جهة هجرة؛ والاتفاق والإجراءات الرسمية مسؤولية الطرفين.": {
  "en": "No. The platform connects imams and mosques; it is not a recruitment agency or an immigration service. Agreements and official procedures are the responsibility of both parties.",
  "fr": "Non. La plateforme met en relation imams et mosquées ; ce n'est ni une agence de recrutement ni un service d'immigration. L'accord et les démarches officielles relèvent des deux parties.",
  "de": "Nein. Die Plattform verbindet Imame und Moscheen; sie ist weder Personalvermittlung noch Einwanderungsstelle. Vereinbarungen und Behördengänge liegen bei beiden Seiten.",
  "tr": "Hayır. Platform imamlarla camileri buluşturur; bir istihdam ajansı ya da göç kurumu değildir. Anlaşma ve resmî işlemler iki tarafın sorumluluğundadır."
 },
 "كيف أغيّر لغة الموقع؟": {
  "en": "How do I change the site's language?",
  "fr": "Comment changer la langue du site ?",
  "de": "Wie ändere ich die Sprache der Seite?",
  "tr": "Sitenin dilini nasıl değiştiririm?"
 },
 "من زر اللغة أعلى الصفحة (أو من القائمة على الهاتف): العربية، الإنجليزية، الفرنسية، الألمانية، التركية.": {
  "en": "With the language button at the top of the page (or in the menu on a phone): Arabic, English, French, German, Turkish.",
  "fr": "Avec le bouton de langue en haut de la page (ou dans le menu sur téléphone) : arabe, anglais, français, allemand, turc.",
  "de": "Über die Sprachschaltfläche oben auf der Seite (oder im Menü auf dem Handy): Arabisch, Englisch, Französisch, Deutsch, Türkisch.",
  "tr": "Sayfanın üstündeki dil düğmesinden (telefonda menüden): Arapça, İngilizce, Fransızca, Almanca, Türkçe."
 },
 "هل يمكنني تثبيت المنصة كتطبيق على هاتفي؟": {
  "en": "Can I install the platform as an app on my phone?",
  "fr": "Puis-je installer la plateforme comme application sur mon téléphone ?",
  "de": "Kann ich die Plattform als App auf meinem Handy installieren?",
  "tr": "Platformu telefonuma uygulama olarak yükleyebilir miyim?"
 },
 "نعم، من القائمة اختر «ثبّت التطبيق على هاتفك» واتبع الخطوات.": {
  "en": "Yes: in the menu choose “Install the app on your phone” and follow the steps.",
  "fr": "Oui : dans le menu, choisissez « Installer l'application » et suivez les étapes.",
  "de": "Ja: Wählen Sie im Menü „App auf dem Handy installieren“ und folgen Sie den Schritten.",
  "tr": "Evet; menüden “Uygulamayı telefonuna yükle”i seçin ve adımları izleyin."
 },
 "كيف أحذف حسابي؟": {
  "en": "How do I delete my account?",
  "fr": "Comment supprimer mon compte ?",
  "de": "Wie lösche ich mein Konto?",
  "tr": "Hesabımı nasıl silerim?"
 },
 "من «حسابي» اختر «حذف حسابي وبياناتي». يمكنك استرجاعه خلال أسبوع، ثم يُحذف نهائياً.": {
  "en": "In “Account” choose “Delete my account and data”. You can restore it within a week; after that it is deleted for good.",
  "fr": "Dans « Compte », choisissez « Supprimer mon compte et mes données ». Vous pouvez le restaurer pendant une semaine ; ensuite il est supprimé définitivement.",
  "de": "Wählen Sie unter „Konto“ „Konto und Daten löschen“. Eine Woche lang können Sie es wiederherstellen, danach wird es endgültig gelöscht.",
  "tr": "“Hesabım”dan “Hesabımı ve verilerimi sil”i seçin. Bir hafta içinde geri alabilirsiniz; sonra kalıcı olarak silinir."
 },
 "واجهتني مشكلة أو لدي اقتراح": {
  "en": "I have a problem or a suggestion",
  "fr": "J'ai un problème ou une suggestion",
  "de": "Ich habe ein Problem oder einen Vorschlag",
  "tr": "Bir sorunum ya da önerim var"
 },
 "اضغط «مراسلة الإدارة» من حسابك أو من أسفل الصفحة، ويصلك الرد في علبة رسائلك.": {
  "en": "Press “Contact the team” in your account or at the bottom of the page; the reply will reach your inbox.",
  "fr": "Appuyez sur « Contacter l'équipe » depuis votre compte ou en bas de page ; la réponse arrivera dans votre messagerie.",
  "de": "Tippen Sie in Ihrem Konto oder unten auf der Seite auf „Team kontaktieren“; die Antwort kommt in Ihr Postfach.",
  "tr": "Hesabınızdan veya sayfanın altından “Yönetime yaz”a basın; yanıt gelen kutunuza gelir."
 },
 "اضغط «تسجيل الدخول» أعلى الصفحة، وادخل بحساب Google أو بالبريد الإلكتروني أو برقم الهاتف، ثم اختر «أنا إمام / قارئ».": {
  "en": "Press “Sign in” at the top of the page, sign in with Google, e-mail or your phone number, then choose “I am an imam / reciter”.",
  "fr": "Appuyez sur « Connexion » en haut de la page, connectez-vous avec Google, par e-mail ou par téléphone, puis choisissez « Je suis imam / récitant ».",
  "de": "Tippen Sie oben auf „Anmelden“, melden Sie sich mit Google, E-Mail oder Telefonnummer an und wählen Sie „Ich bin Imam / Rezitator“.",
  "tr": "Sayfanın üstündeki “Giriş yap”a basın, Google, e-posta veya telefon numarasıyla giriş yapın, ardından “İmam / kurrayım”ı seçin."
 },
 "الاسم الذي تكتبه هنا يظهر في حسابك ورسائلك.": {
  "en": "The name you enter here appears in your account and your messages.",
  "fr": "Le nom saisi ici apparaît dans votre compte et vos messages.",
  "de": "Der hier eingegebene Name erscheint in Ihrem Konto und Ihren Nachrichten.",
  "tr": "Buraya yazdığınız isim hesabınızda ve mesajlarınızda görünür."
 },
 "نوع الحساب (إمام أو مسجد) لا يمكن تغييره لاحقاً، فاختره بعناية.": {
  "en": "The account type (imam or mosque) cannot be changed later, so choose carefully.",
  "fr": "Le type de compte (imam ou mosquée) ne peut pas être modifié ensuite : choisissez avec soin.",
  "de": "Die Kontoart (Imam oder Moschee) lässt sich später nicht ändern – wählen Sie sorgfältig.",
  "tr": "Hesap türü (imam veya cami) sonradan değiştirilemez; dikkatle seçin."
 },
 "التسجيل والاستعمال مجانيان بالكامل.": {
  "en": "Signing up and using the platform are completely free.",
  "fr": "L'inscription et l'utilisation sont entièrement gratuites.",
  "de": "Registrierung und Nutzung sind völlig kostenlos.",
  "tr": "Kayıt ve kullanım tamamen ücretsizdir."
 },
 "إنشاء ملفك كإمام": {
  "en": "Creating your imam profile",
  "fr": "Créer votre profil d'imam",
  "de": "Ihr Imam-Profil erstellen",
  "tr": "İmam profilinizi oluşturma"
 },
 "من «حسابي ← ملفي الشخصي كإمام» اضغط «إنشاء ملفي ونشره». يفتح نموذج من عدة أقسام نشرحها في الخطوات التالية.": {
  "en": "In “Account → My imam profile” press “Create and publish my profile”. A form with several sections opens; the next steps explain them.",
  "fr": "Dans « Compte → Mon profil d'imam », appuyez sur « Créer et publier mon profil ». Un formulaire en plusieurs sections s'ouvre ; les étapes suivantes les expliquent.",
  "de": "Unter „Konto → Mein Imam-Profil“ tippen Sie auf „Profil erstellen und veröffentlichen“. Es öffnet sich ein Formular mit mehreren Abschnitten, die die nächsten Schritte erklären.",
  "tr": "“Hesabım → İmam profilim”de “Profilimi oluştur ve yayınla”ya basın. Birkaç bölümlük bir form açılır; sonraki adımlar bunları açıklar."
 },
 "الحقول التي عليها نجمة (*) إلزامية، والباقي اختياري لكنه يقوّي ملفك.": {
  "en": "Fields marked with an asterisk (*) are required; the others are optional but make your profile stronger.",
  "fr": "Les champs marqués d'un astérisque (*) sont obligatoires ; les autres sont facultatifs mais renforcent votre profil.",
  "de": "Mit Sternchen (*) markierte Felder sind Pflicht; die übrigen sind freiwillig, stärken aber Ihr Profil.",
  "tr": "Yıldızlı (*) alanlar zorunludur; diğerleri isteğe bağlıdır ama profilinizi güçlendirir."
 },
 "املأ ما تستطيع الآن، ويمكنك التعديل في أي وقت من «تعديل بيانات ملفي».": {
  "en": "Fill in what you can now; you can edit it any time with “Edit my profile details”.",
  "fr": "Remplissez ce que vous pouvez maintenant ; vous pourrez modifier à tout moment avec « Modifier mon profil ».",
  "de": "Füllen Sie jetzt aus, was Sie können; über „Profildaten bearbeiten“ ändern Sie es jederzeit.",
  "tr": "Şimdi doldurabildiğinizi doldurun; “Profil bilgilerimi düzenle” ile istediğiniz zaman değiştirebilirsiniz."
 },
 "المعلومات الشخصية والإقامة": {
  "en": "Personal details and residence",
  "fr": "Informations personnelles et résidence",
  "de": "Persönliche Angaben und Wohnort",
  "tr": "Kişisel bilgiler ve ikamet"
 },
 "اكتب اسمك كما تحب أن تراه المساجد، وعمرك وجنسيتك ومكان إقامتك الحالي.": {
  "en": "Write your name as you want mosques to see it, your age, nationality and where you currently live.",
  "fr": "Indiquez votre nom tel que vous souhaitez que les mosquées le voient, votre âge, votre nationalité et votre lieu de résidence actuel.",
  "de": "Geben Sie Ihren Namen so ein, wie Moscheen ihn sehen sollen, sowie Alter, Staatsangehörigkeit und aktuellen Wohnort.",
  "tr": "Adınızı camilerin görmesini istediğiniz şekilde, yaşınızı, uyruğunuzu ve şu anki ikamet yerinizi yazın."
 },
 "مكان الإقامة: المدينة ثم البلد.": {
  "en": "Place of residence: city, then country.",
  "fr": "Lieu de résidence : ville, puis pays.",
  "de": "Wohnort: Stadt, dann Land.",
  "tr": "İkamet yeri: önce şehir, sonra ülke."
 },
 "حدّد هل أنت مقيم في أوروبا، وهل لديك تأشيرة شنغن أو إقامة أوروبية، فهذا أول ما تسأل عنه المساجد.": {
  "en": "Say whether you live in Europe and whether you hold a Schengen visa or a European residence permit: it is the first thing mosques ask.",
  "fr": "Précisez si vous résidez en Europe et si vous avez un visa Schengen ou un titre de séjour européen : c'est la première question des mosquées.",
  "de": "Geben Sie an, ob Sie in Europa leben und ein Schengen-Visum oder eine europäische Aufenthaltserlaubnis haben – das fragen Moscheen als Erstes.",
  "tr": "Avrupa'da yaşayıp yaşamadığınızı ve Schengen vizeniz ya da Avrupa oturum izniniz olup olmadığını belirtin; camilerin ilk sorduğu budur."
 },
 "إن كانت لديك تأشيرة فاذكر نوعها وتاريخ انتهائها في «توضيح حالة التأشيرة».": {
  "en": "If you have a visa, give its type and expiry date in the visa details field.",
  "fr": "Si vous avez un visa, indiquez son type et sa date d'expiration dans les précisions sur le visa.",
  "de": "Wenn Sie ein Visum haben, nennen Sie Art und Ablaufdatum bei den Angaben zum Visum.",
  "tr": "Vizeniz varsa türünü ve bitiş tarihini vize açıklaması alanına yazın."
 },
 "الاسم: الشيخ عبد الرحمن الأنصاري — الإقامة: كولونيا، ألمانيا — التأشيرة: تأشيرة شنغن صالحة حتى مارس 2027": {
  "en": "Name: Sheikh Abdurrahman Al-Ansari — Residence: Cologne, Germany — Visa: Schengen visa valid until March 2027",
  "fr": "Nom : Cheikh Abderrahmane Al-Ansari — Résidence : Cologne, Allemagne — Visa : visa Schengen valable jusqu'en mars 2027",
  "de": "Name: Scheich Abdurrahman al-Ansari — Wohnort: Köln, Deutschland — Visum: Schengen-Visum gültig bis März 2027",
  "tr": "Ad: Şeyh Abdurrahman el-Ensârî — İkamet: Köln, Almanya — Vize: Mart 2027'ye kadar geçerli Schengen vizesi"
 },
 "حالة التفرغ والصفة": {
  "en": "Availability and role",
  "fr": "Disponibilité et fonction",
  "de": "Verfügbarkeit und Funktion",
  "tr": "Müsaitlik ve görev"
 },
 "أخبر المساجد متى تكون متاحاً، وبأي صفة تخدم المسجد.": {
  "en": "Tell mosques when you are available and in which role you serve.",
  "fr": "Indiquez aux mosquées quand vous êtes disponible et à quel titre vous servez.",
  "de": "Teilen Sie den Moscheen mit, wann Sie verfügbar sind und in welcher Funktion Sie dienen.",
  "tr": "Camilere ne zaman müsait olduğunuzu ve hangi görevde hizmet ettiğinizi bildirin."
 },
 "«متاح حالياً»: للإمامة الدائمة أو لرمضان.": {
  "en": "“Available now”: for a permanent post or for Ramadan.",
  "fr": "« Disponible maintenant » : pour un poste permanent ou pour le Ramadan.",
  "de": "„Jetzt verfügbar“: für eine feste Stelle oder für Ramadan.",
  "tr": "“Şu an müsait”: daimi görev veya Ramazan için."
 },
 "«متاح لرمضان فقط»: إن كنت تبحث عن صلاة التراويح وحدها.": {
  "en": "“Ramadan only”: if you are looking for Tarawih prayers only.",
  "fr": "« Ramadan uniquement » : si vous cherchez seulement la prière de Tarawih.",
  "de": "„Nur für Ramadan“: wenn Sie nur das Tarawih-Gebet suchen.",
  "tr": "“Yalnızca Ramazan”: sadece teravih namazı arıyorsanız."
 },
 "«ملتزم في رمضان، ومتاح للتعاقد بعده»: إن كنت مرتبطاً هذا الرمضان.": {
  "en": "“Committed in Ramadan, available for a contract afterwards”: if you are already engaged this Ramadan.",
  "fr": "« Engagé pendant le Ramadan, disponible pour un contrat ensuite » : si vous êtes déjà engagé ce Ramadan.",
  "de": "„Im Ramadan gebunden, danach für einen Vertrag verfügbar“: wenn Sie diesen Ramadan schon gebunden sind.",
  "tr": "“Ramazan'da görevli, sonrasında sözleşmeye müsait”: bu Ramazan zaten bir göreviniz varsa."
 },
 "الصفة: إمام وخطيب، أو خطيب فقط، أو محفّظ… ويمكن اختيار أكثر من صفة.": {
  "en": "Role: imam and preacher, preacher only, Quran teacher… You can choose more than one.",
  "fr": "Fonction : imam et prédicateur, prédicateur seulement, enseignant du Coran… Vous pouvez en choisir plusieurs.",
  "de": "Funktion: Imam und Prediger, nur Prediger, Koranlehrer … Mehrfachauswahl ist möglich.",
  "tr": "Görev: imam-hatip, yalnızca hatip, hafızlık hocası… Birden fazla seçebilirsiniz."
 },
 "حدّث حالتك كلما تغيّرت، حتى لا تتواصل معك المساجد وأنت غير متاح.": {
  "en": "Update your status whenever it changes, so mosques don't contact you when you are not available.",
  "fr": "Mettez votre statut à jour dès qu'il change, pour que les mosquées ne vous contactent pas quand vous n'êtes pas disponible.",
  "de": "Aktualisieren Sie Ihren Status bei jeder Änderung, damit Moscheen Sie nicht kontaktieren, wenn Sie nicht verfügbar sind.",
  "tr": "Durumunuz değiştikçe güncelleyin ki müsait değilken camiler size ulaşmasın."
 },
 "الشواهد والإجازات والرواية": {
  "en": "Certificates, ijazas and riwaya",
  "fr": "Certificats, ijazas et riwaya",
  "de": "Zeugnisse, Idschazas und Riwaya",
  "tr": "Belgeler, icazetler ve rivayet"
 },
 "اذكر مؤهلك العلمي الرئيسي والرواية التي تتقنها، ثم أضف كل شهادة أو إجازة في سطر مستقل.": {
  "en": "Give your main qualification and the riwaya you master, then add each certificate or ijaza on its own line.",
  "fr": "Indiquez votre diplôme principal et la riwaya que vous maîtrisez, puis ajoutez chaque certificat ou ijaza sur une ligne distincte.",
  "de": "Nennen Sie Ihren wichtigsten Abschluss und die Riwaya, die Sie beherrschen, und tragen Sie jedes Zeugnis oder jede Idschaza in eine eigene Zeile ein.",
  "tr": "Ana niteliğinizi ve iyi bildiğiniz rivayeti yazın, ardından her belge veya icazeti ayrı bir satıra ekleyin."
 },
 "لكل شهادة: اسمها، والجهة المانحة أو الشيخ، والسنة.": {
  "en": "For each certificate: its name, the issuing institution or sheikh, and the year.",
  "fr": "Pour chaque certificat : son intitulé, l'organisme ou le cheikh qui l'a délivré, et l'année.",
  "de": "Für jedes Zeugnis: Bezeichnung, ausstellende Stelle oder Scheich und Jahr.",
  "tr": "Her belge için: adı, veren kurum veya şeyh ve yılı."
 },
 "يمكنك إرفاق صور الشهادات، وتراها الإدارة فقط للتحقق.": {
  "en": "You can attach pictures of your certificates; only the administration sees them, to verify.",
  "fr": "Vous pouvez joindre des photos de vos certificats ; seule l'administration les voit, pour vérification.",
  "de": "Sie können Fotos Ihrer Zeugnisse anhängen; nur die Verwaltung sieht sie zur Prüfung.",
  "tr": "Belgelerinizin fotoğraflarını ekleyebilirsiniz; doğrulama için yalnızca yönetim görür."
 },
 "إجازة برواية ورش عن نافع بالسند المتصل — معهد الإمام نافع، مكناس — 2012": {
  "en": "Ijaza in the riwaya of Warsh from Nafi' with a connected chain — Imam Nafi' Institute, Meknes — 2012",
  "fr": "Ijaza dans la riwaya de Warsh d'après Nâfi' avec chaîne continue — Institut Imam Nâfi', Meknès — 2012",
  "de": "Idschaza in der Riwaya Warsch nach Nafi' mit lückenloser Überlieferungskette — Imam-Nafi'-Institut, Meknès — 2012",
  "tr": "Muttasıl senetle Nâfi' kanalıyla Verş rivayeti icazeti — İmam Nâfi' Enstitüsü, Meknes — 2012"
 },
 "الصورة وبيانات التواصل": {
  "en": "Photo and contact details",
  "fr": "Photo et coordonnées",
  "de": "Foto und Kontaktdaten",
  "tr": "Fotoğraf ve iletişim bilgileri"
 },
 "أضف صورة شخصية واضحة، ورقم هاتفك وواتساب وبريدك الإلكتروني.": {
  "en": "Add a clear photo, your phone and WhatsApp numbers and your e-mail address.",
  "fr": "Ajoutez une photo nette, vos numéros de téléphone et WhatsApp et votre e-mail.",
  "de": "Fügen Sie ein deutliches Foto, Telefon- und WhatsApp-Nummer sowie Ihre E-Mail hinzu.",
  "tr": "Net bir fotoğraf, telefon ve WhatsApp numaranızı ve e-posta adresinizi ekleyin."
 },
 "اختر صورة حقيقية واضحة بلباس لائق؛ فالملف بصورة يلفت انتباه المساجد أكثر.": {
  "en": "Choose a real, clear photo in proper attire: profiles with a photo get more attention from mosques.",
  "fr": "Choisissez une vraie photo nette, en tenue correcte : un profil avec photo attire davantage les mosquées.",
  "de": "Wählen Sie ein echtes, deutliches Foto in angemessener Kleidung – Profile mit Foto fallen Moscheen eher auf.",
  "tr": "Uygun kıyafetle gerçek ve net bir fotoğraf seçin; fotoğraflı profiller camilerin daha çok dikkatini çeker."
 },
 "اختر الدولة من القائمة ثم اكتب الرقم، فيُحفظ بالمفتاح الدولي.": {
  "en": "Choose the country from the list, then type the number: it is saved with the international code.",
  "fr": "Choisissez le pays dans la liste puis saisissez le numéro : il est enregistré avec l'indicatif international.",
  "de": "Wählen Sie das Land aus der Liste und geben Sie die Nummer ein – sie wird mit internationaler Vorwahl gespeichert.",
  "tr": "Listeden ülkeyi seçip numarayı yazın; uluslararası kodla kaydedilir."
 },
 "بيانات تواصلك محمية: لا تراها إلا المساجد التي وثّقتها الإدارة، ولا تظهر للزوار.": {
  "en": "Your contact details are protected: only mosques verified by the administration see them; visitors never do.",
  "fr": "Vos coordonnées sont protégées : seules les mosquées vérifiées par l'administration les voient, jamais les visiteurs.",
  "de": "Ihre Kontaktdaten sind geschützt: Nur von der Verwaltung verifizierte Moscheen sehen sie, Besucher nie.",
  "tr": "İletişim bilgileriniz korunur: Yalnızca yönetimin doğruladığı camiler görür; ziyaretçiler göremez."
 },
 "النبذة والسيرة الذاتية": {
  "en": "Bio and CV",
  "fr": "Présentation et CV",
  "de": "Kurzvorstellung und Lebenslauf",
  "tr": "Tanıtım ve özgeçmiş"
 },
 "اكتب نبذة قصيرة من ثلاثة إلى خمسة أسطر: خبرتك، وما تتقنه، وما تقدّمه للمسجد.": {
  "en": "Write a short bio of three to five lines: your experience, what you master and what you offer the mosque.",
  "fr": "Rédigez une courte présentation de trois à cinq lignes : votre expérience, ce que vous maîtrisez et ce que vous apportez à la mosquée.",
  "de": "Schreiben Sie drei bis fünf Zeilen über Ihre Erfahrung, Ihre Stärken und was Sie der Moschee bieten.",
  "tr": "Üç ila beş satırlık kısa bir tanıtım yazın: tecrübeniz, iyi bildikleriniz ve camiye neler sunduğunuz."
 },
 "أضف خبراتك: أين أممت أو خطبت أو حفّظت القرآن، ومن أي سنة إلى أي سنة.": {
  "en": "Add your experience: where you led prayers, preached or taught the Quran, and from which year to which.",
  "fr": "Ajoutez votre expérience : où vous avez dirigé la prière, prêché ou enseigné le Coran, et de quelle année à quelle année.",
  "de": "Tragen Sie Ihre Erfahrung ein: wo Sie vorgebetet, gepredigt oder Koran unterrichtet haben, von welchem bis zu welchem Jahr.",
  "tr": "Tecrübenizi ekleyin: nerede imamlık, hatiplik veya Kur'an hocalığı yaptınız, hangi yıldan hangi yıla."
 },
 "يمكنك إضافة رابط فيديو على يوتيوب لتلاوتك أو خطبتك.": {
  "en": "You can add a YouTube link to a video of your recitation or sermon.",
  "fr": "Vous pouvez ajouter un lien YouTube vers une vidéo de votre récitation ou de votre sermon.",
  "de": "Sie können einen YouTube-Link zu einem Video Ihrer Rezitation oder Predigt hinzufügen.",
  "tr": "Kıraatinizin veya hutbenizin YouTube video bağlantısını ekleyebilirsiniz."
 },
 "مثال على نبذة": {
  "en": "Example bio",
  "fr": "Exemple de présentation",
  "de": "Beispiel für eine Kurzvorstellung",
  "tr": "Örnek tanıtım"
 },
 "إمام وخطيب منذ أكثر من عشر سنوات، حافظ لكتاب الله برواية ورش، أدرّس التجويد للكبار والصغار، وأحرص على خطبة واضحة قريبة من واقع المسلمين في أوروبا.": {
  "en": "Imam and preacher for more than ten years, I know the Quran by heart in the riwaya of Warsh, teach tajwid to adults and children, and aim for clear sermons close to the lives of Muslims in Europe.",
  "fr": "Imam et prédicateur depuis plus de dix ans, je connais le Coran par cœur selon la riwaya de Warsh, j'enseigne le tajwid aux adultes et aux enfants, et je veille à des sermons clairs, proches de la vie des musulmans en Europe.",
  "de": "Seit über zehn Jahren Imam und Prediger, Hafiz des Korans in der Riwaya Warsch; ich unterrichte Tadschwid für Erwachsene und Kinder und lege Wert auf klare Predigten nah am Leben der Muslime in Europa.",
  "tr": "On yılı aşkın süredir imam-hatibim, Kur'an'ı Verş rivayetiyle ezbere biliyorum, büyüklere ve küçüklere tecvit öğretiyorum ve Avrupa'daki Müslümanların hayatına yakın, açık hutbeler vermeye özen gösteriyorum."
 },
 "في «ملفي الشخصي كإمام» قسم «عيّنة التلاوة»: اضغط «تسجيل جديد» وسجّل من هاتفك مباشرة، أو ارفع ملفاً صوتياً.": {
  "en": "In “My imam profile” there is a “Recitation sample” section: press “New recording” and record straight from your phone, or upload an audio file.",
  "fr": "Dans « Mon profil d'imam », section « Extrait de récitation » : appuyez sur « Nouvel enregistrement » et enregistrez directement avec votre téléphone, ou envoyez un fichier audio.",
  "de": "In „Mein Imam-Profil“ gibt es den Abschnitt „Rezitationsprobe“: Tippen Sie auf „Neue Aufnahme“ und nehmen Sie direkt mit dem Handy auf, oder laden Sie eine Audiodatei hoch.",
  "tr": "“İmam profilim”de “Kıraat örneği” bölümü var: “Yeni kayıt”a basıp doğrudan telefonunuzla kaydedin ya da bir ses dosyası yükleyin."
 },
 "المدة القصوى 60 ثانية.": {
  "en": "Maximum length: 60 seconds.",
  "fr": "Durée maximale : 60 secondes.",
  "de": "Höchstdauer: 60 Sekunden.",
  "tr": "En fazla 60 saniye."
 },
 "اختر ما تتلوه (الفاتحة، سورة قصيرة، مقطع…) وعنواناً له.": {
  "en": "Choose what you recite (Al-Fatiha, a short surah, a passage…) and give it a title.",
  "fr": "Choisissez ce que vous récitez (Al-Fâtiha, une courte sourate, un passage…) et donnez-lui un titre.",
  "de": "Wählen Sie, was Sie rezitieren (al-Fatiha, eine kurze Sure, ein Abschnitt …), und geben Sie einen Titel an.",
  "tr": "Ne okuduğunuzu (Fâtiha, kısa bir sure, bir bölüm…) seçin ve bir başlık verin."
 },
 "اختر من يستطيع السماع: كل زوار المنصة، أو المساجد الموثقة فقط.": {
  "en": "Choose who can listen: every visitor, or verified mosques only.",
  "fr": "Choisissez qui peut écouter : tous les visiteurs, ou seulement les mosquées vérifiées.",
  "de": "Wählen Sie, wer zuhören darf: alle Besucher oder nur verifizierte Moscheen.",
  "tr": "Kimlerin dinleyebileceğini seçin: tüm ziyaretçiler veya yalnızca doğrulanmış camiler."
 },
 "سجّل في مكان هادئ، واجعل الهاتف على بُعد شبر من فمك، واختر مقطعاً تتقنه مثل الفاتحة أو أواخر سورة البقرة.": {
  "en": "Record in a quiet place, hold the phone a hand's width from your mouth, and choose a passage you master, such as Al-Fatiha or the end of Al-Baqara.",
  "fr": "Enregistrez dans un endroit calme, téléphone à une main de votre bouche, et choisissez un passage que vous maîtrisez, comme Al-Fâtiha ou la fin d'Al-Baqara.",
  "de": "Nehmen Sie an einem ruhigen Ort auf, das Handy eine Handbreit vom Mund entfernt, und wählen Sie einen Abschnitt, den Sie beherrschen, etwa al-Fatiha oder das Ende von al-Baqara.",
  "tr": "Sessiz bir yerde kaydedin, telefonu ağzınızdan bir karış uzakta tutun ve iyi bildiğiniz bir bölüm seçin; Fâtiha veya Bakara suresinin sonu gibi."
 },
 "المراجعة وقائمة «أكمل ملفك»": {
  "en": "Review and the “Complete your profile” list",
  "fr": "Vérification et liste « Complétez votre profil »",
  "de": "Prüfung und die Liste „Vervollständigen Sie Ihr Profil“",
  "tr": "İnceleme ve “Profilinizi tamamlayın” listesi"
 },
 "بعد الحفظ تراجع الإدارة ملفك، ثم يظهر للمساجد في «الأئمة المتاحون».": {
  "en": "After you save, the administration reviews your profile; then it appears to mosques under “Available imams”.",
  "fr": "Après l'enregistrement, l'administration vérifie votre profil ; il apparaît ensuite aux mosquées dans « Imams disponibles ».",
  "de": "Nach dem Speichern prüft die Verwaltung Ihr Profil; danach erscheint es für Moscheen unter „Verfügbare Imame“.",
  "tr": "Kaydettikten sonra yönetim profilinizi inceler; ardından camilere “Müsait imamlar”da görünür."
 },
 "في «ملفي الشخصي كإمام» تجد نسبة اكتمال ملفك وما ينقصه.": {
  "en": "In “My imam profile” you see how complete your profile is and what is missing.",
  "fr": "Dans « Mon profil d'imam », vous voyez le taux de complétion de votre profil et ce qui manque.",
  "de": "In „Mein Imam-Profil“ sehen Sie, wie vollständig Ihr Profil ist und was fehlt.",
  "tr": "“İmam profilim”de profilinizin ne kadar tamamlandığını ve neyin eksik olduğunu görürsünüz."
 },
 "زر «أضف» بجانب كل عنصر ناقص يأخذك إليه مباشرة.": {
  "en": "The “Add” button next to each missing item takes you straight to it.",
  "fr": "Le bouton « Ajouter » à côté de chaque élément manquant vous y mène directement.",
  "de": "Die Schaltfläche „Hinzufügen“ neben jedem fehlenden Punkt führt Sie direkt dorthin.",
  "tr": "Her eksik öğenin yanındaki “Ekle” düğmesi sizi doğrudan oraya götürür."
 },
 "يمكنك «إيقاف النشر مؤقتاً» متى شئت، ثم إعادة النشر.": {
  "en": "You can “Pause publishing” whenever you like and publish again later.",
  "fr": "Vous pouvez « Suspendre la publication » quand vous voulez, puis republier.",
  "de": "Sie können jederzeit „Veröffentlichung pausieren“ und später wieder veröffentlichen.",
  "tr": "İstediğiniz zaman “Yayını duraklat” diyebilir, sonra yeniden yayınlayabilirsiniz."
 },
 "سيرتك الذاتية صورةً أو PDF": {
  "en": "Your CV as an image or PDF",
  "fr": "Votre CV en image ou en PDF",
  "de": "Ihr Lebenslauf als Bild oder PDF",
  "tr": "Özgeçmişiniz görsel veya PDF olarak"
 },
 "افتح ملفك، ثم استعمل الأزرار في أعلاه: نسخ الرابط، تحميل كصورة، تحميل PDF، أو المشاركة على واتساب.": {
  "en": "Open your profile and use the buttons at the top: copy the link, download as an image, download a PDF, or share on WhatsApp.",
  "fr": "Ouvrez votre profil et utilisez les boutons en haut : copier le lien, télécharger en image, télécharger en PDF ou partager sur WhatsApp.",
  "de": "Öffnen Sie Ihr Profil und nutzen Sie die Schaltflächen oben: Link kopieren, als Bild herunterladen, als PDF herunterladen oder über WhatsApp teilen.",
  "tr": "Profilinizi açın ve üstteki düğmeleri kullanın: bağlantıyı kopyala, görsel olarak indir, PDF indir veya WhatsApp'ta paylaş."
 },
 "السيرة مصمّمة بشكل احترافي، ويمكنك نشرها على وسائل التواصل أو إرسالها للمساجد.": {
  "en": "The CV has a professional design; you can post it on social media or send it to mosques.",
  "fr": "Le CV a une mise en page professionnelle ; vous pouvez le publier sur les réseaux sociaux ou l'envoyer aux mosquées.",
  "de": "Der Lebenslauf ist professionell gestaltet; Sie können ihn in sozialen Netzwerken teilen oder an Moscheen senden.",
  "tr": "Özgeçmiş profesyonel bir tasarıma sahiptir; sosyal medyada paylaşabilir veya camilere gönderebilirsiniz."
 },
 "في السيرة رمز QR يفتح ملفك الكامل على المنصة.": {
  "en": "The CV contains a QR code that opens your full profile on the platform.",
  "fr": "Le CV contient un code QR qui ouvre votre profil complet sur la plateforme.",
  "de": "Der Lebenslauf enthält einen QR-Code, der Ihr vollständiges Profil auf der Plattform öffnet.",
  "tr": "Özgeçmişte, platformdaki tam profilinizi açan bir QR kod bulunur."
 },
 "إعلانات المساجد والتقديم": {
  "en": "Mosque listings and applying",
  "fr": "Annonces des mosquées et candidature",
  "de": "Moschee-Anzeigen und Bewerbung",
  "tr": "Cami ilanları ve başvuru"
 },
 "في «إعلانات المساجد» ترى ما تحتاجه كل مسجد: نوع الإمامة، والرواية المطلوبة، والسكن، والمقابل. اضغط «التقديم» واكتب رسالة قصيرة، فيصل ملفك كاملاً إلى لجنة المسجد.": {
  "en": "Under “Mosque ads” you see what each mosque needs: the type of post, the riwaya required, housing and pay. Press “Apply” and write a short message; your full profile reaches the mosque committee.",
  "fr": "Dans « Annonces des mosquées », vous voyez les besoins de chaque mosquée : type de poste, riwaya demandée, logement et rémunération. Appuyez sur « Postuler » et écrivez un court message : votre profil complet parvient au comité de la mosquée.",
  "de": "Unter „Moschee-Anzeigen“ sehen Sie, was jede Moschee sucht: Art der Stelle, verlangte Riwaya, Unterkunft und Vergütung. Tippen Sie auf „Bewerben“ und schreiben Sie eine kurze Nachricht – Ihr vollständiges Profil geht an den Moscheevorstand.",
  "tr": "“Cami ilanları”nda her caminin ihtiyacını görürsünüz: görev türü, istenen rivayet, konaklama ve ücret. “Başvur”a basıp kısa bir mesaj yazın; tam profiliniz cami yönetimine ulaşır."
 },
 "اقرأ الإعلان كاملاً وشروطه قبل التقديم.": {
  "en": "Read the whole listing and its requirements before applying.",
  "fr": "Lisez toute l'annonce et ses conditions avant de postuler.",
  "de": "Lesen Sie die ganze Anzeige und ihre Anforderungen, bevor Sie sich bewerben.",
  "tr": "Başvurmadan önce ilanın tamamını ve şartlarını okuyun."
 },
 "بيانات تواصل المساجد تظهر لك بعد موافقة الإدارة على ملفك.": {
  "en": "Mosques' contact details become visible once the administration has approved your profile.",
  "fr": "Les coordonnées des mosquées deviennent visibles une fois votre profil approuvé par l'administration.",
  "de": "Die Kontaktdaten der Moscheen sehen Sie, sobald die Verwaltung Ihr Profil freigegeben hat.",
  "tr": "Camilerin iletişim bilgileri, profiliniz yönetimce onaylandıktan sonra görünür."
 },
 "مثال على رسالة التقديم": {
  "en": "Example application message",
  "fr": "Exemple de message de candidature",
  "de": "Beispiel für eine Bewerbungsnachricht",
  "tr": "Örnek başvuru mesajı"
 },
 "السلام عليكم ورحمة الله، أنا إمام وخطيب مقيم في ألمانيا، أحفظ القرآن برواية ورش وحفص، وأخطب بالعربية والألمانية. يسعدني أن أخدم مسجدكم في خطبة الجمعة، وسيرتي وتلاوتي في ملفي.": {
  "en": "Assalamu alaikum wa rahmatullah. I am an imam and preacher living in Germany; I know the Quran by heart in the riwayas of Warsh and Hafs and preach in Arabic and German. I would be glad to serve your mosque for the Friday sermon; my CV and recitation are in my profile.",
  "fr": "Assalamou alaykoum wa rahmatoullah. Je suis imam et prédicateur résidant en Allemagne ; je connais le Coran selon les riwayas de Warsh et Hafs et je prêche en arabe et en allemand. Je serais heureux de servir votre mosquée pour le sermon du vendredi ; mon CV et ma récitation sont dans mon profil.",
  "de": "Assalamu alaikum wa rahmatullah. Ich bin Imam und Prediger mit Wohnsitz in Deutschland, Hafiz in den Riwayas Warsch und Hafs, und predige auf Arabisch und Deutsch. Gern diene ich Ihrer Moschee bei der Freitagspredigt; Lebenslauf und Rezitation finden Sie in meinem Profil.",
  "tr": "Esselâmü aleyküm ve rahmetullah. Almanya'da yaşayan bir imam-hatibim; Kur'an'ı Verş ve Hafs rivayetleriyle ezbere biliyorum, Arapça ve Almanca hutbe veriyorum. Cuma hutbesi için caminize hizmet etmekten memnuniyet duyarım; özgeçmişim ve kıraatim profilimde."
 },
 "طلباتي والرسائل والمقابلات": {
  "en": "My applications, messages and interviews",
  "fr": "Mes candidatures, messages et entretiens",
  "de": "Meine Bewerbungen, Nachrichten und Gespräche",
  "tr": "Başvurularım, mesajlar ve mülakatlar"
 },
 "تتابع طلباتك وحالتها في «طلباتي». وعندما يطلب مسجد التواصل معك يصلك الموعد ووسيلة التواصل في «علبة الرسائل».": {
  "en": "Follow your applications and their status under “My applications”. When a mosque wants to talk with you, the time and the way to reach you arrive in “Messages”.",
  "fr": "Suivez vos candidatures et leur statut dans « Mes candidatures ». Quand une mosquée souhaite échanger avec vous, le rendez-vous et le moyen de contact arrivent dans « Messages ».",
  "de": "Ihre Bewerbungen und deren Status verfolgen Sie unter „Meine Bewerbungen“. Möchte eine Moschee Kontakt aufnehmen, kommen Termin und Kontaktweg unter „Nachrichten“ an.",
  "tr": "Başvurularınızı ve durumlarını “Başvurularım”dan takip edin. Bir cami sizinle görüşmek istediğinde, zaman ve iletişim yolu “Mesajlar”a gelir."
 },
 "يظهر رقم أحمر على «حسابي» عند وصول رسالة جديدة.": {
  "en": "A red number appears on “Account” when a new message arrives.",
  "fr": "Un chiffre rouge apparaît sur « Compte » à l'arrivée d'un nouveau message.",
  "de": "Bei einer neuen Nachricht erscheint eine rote Zahl auf „Konto“.",
  "tr": "Yeni mesaj geldiğinde “Hesabım” üzerinde kırmızı bir sayı görünür."
 },
 "يمكنك الرد مباشرة من داخل المنصة.": {
  "en": "You can reply directly within the platform.",
  "fr": "Vous pouvez répondre directement depuis la plateforme.",
  "de": "Sie können direkt auf der Plattform antworten.",
  "tr": "Doğrudan platform içinden yanıt verebilirsiniz."
 },
 "ولأي سؤال أو مشكلة اضغط «مراسلة الإدارة».": {
  "en": "For any question or problem, press “Contact the team”.",
  "fr": "Pour toute question ou problème, appuyez sur « Contacter l'équipe ».",
  "de": "Bei Fragen oder Problemen tippen Sie auf „Team kontaktieren“.",
  "tr": "Her türlü soru veya sorun için “Yönetime yaz”a basın."
 },
 "نوع الحساب (إمام أو مسجد) لا يمكن تغييره لاحقاً.": {
  "en": "The account type (imam or mosque) cannot be changed later.",
  "fr": "Le type de compte (imam ou mosquée) ne peut pas être modifié ensuite.",
  "de": "Die Kontoart (Imam oder Moschee) lässt sich später nicht ändern.",
  "tr": "Hesap türü (imam veya cami) sonradan değiştirilemez."
 },
 "يمكن لحساب واحد أن ينشر إعلانات لأكثر من مسجد.": {
  "en": "One account can publish listings for more than one mosque.",
  "fr": "Un même compte peut publier des annonces pour plusieurs mosquées.",
  "de": "Ein Konto kann Anzeigen für mehrere Moscheen veröffentlichen.",
  "tr": "Tek bir hesap birden fazla cami için ilan yayınlayabilir."
 },
 "نشر إعلان المسجد: المعلومات": {
  "en": "Publishing the mosque's listing: the details",
  "fr": "Publier l'annonce de la mosquée : les informations",
  "de": "Die Moschee-Anzeige veröffentlichen: die Angaben",
  "tr": "Cami ilanını yayınlama: bilgiler"
 },
 "من «حسابي ← إعلاناتي» اضغطوا «إضافة إعلان جديد»، واكتبوا اسم المسجد، والاسم القانوني للجمعية، والدولة والمدينة والعنوان.": {
  "en": "In “Account → My ads” press “Add a new ad” and enter the mosque's name, the association's legal name, the country, city and address.",
  "fr": "Dans « Compte → Mes annonces », appuyez sur « Ajouter une annonce » et indiquez le nom de la mosquée, le nom légal de l'association, le pays, la ville et l'adresse.",
  "de": "Unter „Konto → Meine Anzeigen“ tippen Sie auf „Neue Anzeige hinzufügen“ und geben Name der Moschee, offiziellen Vereinsnamen, Land, Stadt und Adresse ein.",
  "tr": "“Hesabım → İlanlarım”da “Yeni ilan ekle”ye basın; caminin adını, derneğin resmî adını, ülkeyi, şehri ve adresi yazın."
 },
 "صورة المسجد اختيارية، لكنها تجعل الإعلان أوضح وأكثر ثقة.": {
  "en": "A photo of the mosque is optional, but it makes the listing clearer and more trustworthy.",
  "fr": "La photo de la mosquée est facultative, mais elle rend l'annonce plus claire et plus fiable.",
  "de": "Ein Foto der Moschee ist freiwillig, macht die Anzeige aber klarer und vertrauenswürdiger.",
  "tr": "Cami fotoğrafı isteğe bağlıdır ama ilanı daha anlaşılır ve güvenilir kılar."
 },
 "اسم المسؤول ورقم الهاتف أو واتساب والبريد: لا يراها إلا الأئمة الذين وافقت الإدارة على ملفاتهم.": {
  "en": "The contact person, phone or WhatsApp number and e-mail are only visible to imams whose profile the administration approved.",
  "fr": "Le responsable, le numéro de téléphone ou WhatsApp et l'e-mail ne sont visibles que par les imams dont le profil a été approuvé.",
  "de": "Ansprechpartner, Telefon- oder WhatsApp-Nummer und E-Mail sehen nur Imame, deren Profil die Verwaltung freigegeben hat.",
  "tr": "Sorumlu kişi, telefon veya WhatsApp numarası ve e-posta yalnızca profili yönetimce onaylanmış imamlara görünür."
 },
 "نوع الاحتياج والرواية": {
  "en": "Type of need and riwaya",
  "fr": "Type de besoin et riwaya",
  "de": "Art des Bedarfs und Riwaya",
  "tr": "İhtiyaç türü ve rivayet"
 },
 "حدّدوا ما تبحثون عنه بالضبط، فهو أول ما يقرؤه الإمام.": {
  "en": "Say exactly what you are looking for: it is the first thing an imam reads.",
  "fr": "Précisez exactement ce que vous cherchez : c'est la première chose que lit l'imam.",
  "de": "Geben Sie genau an, was Sie suchen – das liest ein Imam zuerst.",
  "tr": "Tam olarak ne aradığınızı belirtin; imamın ilk okuduğu şey budur."
 },
 "نوع الاحتياج: إمام دائم، أو إمام لصلاة التراويح، أو خطيب جمعة…": {
  "en": "Type of need: a permanent imam, an imam for Tarawih, a Friday preacher…",
  "fr": "Type de besoin : imam permanent, imam pour les Tarawih, prédicateur du vendredi…",
  "de": "Art des Bedarfs: fester Imam, Imam für Tarawih, Freitagsprediger …",
  "tr": "İhtiyaç türü: daimi imam, teravih imamı, cuma hatibi…"
 },
 "الرواية القرآنية المطلوبة.": {
  "en": "The Quranic riwaya required.",
  "fr": "La riwaya coranique demandée.",
  "de": "Die verlangte Koran-Riwaya.",
  "tr": "İstenen Kur'an rivayeti."
 },
 "حالة الإعلان: نشط يستقبل الطلبات، أو مغلق.": {
  "en": "Listing status: active and receiving applications, or closed.",
  "fr": "Statut de l'annonce : active (reçoit des candidatures) ou fermée.",
  "de": "Status der Anzeige: aktiv (nimmt Bewerbungen an) oder geschlossen.",
  "tr": "İlan durumu: başvuru alan aktif ilan veya kapalı."
 },
 "الشروط والتفاصيل والمزايا": {
  "en": "Requirements, details and benefits",
  "fr": "Conditions, détails et avantages",
  "de": "Anforderungen, Details und Leistungen",
  "tr": "Şartlar, ayrıntılar ve imkânlar"
 },
 "اختاروا الشروط الواجب توفرها في الإمام، واذكروا الراتب والمزايا والسكن بوضوح.": {
  "en": "Choose the requirements the imam must meet, and state the salary, benefits and housing clearly.",
  "fr": "Choisissez les conditions que l'imam doit remplir et indiquez clairement le salaire, les avantages et le logement.",
  "de": "Wählen Sie die Anforderungen an den Imam und nennen Sie Gehalt, Leistungen und Unterkunft klar.",
  "tr": "İmamda bulunması gereken şartları seçin; maaşı, imkânları ve konaklamayı açıkça belirtin."
 },
 "الإعلان الواضح في المقابل والسكن يجذب الأئمة الجادّين ويوفّر عليكم الأسئلة.": {
  "en": "A listing that is clear about pay and housing attracts serious imams and saves you questions.",
  "fr": "Une annonce claire sur la rémunération et le logement attire des imams sérieux et vous évite des questions.",
  "de": "Eine Anzeige mit klaren Angaben zu Vergütung und Unterkunft zieht ernsthafte Imame an und erspart Rückfragen.",
  "tr": "Ücret ve konaklama konusunda açık bir ilan ciddi imamları çeker ve sizi sorulardan kurtarır."
 },
 "اكتبوا في التفاصيل ما يميّز مسجدكم والمهام المطلوبة من الإمام.": {
  "en": "In the details, describe what makes your mosque special and the imam's duties.",
  "fr": "Dans les détails, décrivez ce qui distingue votre mosquée et les missions de l'imam.",
  "de": "Beschreiben Sie in den Details, was Ihre Moschee auszeichnet und welche Aufgaben der Imam hat.",
  "tr": "Ayrıntılarda caminizi farklı kılanı ve imamdan beklenen görevleri yazın."
 },
 "مثال على تفاصيل الإعلان": {
  "en": "Example listing details",
  "fr": "Exemple de détails d'annonce",
  "de": "Beispiel für Anzeigendetails",
  "tr": "Örnek ilan ayrıntıları"
 },
 "مسجد يتسع لـ 600 مصلٍّ في وسط دوسلدورف. نبحث عن إمام حافظ برواية ورش لصلاة التراويح وقيام الليل في رمضان، مع درس قصير بعد العصر. يوفر المسجد السكن وتذكرة السفر ومكافأة مجزية.": {
  "en": "A mosque for 600 worshippers in central Düsseldorf. We are looking for a hafiz imam in the riwaya of Warsh for Tarawih and night prayers in Ramadan, with a short lesson after Asr. The mosque provides housing, the travel ticket and a generous honorarium.",
  "fr": "Mosquée de 600 fidèles au centre de Düsseldorf. Nous cherchons un imam hafiz selon la riwaya de Warsh pour les Tarawih et la prière de nuit pendant le Ramadan, avec une courte leçon après Asr. La mosquée fournit le logement, le billet de voyage et une rémunération généreuse.",
  "de": "Moschee für 600 Betende im Zentrum von Düsseldorf. Wir suchen einen Imam, Hafiz in der Riwaya Warsch, für Tarawih und Nachtgebete im Ramadan, mit einer kurzen Lektion nach Asr. Die Moschee stellt Unterkunft, Reiseticket und eine großzügige Vergütung.",
  "tr": "Düsseldorf merkezinde 600 kişilik bir cami. Ramazan'da teravih ve gece namazları için Verş rivayetiyle hafız bir imam arıyoruz; ikindiden sonra kısa bir ders de olacak. Cami konaklama, yol bileti ve cömert bir ücret sağlıyor."
 },
 "المراجعة وتوثيق الحساب": {
  "en": "Review and account verification",
  "fr": "Vérification et validation du compte",
  "de": "Prüfung und Verifizierung des Kontos",
  "tr": "İnceleme ve hesap doğrulama"
 },
 "تراجع الإدارة الإعلان قبل نشره، ثم يظهر عليه «معتمد ومنشور».": {
  "en": "The administration reviews the listing before publishing it; it is then marked as approved and published.",
  "fr": "L'administration vérifie l'annonce avant publication ; elle est ensuite marquée comme approuvée et publiée.",
  "de": "Die Verwaltung prüft die Anzeige vor der Veröffentlichung; danach ist sie als freigegeben und veröffentlicht markiert.",
  "tr": "Yönetim ilanı yayından önce inceler; ardından ilan onaylanmış ve yayında olarak işaretlenir."
 },
 "بعد أول موافقة يصبح حسابكم «مسجداً موثّقاً»، فتظهر لكم أرقام الأئمة وبريدهم.": {
  "en": "After the first approval your account becomes a “verified mosque”, and imams' phone numbers and e-mails become visible to you.",
  "fr": "Après la première validation, votre compte devient une « mosquée vérifiée » et les numéros et e-mails des imams vous deviennent visibles.",
  "de": "Nach der ersten Freigabe wird Ihr Konto zur „verifizierten Moschee“, und Sie sehen Telefonnummern und E-Mails der Imame.",
  "tr": "İlk onaydan sonra hesabınız “doğrulanmış cami” olur ve imamların telefon ve e-postalarını görürsünüz."
 },
 "من «إعلاناتي» تعدّلون الإعلان، وترون عدد الأئمة المتقدمين إليه.": {
  "en": "Under “My ads” you edit the listing and see how many imams applied.",
  "fr": "Dans « Mes annonces », vous modifiez l'annonce et voyez combien d'imams ont postulé.",
  "de": "Unter „Meine Anzeigen“ bearbeiten Sie die Anzeige und sehen, wie viele Imame sich beworben haben.",
  "tr": "“İlanlarım”da ilanı düzenler ve kaç imamın başvurduğunu görürsünüz."
 },
 "عندما تجدون إماماً أغلقوا الإعلان حتى لا تصلكم طلبات جديدة.": {
  "en": "Once you have found an imam, close the listing so no new applications arrive.",
  "fr": "Une fois l'imam trouvé, fermez l'annonce pour ne plus recevoir de candidatures.",
  "de": "Sobald Sie einen Imam gefunden haben, schließen Sie die Anzeige, damit keine neuen Bewerbungen kommen.",
  "tr": "İmam bulduğunuzda yeni başvuru gelmemesi için ilanı kapatın."
 },
 "تصفّح الأئمة والبحث المتقدم": {
  "en": "Browsing imams and advanced search",
  "fr": "Parcourir les imams et recherche avancée",
  "de": "Imame durchsuchen und erweiterte Suche",
  "tr": "İmamlara göz atma ve gelişmiş arama"
 },
 "في «الأئمة المتاحون» تجدون الأئمة الذين وافقت عليهم الإدارة. ابحثوا بالاسم أو الجنسية أو المدينة.": {
  "en": "Under “Available imams” you find the imams approved by the administration. Search by name, nationality or city.",
  "fr": "Dans « Imams disponibles », vous trouvez les imams approuvés par l'administration. Cherchez par nom, nationalité ou ville.",
  "de": "Unter „Verfügbare Imame“ finden Sie die von der Verwaltung freigegebenen Imame. Suchen Sie nach Name, Staatsangehörigkeit oder Stadt.",
  "tr": "“Müsait imamlar”da yönetimin onayladığı imamları bulursunuz. İsme, uyruğa veya şehre göre arayın."
 },
 "«بحث متقدم»: حسب حالة التفرغ، والتأشيرة، والرواية، والدولة، والمدينة.": {
  "en": "“Advanced search”: by availability, visa, riwaya, country and city.",
  "fr": "« Recherche avancée » : par disponibilité, visa, riwaya, pays et ville.",
  "de": "„Erweiterte Suche“: nach Verfügbarkeit, Visum, Riwaya, Land und Stadt.",
  "tr": "“Gelişmiş arama”: müsaitlik, vize, rivayet, ülke ve şehre göre."
 },
 "غيّروا طريقة العرض: بطاقات كبيرة أو متوسطة أو قائمة.": {
  "en": "Change the view: large cards, medium cards or a list.",
  "fr": "Changez l'affichage : grandes cartes, cartes moyennes ou liste.",
  "de": "Ändern Sie die Ansicht: große Karten, mittlere Karten oder Liste.",
  "tr": "Görünümü değiştirin: büyük kartlar, orta kartlar veya liste."
 },
 "شارة «عيّنة تلاوة» تعني أن الإمام أضاف تسجيلاً لتلاوته.": {
  "en": "The “Recitation sample” badge means the imam has added a recording of his recitation.",
  "fr": "Le badge « Extrait de récitation » signifie que l'imam a ajouté un enregistrement de sa récitation.",
  "de": "Das Abzeichen „Rezitationsprobe“ bedeutet, dass der Imam eine Aufnahme seiner Rezitation hinzugefügt hat.",
  "tr": "“Kıraat örneği” rozeti, imamın kıraatinden bir kayıt eklediği anlamına gelir."
 },
 "ملف الإمام وتلاوته": {
  "en": "The imam's profile and recitation",
  "fr": "Le profil de l'imam et sa récitation",
  "de": "Profil und Rezitation des Imams",
  "tr": "İmamın profili ve kıraati"
 },
 "اضغطوا على بطاقة الإمام لفتح ملفه الكامل: معلوماته، ومؤهلاته، وشواهده، وخبراته، ونبذته.": {
  "en": "Tap an imam's card to open his full profile: details, qualifications, certificates, experience and bio.",
  "fr": "Touchez la carte d'un imam pour ouvrir son profil complet : informations, qualifications, certificats, expérience et présentation.",
  "de": "Tippen Sie auf die Karte eines Imams, um sein vollständiges Profil zu öffnen: Angaben, Qualifikationen, Zeugnisse, Erfahrung und Kurzvorstellung.",
  "tr": "Tam profilini açmak için imamın kartına dokunun: bilgileri, nitelikleri, belgeleri, tecrübesi ve tanıtımı."
 },
 "استمعوا لعيّنة التلاوة قبل الاختيار.": {
  "en": "Listen to the recitation sample before choosing.",
  "fr": "Écoutez l'extrait de récitation avant de choisir.",
  "de": "Hören Sie die Rezitationsprobe, bevor Sie wählen.",
  "tr": "Seçmeden önce kıraat örneğini dinleyin."
 },
 "بيانات التواصل تظهر للحسابات الموثقة، ويمكنكم تحميل سيرته صورةً أو PDF.": {
  "en": "Contact details are shown to verified accounts, and you can download his CV as an image or PDF.",
  "fr": "Les coordonnées s'affichent pour les comptes vérifiés, et vous pouvez télécharger son CV en image ou en PDF.",
  "de": "Kontaktdaten sehen verifizierte Konten; seinen Lebenslauf können Sie als Bild oder PDF herunterladen.",
  "tr": "İletişim bilgileri doğrulanmış hesaplara görünür; özgeçmişini görsel veya PDF olarak indirebilirsiniz."
 },
 "زر «إرسال طلب تواصل للشيخ» يرسل إليه موعداً ووسيلة تواصل.": {
  "en": "The “Send a contact request to the sheikh” button sends him a time and a way to get in touch.",
  "fr": "Le bouton « Envoyer une demande de contact » lui envoie un rendez-vous et un moyen de contact.",
  "de": "Die Schaltfläche „Kontaktanfrage an den Scheich senden“ schickt ihm einen Termin und einen Kontaktweg.",
  "tr": "“Şeyhe iletişim talebi gönder” düğmesi ona bir zaman ve iletişim yolu gönderir."
 },
 "طلبات الترشيح": {
  "en": "Applications",
  "fr": "Candidatures",
  "de": "Bewerbungen",
  "tr": "Başvurular"
 },
 "كل إمام يتقدم لإعلانكم يظهر في «طلبات الترشيح» مع رسالته.": {
  "en": "Every imam who applies to your listing appears under “Applications” with his message.",
  "fr": "Chaque imam qui postule à votre annonce apparaît dans « Candidatures » avec son message.",
  "de": "Jeder Imam, der sich auf Ihre Anzeige bewirbt, erscheint unter „Bewerbungen“ mit seiner Nachricht.",
  "tr": "İlanınıza başvuran her imam mesajıyla birlikte “Başvurular”da görünür."
 },
 "غيّروا حالة كل طلب لتنظيم المتابعة.": {
  "en": "Change each application's status to keep track.",
  "fr": "Changez le statut de chaque candidature pour organiser le suivi.",
  "de": "Ändern Sie den Status jeder Bewerbung, um den Überblick zu behalten.",
  "tr": "Takibi düzenlemek için her başvurunun durumunu değiştirin."
 },
 "«عرض الملف» يفتح ملف الإمام الكامل.": {
  "en": "“View profile” opens the imam's full profile.",
  "fr": "« Voir le profil » ouvre le profil complet de l'imam.",
  "de": "„Profil ansehen“ öffnet das vollständige Profil des Imams.",
  "tr": "“Profili gör” imamın tam profilini açar."
 },
 "«تواصل مباشر» لتحديد موعد للتواصل أو المقابلة.": {
  "en": "“Direct contact” lets you set a time for a call or interview.",
  "fr": "« Contact direct » permet de fixer un rendez-vous d'échange ou d'entretien.",
  "de": "„Direkter Kontakt“: einen Termin für Gespräch oder Vorstellung festlegen.",
  "tr": "“Doğrudan iletişim” ile görüşme veya mülakat zamanı belirleyin."
 },
 "طلب التواصل والمقابلة": {
  "en": "Contact request and interview",
  "fr": "Demande de contact et entretien",
  "de": "Kontaktanfrage und Gespräch",
  "tr": "İletişim talebi ve mülakat"
 },
 "حدّدوا التاريخ والتوقيت ووسيلة التواصل (واتساب، هاتف، بريد) والرقم الذي سيتواصل عليه الإمام، وأضيفوا رسالة قصيرة.": {
  "en": "Set the date, time and way of contact (WhatsApp, phone, e-mail) and the number the imam should use, and add a short message.",
  "fr": "Fixez la date, l'heure et le moyen de contact (WhatsApp, téléphone, e-mail) ainsi que le numéro à utiliser par l'imam, et ajoutez un court message.",
  "de": "Legen Sie Datum, Uhrzeit und Kontaktweg (WhatsApp, Telefon, E-Mail) sowie die Nummer für den Imam fest und fügen Sie eine kurze Nachricht hinzu.",
  "tr": "Tarihi, saati, iletişim yolunu (WhatsApp, telefon, e-posta) ve imamın arayacağı numarayı belirleyin, kısa bir mesaj ekleyin."
 },
 "تصل الرسالة إلى علبة رسائل الإمام، ويمكنه الرد عليكم من المنصة.": {
  "en": "The message reaches the imam's inbox, and he can reply to you on the platform.",
  "fr": "Le message arrive dans la messagerie de l'imam, qui peut vous répondre sur la plateforme.",
  "de": "Die Nachricht landet im Postfach des Imams, und er kann Ihnen auf der Plattform antworten.",
  "tr": "Mesaj imamın gelen kutusuna ulaşır; size platformdan yanıt verebilir."
 },
 "مثال على رسالة للإمام": {
  "en": "Example message to the imam",
  "fr": "Exemple de message à l'imam",
  "de": "Beispielnachricht an den Imam",
  "tr": "İmama örnek mesaj"
 },
 "السلام عليكم شيخنا الكريم، اطّلعنا على ملفكم واستمعنا لتلاوتكم، ونودّ إجراء مقابلة قصيرة عبر الهاتف يوم السبت بعد صلاة العصر، فهل يناسبكم ذلك؟": {
  "en": "Assalamu alaikum, dear sheikh. We have read your profile and listened to your recitation, and would like a short phone interview on Saturday after Asr. Would that suit you?",
  "fr": "Assalamou alaykoum, cher cheikh. Nous avons consulté votre profil et écouté votre récitation, et souhaiterions un court entretien téléphonique samedi après Asr. Cela vous convient-il ?",
  "de": "Assalamu alaikum, verehrter Scheich. Wir haben Ihr Profil gelesen und Ihre Rezitation gehört und würden gern am Samstag nach Asr ein kurzes Telefongespräch führen. Passt Ihnen das?",
  "tr": "Esselâmü aleyküm muhterem hocam. Profilinizi inceledik ve kıraatinizi dinledik; cumartesi ikindiden sonra kısa bir telefon görüşmesi yapmak isteriz. Size uygun mu?"
 },
 "اضغطوا «تسجيل الدخول» أعلى الصفحة، وادخلوا بحساب Google أو بالبريد الإلكتروني أو برقم الهاتف، ثم اختاروا «نحن جمعية / مسجد».": {
  "en": "Press “Sign in” at the top of the page, sign in with Google, e-mail or a phone number, then choose “We are an association / mosque”.",
  "fr": "Appuyez sur « Connexion » en haut de la page, connectez-vous avec Google, par e-mail ou par téléphone, puis choisissez « Nous sommes une association / mosquée ».",
  "de": "Tippen Sie oben auf „Anmelden“, melden Sie sich mit Google, E-Mail oder Telefonnummer an und wählen Sie „Wir sind ein Verein / eine Moschee“.",
  "tr": "Sayfanın üstündeki “Giriş yap”a basın, Google, e-posta veya telefon numarasıyla giriş yapın, ardından “Biz bir dernek / camiyiz”i seçin."
 },
 "تكبير الصورة": {
  "en": "Enlarge the picture",
  "fr": "Agrandir l'image",
  "de": "Bild vergrößern",
  "tr": "Görseli büyüt"
 },
 "أنت مسؤول عن المعلومات والملفات والرسائل التي ترسلها، وعن امتلاك الحق في مشاركتها. قد تراجع الإدارة الملفات والإعلانات والبلاغات، وقد تطّلع على المراسلات وطلبات الترشح بين الأئمة والمساجد لحماية الطرفين، وقد ترفض المحتوى المخالف أو تزيله أو تتخذ إجراءً مناسباً لحماية المنصة ومستخدميها.": {
  "en": "You are responsible for the information, files and messages you send, and for having the right to share them. The administration may review profiles, listings and reports, may read messages and applications between imams and mosques to protect both sides, and may reject or remove infringing content or take appropriate action to protect the platform and its users.",
  "fr": "Vous êtes responsable des informations, fichiers et messages que vous envoyez, et du droit de les partager. L'administration peut examiner les profils, annonces et signalements, peut consulter les messages et candidatures entre imams et mosquées afin de protéger les deux parties, et peut refuser ou supprimer un contenu non conforme ou prendre toute mesure appropriée pour protéger la plateforme et ses utilisateurs.",
  "de": "Sie sind für die Informationen, Dateien und Nachrichten verantwortlich, die Sie senden, und dafür, dass Sie sie teilen dürfen. Die Verwaltung kann Profile, Anzeigen und Meldungen prüfen, Nachrichten und Bewerbungen zwischen Imamen und Moscheen zum Schutz beider Seiten einsehen und rechtswidrige Inhalte ablehnen, entfernen oder andere geeignete Maßnahmen zum Schutz der Plattform und ihrer Nutzer ergreifen.",
  "tr": "Gönderdiğiniz bilgi, dosya ve mesajlardan ve bunları paylaşma hakkına sahip olmaktan siz sorumlusunuz. Yönetim profilleri, ilanları ve şikâyetleri inceleyebilir, her iki tarafı korumak için imamlar ile camiler arasındaki mesajları ve başvuruları görebilir; kurallara aykırı içeriği reddedebilir, kaldırabilir veya platformu ve kullanıcılarını korumak için uygun önlemleri alabilir."
 },
 "حرصاً على سلامة الطرفين، قد تطّلع إدارة المنصة على المراسلات بين الأئمة والمساجد.": {
  "en": "To protect both sides, the platform administration may read messages between imams and mosques.",
  "fr": "Pour la sécurité des deux parties, l'administration de la plateforme peut consulter les échanges entre imams et mosquées.",
  "de": "Zum Schutz beider Seiten kann die Plattformverwaltung Nachrichten zwischen Imamen und Moscheen einsehen.",
  "tr": "Her iki tarafın güvenliği için platform yönetimi imamlar ile camiler arasındaki mesajları görebilir."
 },
 "الرسائل وطلبات الترشح بين الأئمة والمساجد يراها المرسل والمستقبل، وتطّلع عليها الإدارة عند الحاجة لمتابعة التواصل وحماية الطرفين ومنع الإساءة أو الاحتيال (المادة 6(1)(و) من اللائحة العامة لحماية البيانات: مصلحة مشروعة). لا تُنشر ولا تُعطى لأي جهة أخرى.": {
  "en": "Messages and applications between imams and mosques are seen by the sender and the recipient; the administration may read them when needed to follow up on contacts, protect both sides and prevent abuse or fraud (Art. 6(1)(f) GDPR: legitimate interest). They are never published or passed on to anyone else.",
  "fr": "Les messages et candidatures entre imams et mosquées sont visibles par l'expéditeur et le destinataire ; l'administration peut les consulter si nécessaire pour suivre les échanges, protéger les deux parties et prévenir les abus ou la fraude (art. 6(1)(f) RGPD : intérêt légitime). Ils ne sont jamais publiés ni transmis à un tiers.",
  "de": "Nachrichten und Bewerbungen zwischen Imamen und Moscheen sehen Absender und Empfänger; die Verwaltung kann sie bei Bedarf einsehen, um den Kontakt zu begleiten, beide Seiten zu schützen und Missbrauch oder Betrug zu verhindern (Art. 6 Abs. 1 lit. f DSGVO: berechtigtes Interesse). Sie werden weder veröffentlicht noch an Dritte weitergegeben.",
  "tr": "İmamlar ile camiler arasındaki mesajları ve başvuruları gönderen ve alıcı görür; yönetim, iletişimi takip etmek, her iki tarafı korumak ve kötüye kullanımı veya dolandırıcılığı önlemek için gerektiğinde bunları görebilir (GDPR md. 6(1)(f): meşru menfaat). Hiçbir zaman yayımlanmaz ve başka kimseye verilmez."
 },
 "ستصلك المساجد الجديدة بالبريد.": {
  "en": "You will receive new mosques by e-mail.",
  "fr": "Vous recevrez les nouvelles mosquées par e-mail.",
  "de": "Sie erhalten neue Moscheen per E-Mail.",
  "tr": "Yeni camiler size e-posta ile gönderilecek."
 },
 "أوقفنا رسائل المساجد الجديدة إلى بريدك. ستبقى تصلك في علبة الرسائل.": {
  "en": "New-mosque e-mails are turned off. You will still get them in your inbox.",
  "fr": "Les e-mails des nouvelles mosquées sont désactivés. Vous les recevrez toujours dans votre messagerie.",
  "de": "E-Mails zu neuen Moscheen sind ausgeschaltet. Im Posteingang erhalten Sie sie weiterhin.",
  "tr": "Yeni cami e-postaları kapatıldı. Mesaj kutunuza gelmeye devam edecek."
 },
 "تعذّر حفظ الاختيار، حاول مرة أخرى.": {
  "en": "Could not save your choice, please try again.",
  "fr": "Impossible d'enregistrer votre choix, veuillez réessayer.",
  "de": "Ihre Auswahl konnte nicht gespeichert werden, bitte versuchen Sie es erneut.",
  "tr": "Seçiminiz kaydedilemedi, lütfen tekrar deneyin."
 },
 "المساجد الجديدة بالبريد": {
  "en": "New mosques by e-mail",
  "fr": "Nouvelles mosquées par e-mail",
  "de": "Neue Moscheen per E-Mail",
  "tr": "Yeni camiler e-postayla"
 },
 "(رسالة إلى بريدك كلما انضمّ مسجد جديد)": {
  "en": "(an e-mail whenever a new mosque joins)",
  "fr": "(un e-mail à chaque nouvelle mosquée)",
  "de": "(eine E-Mail, sobald eine neue Moschee beitritt)",
  "tr": "(yeni bir cami katıldığında bir e-posta)"
 },
 "وإن كان ملفك كإمام منشوراً، نرسل إلى بريدك الإلكتروني رسالة كلما انضمّ مسجد جديد إلى المنصة. يمكنك إيقافها في أي وقت بإزالة علامة «المساجد الجديدة بالبريد» في علبة الرسائل، أو بالرد على الرسالة بكلمة «إيقاف».": {
  "en": "If your imam profile is published, we send you an e-mail whenever a new mosque joins the platform. You can stop these at any time by unticking «New mosques by e-mail» in your inbox, or by replying to the e-mail with the word «stop».",
  "fr": "Si votre profil d'imam est publié, nous vous envoyons un e-mail à chaque fois qu'une nouvelle mosquée rejoint la plateforme. Vous pouvez l'arrêter à tout moment en décochant « Nouvelles mosquées par e-mail » dans votre messagerie, ou en répondant à l'e-mail par le mot « stop ».",
  "de": "Ist Ihr Imam-Profil veröffentlicht, senden wir Ihnen eine E-Mail, sobald eine neue Moschee der Plattform beitritt. Sie können das jederzeit beenden, indem Sie im Posteingang das Häkchen bei „Neue Moscheen per E-Mail“ entfernen oder auf die E-Mail mit dem Wort „Stopp“ antworten.",
  "tr": "İmam profiliniz yayındaysa, platforma yeni bir cami katıldığında size bir e-posta göndeririz. Bunu istediğiniz zaman mesaj kutunuzdaki «Yeni camiler e-postayla» işaretini kaldırarak veya e-postayı «dur» kelimesiyle yanıtlayarak durdurabilirsiniz."
 },
 "حسابك موجود من قبل، وقد سجّلت الدخول إليه. إن لم تظهر بياناتك فأعد تحميل الصفحة.": {
  "en": "Your account already exists and you are signed in. If your details don't appear, reload the page.",
  "fr": "Votre compte existe déjà et vous êtes connecté. Si vos informations n'apparaissent pas, rechargez la page.",
  "de": "Ihr Konto besteht bereits und Sie sind angemeldet. Falls Ihre Daten nicht erscheinen, laden Sie die Seite neu.",
  "tr": "Hesabınız zaten var ve giriş yaptınız. Bilgileriniz görünmüyorsa sayfayı yenileyin."
 },
 "تعذّر تحميل حسابك بسبب ضعف الاتصال بالإنترنت. تحقّق من الاتصال ثم أعد تحميل الصفحة.": {
  "en": "Your account could not be loaded because of a weak internet connection. Check your connection, then reload the page.",
  "fr": "Impossible de charger votre compte en raison d'une connexion internet faible. Vérifiez la connexion, puis rechargez la page.",
  "de": "Ihr Konto konnte wegen einer schwachen Internetverbindung nicht geladen werden. Prüfen Sie die Verbindung und laden Sie die Seite neu.",
  "tr": "Zayıf internet bağlantısı nedeniyle hesabınız yüklenemedi. Bağlantınızı kontrol edip sayfayı yenileyin."
 },
 "المنصة تشهد إقبالاً كبيراً الآن، فتعذّر تحميل بعض البيانات. حاول مرة أخرى بعد قليل.": {
  "en": "The platform is very busy right now, so some data could not be loaded. Please try again shortly.",
  "fr": "La plateforme connaît une forte affluence, certaines données n'ont pas pu être chargées. Réessayez dans un instant.",
  "de": "Die Plattform ist gerade stark ausgelastet, einige Daten konnten nicht geladen werden. Bitte versuchen Sie es gleich noch einmal.",
  "tr": "Platform şu anda çok yoğun, bazı veriler yüklenemedi. Lütfen birazdan tekrar deneyin."
 },
 "أي دولة أوروبية": {
  "en": "Any European country",
  "fr": "N'importe quel pays européen",
  "de": "Jedes europäische Land",
  "tr": "Herhangi bir Avrupa ülkesi"
 },
 "اختر هذا إن كنت مستعداً للعمل في أي دولة أوروبية، بدل اختيار دولة دولة.": {
  "en": "Choose this if you are ready to work in any European country, instead of ticking them one by one.",
  "fr": "Choisissez cette option si vous êtes prêt à travailler dans n'importe quel pays européen, au lieu de les cocher un par un.",
  "de": "Wählen Sie dies, wenn Sie in jedem europäischen Land arbeiten möchten, statt sie einzeln anzukreuzen.",
  "tr": "Her Avrupa ülkesinde çalışmaya hazırsanız bunu seçin; tek tek işaretlemeniz gerekmez."
 },
 "ستظهر للمساجد في كل الدول الأوروبية. اضغط مرة أخرى إن أردت اختيار دول محددة.": {
  "en": "Mosques in every European country will see you. Press again to choose specific countries.",
  "fr": "Les mosquées de tous les pays européens pourront vous voir. Cliquez à nouveau pour choisir des pays précis.",
  "de": "Moscheen in allen europäischen Ländern sehen Sie. Erneut drücken, um bestimmte Länder zu wählen.",
  "tr": "Tüm Avrupa ülkelerindeki camiler sizi görebilir. Belirli ülkeler seçmek için tekrar basın."
 },
 "أو اختر دولاً محددة:": {
  "en": "Or choose specific countries:",
  "fr": "Ou choisissez des pays précis :",
  "de": "Oder wählen Sie bestimmte Länder:",
  "tr": "Veya belirli ülkeler seçin:"
 },
 "دولة خارج أوروبا؟ اكتبها هنا:": {
  "en": "Country outside Europe? Write it here:",
  "fr": "Pays hors d'Europe ? Écrivez-le ici :",
  "de": "Land außerhalb Europas? Hier eintragen:",
  "tr": "Avrupa dışında bir ülke mi? Buraya yazın:"
 },
 "دولة غير أوروبية… (اكتبها ثم اضغط إضافة)": {
  "en": "Non-European country… (type it, then press Add)",
  "fr": "Pays non européen… (écrivez-le puis appuyez sur Ajouter)",
  "de": "Nicht-europäisches Land… (eingeben, dann Hinzufügen)",
  "tr": "Avrupa dışı ülke… (yazın, sonra Ekle'ye basın)"
 },
 "في أي دولة أوروبية": {
  "en": "In any European country",
  "fr": "Dans n'importe quel pays européen",
  "de": "In jedem europäischen Land",
  "tr": "Herhangi bir Avrupa ülkesinde"
 },
 "تُخزَّن نسخة مؤقتة من السجلات العامة لدى Cloudflare لعرضها عند تعذر الوصول إلى قاعدة البيانات، وتُحدَّث يومياً ولا يُحتفظ بها أكثر من سبعة أيام.": {
  "en": "A temporary copy of the public records is stored by Cloudflare to be shown when the database cannot be reached; it is refreshed daily and kept for no longer than seven days.",
  "fr": "Une copie temporaire des données publiques est conservée par Cloudflare pour être affichée lorsque la base de données est inaccessible ; elle est actualisée chaque jour et conservée sept jours au maximum.",
  "de": "Eine vorübergehende Kopie der öffentlichen Daten wird bei Cloudflare gespeichert und angezeigt, wenn die Datenbank nicht erreichbar ist; sie wird täglich erneuert und höchstens sieben Tage aufbewahrt.",
  "tr": "Herkese açık kayıtların geçici bir kopyası, veritabanına ulaşılamadığında gösterilmek üzere Cloudflare tarafından saklanır; her gün yenilenir ve en fazla yedi gün tutulur."
 },
 "تعذر الوصول إلى قاعدة البيانات حالياً. هذه نسخة للقراءة فقط محفوظة بتاريخ {d}، دون صور ولا تلاوة ولا وسائل تواصل.": {
  "en": "The database cannot be reached right now. This is a read-only copy saved on {d}, without photos, recitations or contact details.",
  "fr": "La base de données est actuellement inaccessible. Voici une copie en lecture seule enregistrée le {d}, sans photos, récitations ni coordonnées.",
  "de": "Die Datenbank ist derzeit nicht erreichbar. Dies ist eine schreibgeschützte Kopie vom {d}, ohne Fotos, Rezitationen und Kontaktdaten.",
  "tr": "Veritabanına şu anda ulaşılamıyor. Bu, {d} tarihinde kaydedilmiş salt okunur bir kopyadır; fotoğraf, kıraat ve iletişim bilgisi içermez."
 },
 "تعذر الوصول إلى قاعدة البيانات حالياً. حاول مرة أخرى لاحقاً.": {
  "en": "The database cannot be reached right now. Please try again later.",
  "fr": "La base de données est actuellement inaccessible. Veuillez réessayer plus tard.",
  "de": "Die Datenbank ist derzeit nicht erreichbar. Bitte versuchen Sie es später erneut.",
  "tr": "Veritabanına şu anda ulaşılamıyor. Lütfen daha sonra tekrar deneyin."
 },
 "إعادة المحاولة": {
  "en": "Try again",
  "fr": "Réessayer",
  "de": "Erneut versuchen",
  "tr": "Tekrar dene"
 },
 "قائمة الأئمة": {
  "en": "Imams list",
  "fr": "Liste des imams",
  "de": "Liste der Imame",
  "tr": "İmam listesi"
 }
};

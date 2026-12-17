<div dir="rtl">

# منصة أئمة | Aemmah

منصة للربط بين **الأئمة والقرّاء** و**المساجد والجمعيات الإسلامية** في أوروبا.
الإمام ينشئ ملفاً (السيرة، الرواية، التلاوة، حالة التأشيرة)، والمسجد ينشر إعلاناً، وتراجع الإدارة كل ملف وإعلان قبل نشره.

## المزايا

- تسجيل الدخول بحساب جوجل أو فيسبوك (Firebase Authentication).
- نوعان من الحسابات: **إمام** و**مسجد/جمعية**. ولا يمكن لأي مستخدم أن يمنح نفسه صلاحيات الإدارة.
- مراجعة الإدارة: لا يظهر أي ملف أو إعلان للعموم إلا بعد الموافقة عليه.
- حماية بيانات التواصل:
  - أرقام هواتف الأئمة وبريدهم محفوظة في مجموعة منفصلة لا تقرؤها إلا **المساجد الموثقة** والإدارة.
  - وثائق التأشيرة والشواهد لا يراها إلا صاحبها (والإدارة من لوحة Firebase).
- التقديم على الإعلانات، وطلبات التواصل، وعلبة رسائل داخلية.
- بلاغات تصل إلى الإدارة فقط.
- إحصائيات محسوبة من البيانات الحقيقية.
- صفحة خصوصية، وموافقة صريحة عند التسجيل، وحذف الحساب وكل البيانات بضغطة واحدة (متوافق مع GDPR).
- الخطوط مستضافة محلياً بدل Google Fonts (لأسباب تتعلق بـ GDPR).

## التقنيات

React 19 · TypeScript · Vite · Tailwind CSS 4 · Firebase (Auth, Firestore, Storage) · Recharts

## التشغيل محلياً

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # بناء نسخة الإنتاج في dist/
npm run lint     # فحص الأنواع (TypeScript)
node --test tests/catalog-reads.test.cjs tests/public-counts-worker.test.mjs tests/public-catalog-worker.test.mjs tests/public-snapshot-client.test.cjs  # اختبار القراءات والذاكرة المؤقتة
```

## التجربة المحلية على المحاكي

```bash
VITE_FIREBASE_EMULATOR=1 npm run dev
```
يتصل التطبيق بمحاكيات Firebase (Auth على 9099، وFirestore على 8085) بدل المشروع الحقيقي. شغّل المحاكيات قبلها بـ `firebase emulators:start --only firestore,auth`.

## إعداد Firebase (مرة واحدة)

إعدادات المشروع موجودة في `src/firebase-applet-config.json`.
هذه الإعدادات **ليست سراً**: مفتاح Firebase للويب عام بطبيعته، والحماية الفعلية تأتي من ملفي `firestore.rules` و`storage.rules`.

### 1. تفعيل تسجيل الدخول
افتح Firebase Console ثم **Authentication → Sign-in method**:
- فعّل **Google**.
- فعّل **Facebook** إن أردته. يتطلب ذلك إنشاء تطبيق في [Facebook Developers](https://developers.facebook.com) ونسخ App ID وApp Secret. إن لم تفعله، احذف زر فيسبوك من `AuthOnboardingModal.tsx`.
- في **Authentication → Settings → Authorized domains** أضف النطاق الذي ستنشر عليه الموقع.

### 2. نشر قواعد الأمان (أهم خطوة)

**تلقائياً (مُستحسن):** كل دمج في `main` يغيّر `firestore.rules` يشغّل `.github/workflows/deploy-rules.yml`، فيُنشر الملف على Firebase دون نسخ ولصق.
يحتاج ذلك إعطاء GitHub إذناً بالنشر **مرة واحدة**. يكفي أحد الخيارين:

**أ) مفتاح حساب خدمة** (الأبسط)
1. في [Google Cloud Console](https://console.cloud.google.com/iam-admin/serviceaccounts?project=applied-sunspot-701dl) افتح **IAM und Verwaltung ← Dienstkonten ← Dienstkonto erstellen**. سمّه `github-rules`، ثم **Erstellen und fortfahren**.
2. أضف الأدوار التالية، ثم **Fertig**:
   - **Firebase Rules Admin**
   - **Firebase Viewer**
   - **Service Usage Consumer**
3. افتح الحساب الجديد ← تبويب **Schlüssel ← Schlüssel hinzufügen ← Neuen Schlüssel erstellen ← JSON ← Erstellen**. يُنزَّل ملف JSON.
4. في GitHub افتح **Settings ← Secrets and variables ← Actions ← New repository secret**:
   - الاسم: `FIREBASE_SERVICE_ACCOUNT`
   - القيمة: محتوى ملف JSON كاملاً.

   احذف الملف من جهازك بعد ذلك.
5. شغّل النشر أول مرة: **Actions ← Deploy Firestore rules ← Run workflow**.

> إن كان زر إنشاء المفاتيح معطّلاً، فسياسة المؤسسة `iam.disableServiceAccountKeyCreation` مفعّلة. استعمل الخيار (ب)، أو أوقف هذه السياسة للمشروع.

**ج) رمز دخول من حسابك** (إن كان «Dienstkonto erstellen» رمادياً)
1. ثبّت Node.js من [nodejs.org](https://nodejs.org) (نسخة LTS).
2. افتح Terminal ونفّذ `npx firebase-tools login:ci`.
3. سجّل الدخول بحساب Google الخاص بـ Firebase في المتصفح الذي يُفتح.
4. انسخ الرمز الطويل الذي يظهر في Terminal (يبدأ غالباً بـ `1//`).
5. أضفه في GitHub ← **Settings ← Secrets and variables ← Actions ← New repository secret**:
   - الاسم: `FIREBASE_TOKEN`
   - القيمة: الرمز الذي نسخته.

**ب) Workload Identity (بلا أي مفتاح)**
أنشئ «Workload Identity Pool» لـ GitHub مرتبطاً بالمستودع `hichamion/mihrab` وحساب الخدمة نفسه. ثم أضف في **Settings ← Secrets and variables ← Actions ← Variables** متغيرين:
- `WIF_PROVIDER`: الصيغة `projects/<رقم المشروع>/locations/global/workloadIdentityPools/<pool>/providers/<provider>`
- `WIF_SERVICE_ACCOUNT`: الصيغة `github-rules@applied-sunspot-701dl.iam.gserviceaccount.com`

ما دام لم يُضف أي منهما، تنجح العملية دون نشر، وتكتب في صفحة Actions تنبيهاً بأن القواعد لم تُنشر.

**يدوياً من جهازك:**
```bash
npm install -g firebase-tools
firebase login
npm run deploy:rules
```
**أو من المتصفح:** Firebase Console ← Firestore Database ← **Regeln** ← الصق محتوى `firestore.rules` ← **Veröffentlichen**.

> ⚠️ إذا واصلت تعديل التطبيق داخل AI Studio، تأكد أنه لا يستبدل `firestore.rules` بنسخة مفتوحة.

### 3. Firebase Storage (اختياري)
يُستخدم فقط لرفع وثائق التأشيرة والشواهد. فعّله من **Storage** في Firebase Console، وقد يتطلب ذلك خطة Blaze.
بدونه يعمل كل شيء آخر، وتظهر رسالة واضحة عند محاولة رفع وثيقة.
الصور الشخصية **لا** تحتاج Storage، فهي تُصغَّر وتُحفظ داخل Firestore.

### 4. تعيين حساب المدير
**بريد الإدارة `admin@aemmah.com`** مدير تلقائياً (مكتوب في `ADMIN_EMAIL` في `src/config.ts` وفي `isAdmin()` في `firestore.rules`):
سجّل به الدخول (بجوجل إن كان حساب Google Workspace، أو «إنشاء حساب بالبريد الإلكتروني» ثم اضغط رابط التأكيد الذي يصل إلى البريد)، ثم حدّث الصفحة. لا يصير مديراً قبل تأكيد البريد.

ولإضافة مدير آخر بحساب مختلف:
1. سجّل الدخول في الموقع مرة واحدة بحسابك.
2. من **Authentication → Users** انسخ الـ **User UID** الخاص بك.
3. من **Firestore Database**، وهي القاعدة التي يبدأ اسمها بـ `ai-studio-mihrab-…`:
   - أنشئ مجموعة اسمها `admins`.
   - أنشئ داخلها وثيقة **رقمها (Document ID) هو الـ UID** الذي نسخته.
   - أضف أي حقل، مثلاً `note: "owner"`.
4. حدّث الصفحة، فتظهر لك **لوحة الإدارة**.

### 5. البريد: رسائل «راسل الإدارة» وترحيب الأئمة
إجراء واحد هو `.github/workflows/hourly-jobs.yml` («Hourly jobs») يعمل كل ساعة ويقوم بمهمتين:
- **رسائل «راسل الإدارة»:** كل رسالة جديدة من صفحة `#/contact` تُرسل إلى `admin@aemmah.com`، وفيها البريد الذي تركه المرسل كعنوان للرد (Reply-To)، فيصل ردّك إليه مباشرة.
- **ترحيب الأئمة الجدد:** كل إمام يسجّل ملفه تصله رسالة ترحيب في «علبة الرسائل» بالمنصة، ونفس الرسالة مرة واحدة على بريده (بريد التواصل في ملفه، وإلا بريد حسابه). الرد على هذا البريد يصل إلى `admin@aemmah.com`. ولا يصل البريد إلى من رُحّب بهم قبل هذه الميزة.

يتم الإرسال عبر [Resend](https://resend.com) لأن خطة Zoho Mail المجانية لا تتيح SMTP ولا IMAP للحسابات الجديدة. خطة Resend المجانية: 3000 رسالة في الشهر و100 في اليوم، للمهمتين معاً.
1. أنشئ حساباً في Resend، ثم افتح **Domains → Add Domain** وأدخل النطاق الفرعي `alerts.aemmah.com`، لا `aemmah.com` نفسه. بهذا يبقى إرسال المنصة منفصلاً عن بريد Zoho، فلا تتأثر سجلاته ولا سمعته.
2. أضف لدى مسجّل النطاق سجلات DNS التي يعرضها Resend، وانسخ قيمها كما هي (اترك **Custom Return Path** على `send`، و**Tracking** معطّلاً):
   - `TXT` باسم `resend._domainkey.alerts`: مفتاح DKIM.
   - `CNAME` باسم `send.alerts` و`CNAME` باسم `rsend.alerts`: يشيران إلى نطاقات Resend (مثل `send.forge.rmta.net` و`rsend-euw1.forge.rmta.net` في منطقة أوروبا). يلزم السجلان معاً ليتم التحقق.
   - اختياري: `TXT` باسم `_dmarc.alerts` بالقيمة `v=DMARC1; p=none;`.

   **لا تغيّر** سجلات `aemmah.com` نفسه (MX وSPF وDKIM)، فهي التي توصل البريد إلى Zoho. انتظر حتى تصير الحالة **Verified**.
3. افتح **API Keys → Create API Key** واختر صلاحية **Sending access**، ثم انسخ المفتاح.
4. في GitHub افتح **Settings ← Secrets and variables ← Actions ← New repository secret**:
   - الاسم: `RESEND_API_KEY`
   - القيمة: المفتاح الذي نسخته.

   ويستعمل الإجراء أيضاً `FIREBASE_TOKEN` من الخطوة 2 (ج).
5. للتجربة افتح **Actions ← Hourly jobs ← Run workflow**. اختيار «dry run» يعرض ما سيُرسل دون إرساله.

المرسل الافتراضي هو `منصة أئمة <contact@alerts.aemmah.com>`، ولا يحتاج هذا العنوان إلى صندوق بريد. لتغييره أضف في **Variables** متغيراً اسمه `MAIL_FROM`.
تُرسل فقط رسائل «راسل الإدارة» التي وصلت منذ 2026-12-02، وترحيب الأئمة الذين سجّلوا منذ 2026-12-01 (`SINCE` في ملف الإجراء)، وكل واحدة مرة واحدة. إن فشل إرسال بريد، تُعاد المحاولة في التشغيل التالي.
تحفظ كل مهمة موضعها في `jobState`، فلا تقرأ إلا ما جدّ في آخر يوم قبل ذلك الموضع. لذلك لا يكلّف التشغيل الذي لا جديد فيه إلا قراءات قليلة من حصة Firestore المجانية (50,000 قراءة يومياً للموقع كله)، مهما كثرت الرسائل والأئمة.

### 6. تشغيل الإجراء في وقته (اختياري، بخادم Docker)
جدول GitHub المجاني (`schedule`) يتأخر على هذا المستودع ساعات، وقد لا يعمل أصلاً. لذلك يوجد في `tools/dispatcher` حاوية صغيرة تطلب من GitHub تشغيل «Hourly jobs» كل ساعة.
تعمل المهام نفسها على GitHub بالأسرار المحفوظة هناك. أما الخادم فلا يحمل إلا رمز GitHub، ولا يعتمد عليه شيء: إن توقف، عادت المهام إلى جدول GitHub وإلى زر «Run workflow».

1. **رمز GitHub** (يُنشئه حساب `hichamion` لأنه مالك المستودع؛ الرموز الدقيقة لا تصل إلى مستودعات حساب آخر): **Settings ← Developer settings ← Personal access tokens ← Fine-grained tokens ← Generate new token**.
   - Repository access: **Only select repositories** ← `hichamion/aemmah`
   - Permissions ← Repository permissions ← **Actions: Read and write** (ولا شيء غيره)
2. على الخادم، في مجلد خاص:
   ```bash
   mkdir -p ~/aemmah-dispatcher && cd ~/aemmah-dispatcher
   curl -fsSLO https://raw.githubusercontent.com/hichamion/aemmah/main/tools/dispatcher/compose.yaml
   ( umask 077 && curl -fsSL -o dispatcher.env https://raw.githubusercontent.com/hichamion/aemmah/main/tools/dispatcher/dispatcher.env.example )
   nano dispatcher.env          # ضع الرمز بعد GITHUB_TOKEN=
   docker compose up -d --build
   docker compose logs -f       # يظهر «started hourly-jobs.yml» كل ساعة
   ```
   الملف `dispatcher.env` لا يقرؤه إلا مالكه (`chmod 600`). ويُبنى الـ image من المستودع مباشرة، فلا حاجة إلى نسخه.
3. لإيقافه: `docker compose down`، ثم احذف الرمز من GitHub.

للتحديث بعد تغيير `tools/dispatcher`: `docker compose up -d --build`. ولتغيير التوقيت أضف إلى `dispatcher.env` مثلاً `JOBS=hourly-jobs.yml:30` (الرقم بالدقائق).

## النشر على الإنترنت

**النشر: GitHub Pages** على `https://aemmah.com/`. كل دفعة (push) إلى `main` تشغّل `.github/workflows/deploy.yml`: فحص الأنواع ثم البناء ثم النشر. يحتوي `public/CNAME` على النطاق المخصّص كي يبقى مضبوطاً بعد كل نشر.

لربط النطاق لأول مرة:
1. في إعدادات DNS لدى مسجّل النطاق، أضف سجلات `A` للاسم `@` إلى العناوين `185.199.108.153` و`185.199.109.153` و`185.199.110.153` و`185.199.111.153`.
2. أضف سجلات `AAAA` للاسم `@` إلى العناوين `2606:50c0:8000::153` و`2606:50c0:8001::153` و`2606:50c0:8002::153` و`2606:50c0:8003::153`.
3. أضف سجل `CNAME` للاسم `www` يشير إلى `hichamion.github.io` (من دون مسار أو شرطة مائلة).
4. في المستودع على GitHub افتح **Settings → Pages → Custom domain**، أدخل `aemmah.com` واحفظ. بعد تحقق GitHub من DNS، فعّل **Enforce HTTPS**. إذا كان هناك سجلات `A` أو `AAAA` قديمة للاسم `@`، استبدلها بهذه السجلات.
5. في Firebase Console افتح **Authentication → Settings → Authorized domains** وأضف `aemmah.com`، وأضف `www.aemmah.com` أيضاً إذا أردت السماح بتسجيل الدخول على العنوان `www`.

تحديث DNS قد يستغرق بعض الوقت. التطبيق يستخدم روابط `#/...` و`base: './'` في `vite.config.ts`، لذلك تستمر الروابط والملفات بالعمل على GitHub Pages وعلى النطاق المخصّص.

> ملاحظة: ترويسات الأمان في `firebase.json` (مثل `X-Frame-Options`) تُطبَّق على Firebase Hosting فقط، لا على GitHub Pages.
> بيانات المشاركة والعنوان الأساسي في `index.html` تستخدم `https://aemmah.com/`، كما أن `public/site.webmanifest` يستخدم مسارات نسبية.

**بديل: Firebase Hosting**
```bash
npm run deploy
```

**أو Vercel / Netlify:** اربطه بمستودع GitHub. أمر البناء `npm run build`، ومجلد النشر `dist` (واجعل `base` في `vite.config.ts` هو `/`).

في كل الحالات، أضف النطاق الجديد إلى **Authorized domains** في Firebase Authentication.

## نموذج البيانات (Firestore)

عند تفعيل ذاكرة Cloudflare، تُحمّل السجلات العامة من النسخة المؤقتة، وتبقى بيانات الحساب الخاصة وطلبات الترشح والرسائل وغيرها في Firestore. تستمع الإدارة إلى البيانات الكاملة مباشرة، ويستمع العضو إلى سجله الخاص ويدمجه مع السجلات العامة. عند تعطيل الذاكرة يستخدم الموقع Firestore مباشرة.

### ذاكرة السجلات العامة على Cloudflare (اختيارية)

المشروع يتضمن Worker في `cloudflare/public-counts/`: يقرأ الملفات والإعلانات المعتمدة وآراء الزوار المعتمدة وإعلانات الواجهة وإعداداتها كل 30 دقيقة، ويحفظ نسخة في Workers KV ويستخرج الأعداد منها. تُنشر الحقول المدرجة صراحة فقط، دون جهات الاتصال أو مسارات الوثائق الخاصة أو التسجيلات الصوتية أو الآراء غير المعتمدة. لا تتضمن القوائم العامة الملفات الموقوفة أو إعلانات المساجد المغلقة. بالحجم الحالي (نحو 63 سجلاً في التحديث) يُتوقع نحو 3,024 قراءة يومياً، بالإضافة إلى تكاليف الاستعلامات والمحاولات الأخرى.

التحديث ليس فورياً وتنتشر تغييرات KV بتأخير محتمل؛ يختفي الملف الموقوف أو المحذوف عادة خلال ساعة. يحتفظ Worker بآخر نسخة ناجحة عند تعذّر التحديث، ولا يعود الموقع إلى Firestore للقوائم العامة عند تعذّر الوصول للنسخة. لذلك قد يظل الملف ظاهراً لفترة أطول أثناء العطل، ولا يوجد حد مضمون لمدة بقائه؛ يلزم إصلاح التحديث أو إزالة النسخة عند الضرورة. لا يلزم تغيير DNS.

لإعادة نشره من حساب Cloudflare المصرّح له:

1. سجل الدخول وانشر Worker باستخدام مساحة KV المحددة في `cloudflare/public-counts/wrangler.jsonc`:
   ```bash
   npm exec --yes --package=wrangler@4.173.1 -- wrangler login
   npm exec --yes --package=wrangler@4.173.1 -- wrangler deploy --config cloudflare/public-counts/wrangler.jsonc
   ```
2. تأكد أن `/v1/counts` يعيد الأعداد، وأن `/v1/home` و`/v1/catalog` يعيدان النسخة العامة بعد أول تحديث ناجح. قبل ذلك يعيدان HTTP 503؛ راقب أخطاء التحديث وحدود Worker وKV في لوحة Cloudflare.
3. يستخدم نشر GitHub Pages هذا الرابط افتراضياً. لإيقاف استخدامه، اجعل متغير GitHub Actions المسمى `VITE_PUBLIC_COUNTS_URL` يساوي `off` وأعد النشر. للتجربة المحلية اضبط المتغير على رابط Worker قبل `npm run dev`؛ من دونه تُستخدم Firestore مباشرة.

| المجموعة | المحتوى | من يقرأ |
|---|---|---|
| `admins/{uid}` | وثيقة فارغة تمنح صلاحية المدير | صاحبها فقط |
| `users/{uid}` | الحساب والدور (`imam` / `mosque`) و`verified` | صاحبها والإدارة |
| `imams/{uid}` | ملف الإمام العام (بدون أرقام) | الجميع بعد الموافقة |
| `imamContacts/{id}` | هاتف الإمام وواتسابه وبريده | صاحبها والإدارة والمساجد الموثقة |
| `mosques/{id}` | إعلان المسجد | الجميع بعد الموافقة |
| `mosqueContacts/{id}` | بيانات تواصل المسجد | المستخدمون المسجلون |
| `applications/{mosqueId}_{imamUid}` | طلبات الترشح | الإمام وصاحب المسجد والإدارة |
| `messages/{id}` | الرسائل | الطرفان فقط |
| `reports/{id}` | البلاغات | الإدارة فقط |
| `feedback/{id}` | رسائل «راسل الإدارة» | الإدارة فقط |
| `feedbackEmails/{id}` | ما أُرسل منها إلى البريد (يكتبه إجراء GitHub) | لا أحد من الموقع |

**متى يصبح حساب المسجد موثقاً؟** عندما يوافق المدير على أول إعلان له. عندها تظهر له أرقام الأئمة **المعتمدين** فقط.
ويُسحب التوثيق تلقائياً إذا رُفض أو حُذف آخر إعلان معتمد له.

## الانتقال التدريجي إلى Supabase

توجد مرحلة تجريبية للقوائم العامة في `supabase/migrations/20261215110000_public_catalog.sql`. تنشئ جدولين للأئمة والمساجد المنشورين فقط، مع سياسات قراءة عامة وقائمة حقول تمنع إدخال جهات الاتصال والوثائق الخاصة. هذا لا ينقل الحسابات أو الرسائل أو الملفات، ولا يغيّر الموقع المنشور.

بعد تطبيق الترحيل على مشروع تجريبي فقط، يستورد `node scripts/import-public-catalog.mjs` نسخة عامة حديثة لا يزيد عمرها عن ساعة. يجب تزويد العملية بمتغيرات `PUBLIC_CATALOG_URL` (رابط `/v1/catalog`)، و`SUPABASE_URL`، و`SUPABASE_SECRET_KEY` من مخزن أسرار آمن؛ المفتاح سر إداري لا يوضع في الشيفرة أو المتصفح أو سجل الأوامر. يتم الاستبدال في معاملة واحدة، ويرفض الاستيراد النسخ القديمة والقوائم الفارغة افتراضياً؛ لا يستخدم `--allow-empty` إلا عندما يكون الفراغ مقصوداً.

الاستيراد لقطة واحدة، وليس مزامنة تلقائية. لا تستخدم الجداول مصدراً للموقع قبل تنفيذ مزامنة موثوقة ومراجعة حذف البيانات واختبار الصلاحيات ونقل الحسابات. للاختبار المحلي دون حساب Supabase: `node --test tests/supabase-public-schema.test.mjs tests/import-public-catalog.test.mjs`.

## بنية المشروع

```
src/
  App.tsx                 الحالة العامة والتنقل (روابط #/...)
  firebase.ts             تهيئة Firebase
  lib/
    auth.ts               تسجيل الدخول وحالة المستخدم والمدير
    db.ts                 كل القراءة والكتابة في Firestore وStorage
    image.ts              تصغير الصور قبل الحفظ
  components/             واجهات المستخدم
  types/index.ts          أنواع البيانات
  utils/helpers.ts        دوال مساعدة (روابط آمنة، تحقق من المدخلات…)
firestore.rules           قواعد أمان قاعدة البيانات
storage.rules             قواعد أمان الملفات
firebase.json             إعدادات النشر
```

## قبل الإطلاق الرسمي

- [ ] املأ بيانات الجهة المسؤولة في `src/components/PrivacyPage.tsx` (المتغير `OPERATOR`).
- [x] بريد التواصل موحّد في `CONTACT_EMAIL` داخل `src/config.ts`، ويُستخدم في الفوتر وصفحات التواصل والخصوصية وشروط الاستخدام.
- [ ] راجع سياسة الخصوصية (`#/privacy`) وشروط الاستخدام (`#/terms`) مع مختص قانوني في بلدك. في ألمانيا يلزم أيضاً **Impressum**.
- [ ] انشر القواعد (تلقائياً عبر GitHub Actions أو `npm run deploy:rules`) وتأكد من تطبيقها.
- [ ] عيّن حساب المدير، ثم جرّب التسجيل كإمام ثم كمسجد بحسابين مختلفين.
- [ ] اختر ترخيصاً للمشروع (LICENSE) إن كان المستودع عاماً.
- [ ] أضف `aemmah.com` إلى **Authentication → Settings → Authorized domains**.
- [ ] فعّل **Firebase App Check** (reCAPTCHA Enterprise) للحد من الرسائل والبلاغات المزعجة الآلية.

</div>

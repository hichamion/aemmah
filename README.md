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

React 19 · TypeScript · Vite · Tailwind CSS 4 · Firebase Authentication (تسجيل الدخول) · Supabase (PostgreSQL، Storage، Realtime، Edge Functions) · Recharts

## التشغيل محلياً

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # بناء نسخة الإنتاج في dist/
npm run lint     # فحص الأنواع (TypeScript)
npm test         # سياسات قاعدة البيانات (PGlite)، أدوات الترحيل، طبقة البيانات
```

## التجربة المحلية على المحاكي

```bash
VITE_FIREBASE_EMULATOR=1 npm run dev
```
يسجّل التطبيق الدخول عبر محاكي Firebase Auth (المنفذ 9099) بدل المشروع الحقيقي؛ شغّله قبلها بـ `firebase emulators:start --only auth`. البيانات تبقى في مشروع Supabase المحدد بـ `VITE_SUPABASE_URL` و`VITE_SUPABASE_PUBLISHABLE_KEY` (افتراضياً مشروع الموقع، فاستعمل مشروعاً تجريبياً للتجارب).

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

### 3. الملفات
الصور والتسجيلات والوثائق محفوظة في Supabase Storage (انظر «البيانات في Supabase» أدناه)، لا في Firebase Storage ولا داخل قاعدة البيانات.

### 4. تعيين حساب المدير
**بريد الإدارة `admin@aemmah.com`** مدير تلقائياً (مكتوب في `ADMIN_EMAIL` في `src/config.ts` وفي `isAdmin()` في `firestore.rules`):
سجّل به الدخول (بجوجل إن كان حساب Google Workspace، أو «إنشاء حساب بالبريد الإلكتروني» ثم اضغط رابط التأكيد الذي يصل إلى البريد)، ثم حدّث الصفحة. لا يصير مديراً قبل تأكيد البريد.

ولإضافة مدير آخر بحساب مختلف:
1. سجّل الدخول في الموقع مرة واحدة بحسابك.
2. من **Authentication → Users** انسخ الـ **User UID** الخاص بك.
3. في Supabase افتح **SQL Editor** ونفّذ: `insert into public.admins (uid, note) values ('<UID>', 'owner');`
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

   ويستعمل الإجراء أيضاً `SUPABASE_SECRET_KEY` (انظر «الأسرار») و`FIREBASE_TOKEN` من الخطوة 2 (ج).
5. للتجربة افتح **Actions ← Hourly jobs ← Run workflow**. اختيار «dry run» يعرض ما سيُرسل دون إرساله.

المرسل الافتراضي هو `منصة أئمة <contact@alerts.aemmah.com>`، ولا يحتاج هذا العنوان إلى صندوق بريد. لتغييره أضف في **Variables** متغيراً اسمه `MAIL_FROM`.
تُرسل فقط رسائل «راسل الإدارة» التي وصلت منذ 2026-12-02، وترحيب الأئمة الذين سجّلوا منذ 2026-12-01 (`SINCE` في ملف الإجراء)، وكل واحدة مرة واحدة. إن فشل إرسال بريد، تُعاد المحاولة في التشغيل التالي.
تحفظ كل مهمة موضعها في الجدول `job_state`، فلا تقرأ إلا ما جدّ منذ آخر تشغيل.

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

## البيانات في Supabase

تسجيل الدخول بقي في **Firebase Authentication** بنفس الحسابات ونفس معرّفات المستخدمين (UID). أما البيانات والملفات ففي مشروع Supabase `pzpluhzagtfzjeuxmcgl` (منطقة eu-west-1، الخطة المجانية):

- **قاعدة البيانات PostgreSQL**: الجداول والصلاحيات في `supabase/migrations/`. كل جدول عليه Row Level Security تطابق قواعد `firestore.rules` السابقة؛ والمعرّفات هي نفسها معرّفات Firestore، فالروابط المشتركة (`#/imams/<id>`) تبقى صالحة.
- **Firebase ← Supabase**: يرسل الموقع رمز Firebase (ID token) مع كل طلب، ويتحقق منه Supabase (Third-party auth). يلزم أن يحمل كل حساب الصفة `role = "authenticated"`: أُضيفت للحسابات الموجودة مرة واحدة (`scripts/ensure-role-claims.mjs`)، ويحصل عليها الحساب الجديد عند أول دخول من الدالة `supabase/functions/firebase-role` (تتحقق من رمز Firebase نفسه، ولا تغيّر إلا حساب صاحبه، وتحافظ على صفاته الأخرى). تتصل الدالة بـ Google دون أي مفتاح دائم (Workload Identity Federation، وإعدادها في `scripts/setup/firebase-role.mjs`)، بحساب خدمة لا يملك إلا قراءة الحسابات وتعديلها. ويعيد الإجراء الساعي إضافتها لأي حساب ينقصه.
- **الملفات (Storage)**:

| الحاوية | المحتوى | من يقرأ |
|---|---|---|
| `photos` (عامة) | صور الأئمة والمساجد وصور إعلانات الواجهة، بأسماء عشوائية | من يعرف الرابط (يظهر فقط في السجلات المسموح له بقراءتها) |
| `private-docs` | وثائق التأشيرة والشواهد | صاحبها والإدارة |
| `recitations` | عيّنات التلاوة (MP3) | حسب اختيار الإمام: الجميع / الأعضاء / المساجد الموثقة، وصاحبها والإدارة |
| `community` | صور منشورات الملتقى وملفات PDF | أعضاء الملتقى |

| الجدول | المحتوى | من يقرأ |
|---|---|---|
| `admins` | معرّفات المدراء (تُضاف من SQL Editor) | صاحبها فقط |
| `users` | الحساب والدور و`verified` | صاحبها والإدارة |
| `imams` / `imam_contacts` | ملف الإمام / أرقامه وبريده | الجميع بعد الموافقة / صاحبه والإدارة والمساجد الموثقة (للأئمة المعتمدين) |
| `mosques` / `mosque_contacts` | إعلان المسجد / بيانات تواصله | الجميع بعد الموافقة / صاحبه والإدارة والأئمة المعتمدون |
| `private_docs`, `recitations` | بيانات الوثائق والتلاوة (الملف في Storage) | كما في الحاويات أعلاه |
| `applications` | طلبات الترشح | الإمام وصاحب المسجد والإدارة |
| `messages` | الرسائل | الطرفان، والإدارة |
| `reports`, `feedback` | البلاغات ورسائل «راسل الإدارة» | الإدارة فقط |
| `testimonials` / `testimonial_contacts` | الآراء / وسيلة التواصل الخاصة بها | المعتمدة للجميع / الإدارة فقط |
| `posts`, `post_comments`, `post_votes`, `post_poll_votes`, `media`, `files`, `saved_posts`, `notifications`, `community_settings` | الملتقى | الأئمة والإدارة (والتصويت والمحفوظات والإشعارات لصاحبها فقط) |
| `visits`, `visitors`, `profile_stats` | الإحصائيات المجهولة | الإدارة فقط |
| `announcements`, `site_settings` | إعلانات الواجهة | الجميع |
| `job_state`, `welcomes`, `feedback_emails`, `mosque_announcements` | حالة الإجراءات المجدولة | لا أحد من الموقع (مفتاح الخدمة فقط) |

العدّادات (الإعجابات والتعليقات والاستطلاعات)، وملخص التلاوة على ملف الإمام، وتوثيق حساب المسجد عند الموافقة على إعلانه، وتاريخ أول موافقة، وإشعارات التعليقات: كلها تحسبها قاعدة البيانات (triggers)، ولا يستطيع المستخدم تغييرها. واختبارات الصلاحيات في `tests/supabase-app-schema.test.mjs` (PGlite، دون شبكة) و`tests/integration/supabase-live.mjs` (على المشروع الحقيقي بحسابات تجريبية تُحذف بعد الاختبار).

### الأسرار (GitHub → Settings → Secrets and variables → Actions)

| السر | يستعمله |
|---|---|
| `SUPABASE_SECRET_KEY` | كل الإجراءات المجدولة (من Supabase → Project Settings → API Keys → Secret keys) |
| `FIREBASE_TOKEN` | صفة Supabase للحسابات الجديدة (احتياطاً) وحذف حسابات Firebase بعد أسبوع المهلة |
| `RESEND_API_KEY` | البريد |

مفتاح Supabase العام (`sb_publishable_…`) ورابط المشروع في `src/config.ts`، وهما عامّان بطبيعتهما مثل إعدادات Firebase.

### الإجراءات المجدولة والمراقبة
- **كل ساعة** (`hourly-jobs.yml`): الترحيب، إعلان المساجد الجديدة، بريد «راسل الإدارة»، صفة Supabase للحسابات الجديدة، و**فحص الصحة** (`scripts/health-check.mjs`): يفشل — فيصلك بريد من GitHub — إذا لم تُجب الواجهة العامة، أو تعطلت دالة `firebase-role`، أو اقتربت قاعدة البيانات أو الملفات من حدود الخطة المجانية (500 ميغابايت و1 غيغابايت)، أو تأخر حذف حساب، أو بقي الموقع في وضع الصيانة.
- **كل ليلة** (`daily-maintenance.yml`): حذف الملفات التي لم يعد يستعملها أي سجل منذ أسبوع؛ ويفشل إن نقص ملف يحتاجه سجل.
- **النسخ الاحتياطية: غير مؤتمتة بعد** (مسألة مفتوحة: لا تُحفظ أي نسخة في هذا المستودع العام ولو مشفّرة). يمكن تشغيلها يدوياً إلى مكان خاص، انظر أدناه.
- **كل يوم** (`purge-deleted-accounts.yml`): الحذف النهائي للحسابات بعد أسبوع المهلة (السجلات، ثم الملفات، ثم حساب Firebase).
- لوحة Supabase: **Reports** و**Logs** (طلبات الواجهة، Storage، Realtime، Edge Functions) و**Usage** لاستهلاك الخطة.
- **حدود الخطط المجانية وما يُفعل عند الضغط** (مثل رمضان): [`docs/capacity-and-limits.md`](docs/capacity-and-limits.md).

### الصيانة والنسخ الاحتياطية
- **وضع الصيانة**: `node scripts/maintenance.mjs on|off|status` — يبقى الموقع يعرض كل شيء، ويرفض الحفظ برسالة «المنصة في صيانة قصيرة».
- **نسخة يدوية**: `BACKUP_PASSPHRASE=… OUT_DIR=<مجلد خاص> node scripts/backup-supabase.mjs` (مع `SUPABASE_URL` و`SUPABASE_SECRET_KEY`)؛ لا تحفظها في المستودع.
- **استرجاع نسخة**:
  ```bash
  node scripts/maintenance.mjs on
  node scripts/restore-backup.mjs aemmah-backup-….bin --check     # فك التشفير والتحقق فقط
  node scripts/restore-backup.mjs aemmah-backup-….bin --restore   # يستبدل كل البيانات والملفات بالنسخة
  node scripts/maintenance.mjs off
  ```
  (المتغيرات: `SUPABASE_URL` و`SUPABASE_SECRET_KEY` و`BACKUP_PASSPHRASE`). جُرّب الاسترجاع فعلاً قبل الانتقال: حُذفت كل الرسائل وملف تلاوة ثم استُرجعت كاملة.

### الانتقال من Firestore (مرة واحدة)
الأدوات في `scripts/migration/`:
1. `firestore-export.mjs`: نسخة كاملة من Firestore للقراءة فقط (نحو 3,200 قراءة)، في مجلد خاص (فيه بيانات شخصية: لا يُرفع ولا يُشارك، ويُحذف بعد الانتقال).
2. `sync-to-supabase.mjs --export DIR`: يحوّل الوثائق إلى صفوف، ويخرج الصور والتسجيلات والوثائق (base64 داخل الوثائق) إلى Storage مع بصمة SHA-256، ويجعل الجداول مطابقة تماماً للنسخة في معاملة واحدة (الجديد والمعدّل والمحذوف)، ثم يقارن كل صف وكل ملف بعد التحميل. يمكن إعادته بلا ضرر؛ `--local` للتجربة على قاعدة محلية، `--verify-only` للمقارنة فقط.
3. `cutover.mjs --check` ثم `--go`: يجمّد Firestore (القراءة كما كانت، الكتابة مرفوضة؛ `freeze-firestore-rules.mjs`)، ثم آخر نسخة وتحميلها والتحقق منها، ثم يغلق الاستيراد. بعدها يُدمج الفرع في `main` فينشر GitHub Pages الموقع الجديد. مدة التجميد: دقائق قليلة يبقى فيها الموقع للتصفح فقط.
4. `--unfreeze` يلغي التجميد إن توقفت العملية.

### الرجوع إلى Firestore (عند الحاجة)
1. `node scripts/maintenance.mjs on` (لا كتابة في Supabase أثناء النسخ).
2. `node scripts/migration/rollback-to-firestore.mjs --dry-run` ثم دون `--dry-run`: ينسخ كل ما في Supabase إلى Firestore (الملفات تعود داخل الوثائق كما كانت)، ولا يكتب إلا ما اختلف، ثم يتحقق أن Firestore صار مطابقاً لـ Supabase. (جُرّب التحويل العكسي على البيانات الحقيقية: 2,446 وثيقة و74 ملفاً دون أي فرق.)
3. `node scripts/migration/cutover.mjs --unfreeze` (قواعد Firestore الأصلية)، ثم أعد `main` إلى آخر نسخة قبل الانتقال (`e0ee3ad`) لينشر GitHub Pages الموقع السابق.


## بنية المشروع

```
src/
  App.tsx                 الحالة العامة والتنقل (روابط #/...)
  firebase.ts             تهيئة Firebase (تسجيل الدخول فقط)
  supabase.ts             عميل Supabase (يرسل رمز Firebase مع كل طلب)
  lib/
    auth.ts               تسجيل الدخول وحالة المستخدم والمدير
    db.ts                 القراءة والكتابة في Supabase (الجداول والملفات)
    live.ts               القوائم الحية (Realtime)
    rows.ts, errors.ts    تحويل الصفوف والأخطاء إلى ما يستعمله الموقع
    image.ts              تصغير الصور قبل الحفظ
  components/             واجهات المستخدم
  types/index.ts          أنواع البيانات
  utils/helpers.ts        دوال مساعدة (روابط آمنة، تحقق من المدخلات…)
supabase/migrations/      جداول قاعدة البيانات وصلاحياتها (RLS) والحاويات
supabase/functions/       دالة firebase-role
scripts/                  الإجراءات المجدولة، والترحيل، والنسخ الاحتياطية
firestore.rules           قواعد Firestore (مغلقة: لا قراءة ولا كتابة، بعد الانتقال)
firebase.json             إعدادات النشر
```

## قبل الإطلاق الرسمي

- [ ] املأ بيانات الجهة المسؤولة في `src/components/PrivacyPage.tsx` (المتغير `OPERATOR`).
- [x] بريد التواصل موحّد في `CONTACT_EMAIL` داخل `src/config.ts`، ويُستخدم في الفوتر وصفحات التواصل والخصوصية وشروط الاستخدام.
- [ ] راجع سياسة الخصوصية (`#/privacy`) وشروط الاستخدام (`#/terms`) مع مختص قانوني في بلدك. في ألمانيا يلزم أيضاً **Impressum**.
- [ ] أضف السر `SUPABASE_SECRET_KEY` في GitHub (انظر «الأسرار»).
- [ ] قرّر طريقة النسخ الاحتياطية (`docs/open-issues.md`).
- [ ] عيّن حساب المدير، ثم جرّب التسجيل كإمام ثم كمسجد بحسابين مختلفين.
- [ ] اختر ترخيصاً للمشروع (LICENSE) إن كان المستودع عاماً.
- [ ] أضف `aemmah.com` إلى **Authentication → Settings → Authorized domains**.
- [ ] فعّل **Firebase App Check** (reCAPTCHA Enterprise) للحد من الرسائل والبلاغات المزعجة الآلية.

</div>

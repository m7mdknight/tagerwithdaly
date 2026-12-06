<div align="center">

# 🛍️ TagerWithDaly — 100% Free Open-Source E-Commerce Engine
**منصة تجارة إلكترونية مفتوحة المصدر ومجانية 100% — متجر متعدد الفروع والأقسام + منشئ صفحات هبوط للإعلانات (`/p/[slug]`) + رد تلقائي على الكومنتات والرسائل + مخزن وحسابات وأفلييت**

[![MIT License](https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge)](LICENSE)
[![Cloudflare Pages](https://img.shields.io/badge/Frontend-Cloudflare_Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://pages.cloudflare.com)
[![Cloudflare Workers](https://img.shields.io/badge/Backend-Cloudflare_Workers-F38020?style=for-the-badge&logo=cloudflareworkers&logoColor=white)](https://workers.cloudflare.com)
[![Neon PostgreSQL](https://img.shields.io/badge/Database-Neon_PostgreSQL-00E599?style=for-the-badge&logo=postgresql&logoColor=black)](https://neon.tech)
[![Cloudflare R2](https://img.shields.io/badge/Images-Cloudflare_R2_(0_Egress)-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://developers.cloudflare.com/r2/)
[![Built by Mo Daly](https://img.shields.io/badge/Built_by-Mo_Daly_•_iconicma.com-111827?style=for-the-badge)](https://iconicma.com)

<br/>

[![Deploy to Cloudflare Pages](https://img.shields.io/badge/🚀_Deploy_Free_on-Cloudflare_Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://dash.cloudflare.com/?to=/:account/workers-and-pages)
&nbsp;
[![Self-Host Guide PDF](https://img.shields.io/badge/📘_دليل_النشر_المجاني-PDF_AR-2563eb?style=for-the-badge)](docs/TagerWithDaly_Self_Host_Guide_AR.pdf)
&nbsp;
[![Presenter Guide PDF](https://img.shields.io/badge/🎤_دليل_الشرح_المفصل-PDF_AR-7c3aed?style=for-the-badge)](docs/TagerWithDaly_Presenter_Guide_AR.pdf)

</div>

---

## 🖼️ جولة بصرية في واجهة المتجر والداشبورد (Visual Showcase)

| واجهة المتجر الفخمة (Desktop Flagship) | واجهة الموبايل + Bottom Navbar + صفحات الهبوط |
| :---: | :---: |
| ![Storefront Desktop](docs/screenshots/storefront-desktop.svg) | ![Storefront Mobile](docs/screenshots/storefront-mobile-bottomnav.svg) |
| **لوحة الإدارة الاحترافية (Sidebar + CFO + Meta Auto-Reply)** | **بوابة المسوقين (`/affiliate` + Marketing Kit)** |
| ![Admin Dashboard](docs/screenshots/admin-dashboard.svg) | ![Affiliate Portal](docs/screenshots/affiliate-portal.svg) |

---

## 🆚 مقارنة صريحة: TagerWithDaly مقابل EasyOrder و Shopify و Vendora

| الميزة (Feature) | **TagerWithDaly** | **EasyOrder** | **Shopify** | **Vendora** |
| :--- | :---: | :---: | :---: | :---: |
| **الاشتراك الشهري (Price)** | **✅ مجاني 100% (MIT OSS)** | ❌ اشتراك شهري مدفوع | ❌ يبدأ من $29–$299/شهر | ❌ اشتراك شهري مدفوع |
| **عمولة على الطلبات (Sales Fee)** | **✅ 0% نهائياً** | ⚠️ حسب الباقة | ❌ 0.5% – 2% | ⚠️ حسب الباقة |
| **ملكية كاملة للكود والبيانات (Self-Host)** | **✅ ملكك 100%** | ❌ SaaS مغلق | ❌ SaaS مغلق | ❌ SaaS مغلق |
| **متجر كامل متعدد الفروع والأقسام** | **✅ `/`, `/categories`, `/branches`** | ⚠️ محدود | ✅ | ✅ |
| **منشئ صفحات هبوط غير محدودة (`/p/[slug]`)** | **✅ غير محدود + Pixel لكل صفحة** | ✅ | ❌ يحتاج تطبيقات مدفوعة | ⚠️ محدود |
| **محرر Drag & Drop + 5 قوالب جاهزة** | **✅ مدمج مجاناً** | ⚠️ محدود | ⚠️ قوالب مدفوعة ($180+) | ⚠️ محدود |
| **Order Bump + Post-Purchase Upsell** | **✅ مدمج مجاناً** | ✅ | ❌ تطبيقات مدفوعة ($30+/شهر) | ❌ |
| **نظام COD احترافي + بوسطة CSV + بوليصة A6/A4** | **✅ مدمج بالكامل** | ⚠️ جزئي | ❌ تطبيقات مدفوعة | ⚠️ جزئي |
| **مخزن متكامل + موردين + خصم وإرجاع تلقائي** | **✅ مدمج مجاناً** | ❌ | ⚠️ أساسي | ⚠️ أساسي |
| **حسابات CFO (صافي الربح، ROAS، CPA، نسب التأكيد)** | **✅ مدمج + رسوم بيانية** | ❌ | ❌ تطبيقات مدفوعة | ❌ |
| **نظام أفلييت كامل + بوابة `/affiliate` + Marketing Kit** | **✅ مدمج مجاناً** | ❌ | ❌ تطبيقات مدفوعة ($49+/شهر) | ❌ |
| **رد تلقائي مدمج على كومنتات ورسائل فيسبوك/إنستجرام** | **✅ مدمج + محاكي حي (`/api/webhooks/meta`)** | ❌ | ❌ (يحتاج ManyChat مدفوع) | ❌ |
| **عداد المشاهدين اللايف + إشعارات الطلبات اللايف + Bottom Nav** | **✅ مدمج مجاناً** | ⚠️ جزئي | ❌ تطبيقات مدفوعة | ❌ |
| **Meta & TikTok Pixel + Conversions API (CAPI)** | **✅ مدمج من السيرفر مباشرة** | ✅ | ✅ | ✅ |
| **الاحتكار (Vendor Lock-in)** | **❌ لا يوجد** | ⚠️ نعم | ⚠️ نعم | ⚠️ نعم |

---

## 🗺️ 4 مسارات تثبيت مجانية 100% (اختر المسار الأنسب لك)

يمكن لأي شخص تشغيل **`TagerWithDaly`** بالكامل مجاناً (واجهة + باك إند + قاعدة بيانات + صور + مصادقة) عبر أي مسار من المسارات الأربعة التالية:

```mermaid
flowchart TB
    REPO["GitHub Repo: m7mdknight/tagerwithdaly"] --> P1["المسار 1 (الذهبي): Cloudflare Pages + Workers + Neon + R2 + Web Crypto Auth"]
    REPO --> P2["المسار 2 (الأبسط All-in-One): Cloudflare Pages + Supabase (DB + Auth + Storage)"]
    REPO --> P3["المسار 3 (بدون Cloudflare): Netlify / Render + Neon/Supabase + Cloudinary"]
    REPO --> P4["المسار 4 (محلي فوري / VPS): npm run dev + PGlite (بدون تثبيت DB)"]
```

### 🥇 المسار 1 (الذهبي — الموصى به للإعلانات الضخمة): Cloudflare Full Edge Stack
| الطبقة | الأداة المجانية | الحد المجاني |
| :--- | :--- | :--- |
| **الواجهة (Frontend)** | **Cloudflare Pages** | باندويدث لا محدود + SSL مجاني |
| **الباك إند (Backend API)** | **Cloudflare Workers** | 100,000 طلب يومياً مجاناً |
| **قاعدة البيانات (Database)** | **Neon PostgreSQL** | 0.5 GB Postgres سريع جداً |
| **الصور (Images)** | **Cloudflare R2** | 10 GB مجاناً + **0 Egress** |
| **المصادقة (Auth)** | **Web Crypto HMAC Auth (مدمج)** | مجاني 100% بدون حدود |

**خطوات التثبيت (5 دقائق):**
1. اعمل **Fork** لهذا المستودع على حسابك في GitHub.
2. أنشئ قاعدة بيانات مجانية على [neon.tech](https://neon.tech) وانسخ رابط `DATABASE_URL`.
3. افتح [Cloudflare Dashboard](https://dash.cloudflare.com) ← **Workers & Pages** ← **Create** ← اربط مستودعك.
4. أضف متغيرات البيئة: `DATABASE_URL` و `ADMIN_PASSWORD` و `NEXT_PUBLIC_SITE_URL` (واربط R2 Bucket باسم `IMAGES_BUCKET`).
5. اضغط **Deploy** — متجرك جاهز فوراً على `https://yourstore.pages.dev`!

---

### 🥈 المسار 2 (الأبسط للمبتدئين — كل شيء في حساب واحد): Cloudflare Pages + Supabase
- **الواجهة والباك إند:** Cloudflare Pages / Workers.
- **قاعدة البيانات + المصادقة + تخزين الصور:** **Supabase Free** (`500 MB` PostgreSQL + `1 GB` Storage + Auth في لوحة واحدة!).
- **الخطوات:** أنشئ مشروعاً على [supabase.com](https://supabase.com) ← انسخ `DATABASE_URL` (و `SUPABASE_URL` / `SUPABASE_ANON_KEY` اختيارياً) ← ضعهم في Cloudflare Pages ← **Deploy**.

---

### 🥉 المسار 3 (بديل بدون Cloudflare): Netlify / Render + Neon + Cloudinary
- **الواجهة والباك إند:** **Netlify** أو **Render** (خطة مجانية).
- **قاعدة البيانات:** **Neon.tech** أو **Supabase**.
- **الصور:** **Cloudinary** (`25 GB/شهر` مجاناً بضغط WebP تلقائي).
- **المصادقة:** نظام المصادقة المستقل المدمج (`ADMIN_PASSWORD`).

---

### 💻 المسار 4 (التشغيل المحلي الفوري في 30 ثانية — بدون تثبيت أي قاعدة بيانات!)
المشروع مزوّد بقاعدة بيانات **PGlite** مدمجة تعمل تلقائياً محلياً، وحشو تلقائي لـ **12 منتجاً عربياً واقعياً + 3 فروع + 4 أقسام + صفحتي هبوط**:
```bash
git clone https://github.com/m7mdknight/tagerwithdaly.git
cd tagerwithdaly
npm install
npm run dev
```
- **المتجر:** `http://localhost:3000`
- **صفحة هبوط جاهزة:** `http://localhost:3000/p/smart-watch-pro`
- **لوحة الإدارة:** `http://localhost:3000/dashboard` (كلمة المرور الافتراضية: `admin123`)
- **بوابة المسوقين:** `http://localhost:3000/affiliate` (حساب تجريبي: كود `DEMO10` / PIN `1234`)

---

## 📘 ملفات الـ PDF المرفقة بالعربية
1. **[دليل النشر الذاتي المجاني للعملاء (PDF)](docs/TagerWithDaly_Self_Host_Guide_AR.pdf)** — شرح مبسط خطوة بخطوة لنشر متجرك بنفسك مجاناً 100%.
2. **[دليل الشرح والعرض التقديمي المفصل (PDF)](docs/TagerWithDaly_Presenter_Guide_AR.pdf)** — سكريبت شرح المنصة للجمهور + المقارنة التفصيلية + أهم 10 أسئلة وإجاباتها.

---

<div align="center">

**Built by Mo Daly — [iconicma.com](https://iconicma.com)**

[![Built by Mo Daly](https://img.shields.io/badge/Built_by-Mo_Daly_•_iconicma.com-111827?style=for-the-badge)](https://iconicma.com)

</div>

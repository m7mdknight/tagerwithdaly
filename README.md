# Matager One-Page OSS 🛍️

[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**Matager One-Page OSS** is a free, open-source, single-page ads storefront built with Next.js. Launch your own product landing page with Meta & TikTok Pixel tracking, a built-in dashboard, and zero-cost self-hosting — no developer required.

**Matager One-Page OSS** هو متجر إعلانات من صفحة واحدة (Open Source) مبني بـ Next.js. أطلق صفحة هبوط لمنتجك مع تتبع Meta & TikTok Pixel، لوحة تحكم مدمجة، واستضافة مجانية بالكامل — بدون الحاجة إلى مطور.

---

## ✨ Features / المميزات

- **One-Page Ads Storefront** — High-converting single-page product landing page optimized for ad traffic.
- **Meta & TikTok Pixel + Conversions API (CAPI)** — Full funnel tracking with server-side events.
- **Built-in Dashboard Settings** — Manage products, prices, and tracking IDs from `/dashboard`.
- **Zero-Cost Self-Hosting** — Deploy entirely on free tiers (Cloudflare Pages + Workers + Neon + R2).

---

## 🚀 One-Click Deploy

[![Deploy to Cloudflare Pages](https://img.shields.io/badge/Deploy_to-Cloudflare_Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://dash.cloudflare.com/?to=/:account/workers-and-pages)

> Click the button above to fork the repo and deploy to Cloudflare Pages in seconds.

---

## 📦 Local Setup / الإعداد المحلي

```bash
git clone https://github.com/dragonked2/matager-onepage-oss.git
cd matager-onepage-oss
npm install
cp .env.example .env.local   # create env file
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view your store. Dashboard at `/dashboard`.

---

## 🔐 Environment Variables

| Variable | Description | Example |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string (Neon/Supabase) | `postgresql://user:pass@host/db` |
| `ADMIN_PASSWORD` | Password to access `/dashboard` | `your-strong-password` |
| `NEXT_PUBLIC_SITE_URL` | Public URL of your deployed store | `https://yourstore.pages.dev` |

---

## 📄 Self-Hosting Guide (Arabic PDF)

For a complete step-by-step guide (in Arabic) covering every 100% free tool — GitHub, Cloudflare Pages, Neon, Cloudinary, Cloudflare, Telegram, Meta/TikTok Pixel setup, and a pre-launch ads checklist — see:

👉 [docs/Self_Host_Guide_AR.pdf](docs/Self_Host_Guide_AR.pdf)

---

## 🏗️ Stack

Cloudflare Pages + Workers + Neon + R2

## 🏷️ Attribution

Built by Mo Daly — https://iconicma.com

## 📜 License

This project is licensed under the [MIT License](LICENSE). Free to use, modify, and distribute.

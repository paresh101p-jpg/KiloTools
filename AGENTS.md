# Tools Maya — New Tool Addition Workflow (SEO + Blog + Sitemap Auto)

जब भी Tools Maya में कोई **नया tool add** किया जाए, या कोई **पुराना tool update** किया जाए, तो ये workflow follow करना ज़रूरी है। हर नए tool को automatic rich SEO content, case study, blog, sitemap entry मिलेगा।

---

## 🚨 Mandatory First Step: GitHub & Firebase Live Check

जब भी यूज़र कुछ भी पूछे या कोई भी काम करने को बोले, तो **जवाब देने या कोई भी बदलाव करने से पहले**:
1. **GitHub (`origin/master`) check करें** (`git fetch origin` और `git status` / `git show origin/master:...`) ताकि latest GitHub changes दिख जाएं।
2. **Firebase live (`https://toolsmaya.com`) check करें** (live site/hosting status देखें) और जो latest change हुआ है उसे देखकर ही आगे काम करें।

---

## 🔍 Step 0: Tool Research & Suggestion (नया)

हर नए टूल से पहले रिसर्च करनी होगी:

1. **Top 5+ कॉम्पिटीटर वेबसाइट्स देखें** — जो उसी कैटेगरी के टूल देती हैं (जैसे cssgradient.io, WebGradients, CoolHue, ColorZilla आदि)
2. **आज का टॉप ट्रेंडिंग टूल** पहचानें — जो सबसे ज़्यादा सर्च हो रहा है और पब्लिक को ज़रूरत है
3. **Web Search Fail Fallback:** अगर web search/data fetch काम नहीं कर रहा (HTTP 429/429/timeout), तो **पहले 4-5 बार try करें**。अगर फिर भी fail हो, तो अपने knowledge से ऐसा नया टूल आइडिया सोचें जो अभी तक किसी ने न बनाया हो लेकिन पब्लिक को ज़रूरत हो।

---

## 🔁 Step 0.5: REA — Reverse Engineering & Architecture Inspection (नया)

हर कॉम्पिटीटर वेबसाइट पर REA करें:

- टूल का UI कैसे बना है (layout, color picker, preview, export, shareable link)
- कोनसे फंक्शन्स इस्तेमाल हो रहे हैं (clipboard copy, angle control, color stops, etc.)
- डेटा कैसे फ्लो हो रहा है (client-side vs server-side)
- किन लाइब्रेरीज़ या API का इस्तेमाल है

`rea` और `rea-2` MCP servers का उपयोग करें (JADX, Flutter, Native/Rizin, JS/React Native, ADB, Frida, Network आदि)।

---

## 🧠 Step 0.6: अपना ओरिजिनल कोड लिखें (नया)

REA से समझने के बाद, **अपना खुद का कोड लिखें** — कॉपी-पेस्ट नहीं। फीचर्स वही या बेहतर होंगे, लेकिन कोड 100%オリジナル होगा। Tools Maya के लिए नया कोड लिखना अनिवार्य है।

---

## 🤖 Step 0.7: AI / API टूल के लिए नियम (नया)

अगर कोई टूल AI या किसी external API की ज़रूरत रखता है (जैसे Google Gemini, OpenAI, या दूसरा AI मॉडल):

1. टूल को **Tools Maya के backend/server पर नहीं बनाया जाएगा** — Tools Maya 100% client-side और privacy-first है।
2. **User को अपनी खुद की API key add करने को बोलें** (जैसे Google Gemini API key) ताकि वो टूल use कर सके।
3. फ्रंटएंड में API key input field होगा, और सारा AI processing user के अपने ब्राउज़र/क्लाइंट साइड से उनकी API key के ज़रिए होगा।
4. कुछ भी Tools Maya के server पर नहीं जाएगा — privacy rule बना रहेगा।

---

## 📋 नया Tool Add करने के Steps

### Step 1: Catalog में एंट्री जोड़ें
`tools_catalog.json` में नया tool add करें:
- `id` — unique number (last id + 1)
- `slug` — unique URL-friendly name (e.g. `pregnancy-due-date-calculator`)
- `name` — tool का पूरा नाम
- `category` — ऊपर दी गई categories में से कोई एक
- `icon` — SVG icon (stroke="currentColor" का उपयोग करें)
- `description` — संक्षिप्त विवरण (English में)
- `features` — फीचर्स की लिस्ट (array)
- `searchVolume` — अनुमानित मासिक सर्च वॉल्यूम
- `status`: `"live"`
- `updatedAt`: आज की तारीख (YYYY-MM-DD)
- `createdAt`: आज की तारीख (YYYY-MM-DD)
- `rankDate`: आज की तारीख (YYYY-MM-DD)
- `needsFix`: false

### Step 2: Tool Mount Function बनाएं
`tools/<slug>.js` में mount export function बनाएं। इसमें:
- Mobile-safe layout
- कोई `eval()` या `innerHTML` नहीं (XSS से बचाव)
- Client-side only (कोई server upload नहीं)

### Step 3: Hand-Written Curated Content जोड़ें
`scripts/seo_content.mjs` में `TOOL_CONTENT` के andar नए tool ke liye entry add करें:
- `tagline` — ek line mein tool kya karta hai
- `intro` — 2 paragraph detailed explanation
- `features` — 5-6 specific features
- `steps` — how to use, step by step
- `faqs` — 5-7 sawal jawab

Iske bina tool ko sirf auto-generated content milega, jo ranking ke liye kam effective hai.

### Step 4: Duplicate Check चलाएं
```bash
node scripts/check_dup.mjs
```
0 matches आने चाहिए।

### Step 5: SEO + Blog + Sitemap Regenerate करें
```bash
npm run build
```
यह सब automatic करेगा:
- `/tools/<slug>.html` — landing page (unique title, meta, JSON-LD, case study, steps, FAQ, features)
- `/blog/<slug>.html` — long-form guide (1200+ words, case study, comparison table, tips, FAQ)
- `sitemap.xml` — नया URL add होगा with `lastmod` और `image:image`
- `feed.xml` / `feed.json` — RSS और JSON feed update
- `llms.txt` / `llms-full.txt` — AI crawlers के लिए index
- `blog/index.html` — ब्लॉग कार्ड add होगा

### Step 6: Verify SEO
```bash
node scripts/verify_seo.mjs
```
सभी URLs valid होने चाहिए, कोई Devanagari नहीं होना चाहिए blog में।

### Step 7: Git Commit + Push
```bash
git add .
git commit -m "Add <tool-name> tool with SEO content"
git push origin master
```

### Step 8: Firebase Deploy
```bash
firebase deploy --only hosting:toolsmaya-web
```
लाइव हो जाएगा: `https://toolsmaya.com`

---

## 🔄 पुराने Tools को Update करना

अगर कोई पुराना tool update करना हो (content improve, features add, आदि):

1. `tools_catalog.json` में `updatedAt` आज की तारीख कर दें
2. `npm run build` चलाएं — सभी tool pages, blogs, sitemap, feeds auto-regenerate होंगे
3. Commit, push, deploy

**यह सारा workflow हर नए टूल और हर टूल अपडेट पर follow करना अनिवार्य है।**

---

## ✅ हर नए Tool को क्या-क्या मिलेगा (Automatic)

हर tool के landing page (`/tools/<slug>`) और blog (`/blog/<slug>`) में ये सब अपने आप जुड़ेगा:

| सेक्शन | डिटेल |
|--------|-------|
| **Unique Title** | `<tool name> — Free & Private \| Tools Maya` (50-60 कैरेक्टर) |
| **Meta Description** | 140-160 कैरेक्टर, unique |
| **Canonical URL** | `https://toolsmaya.com/tools/<slug>` |
| **OG Tags** | og:title, og:description, og:url, og:image (tool-specific image) |
| **Twitter Card** | summary_large_image |
| **JSON-LD Schema** | SoftwareApplication, FAQPage, BreadcrumbList, Article |
| **Case Study** | Real-life example with scenario + result |
| **Steps** | 5-step how-to-use guide |
| **Features** | Catalog features + 100% local, No sign-up, Mobile-friendly, Instant results, No ads |
| **FAQs** | 5-7 सवाल: फ्री है?, डेटा अपलोड नहीं, फोन पर काम करता है, कैसे खोलें, ऑफलाइन काम करता है |
| **Comparison Table** | Tools Maya vs ad-funded tools vs spreadsheets |
| **Tips** | Common mistakes and best practices |
| **Privacy** | Everything runs in browser, nothing uploaded |

---

## 🏷️ Categories

- US Finance & Tax
- Privacy & PDF
- Image & Media
- Developer & Security
- US Converters
- General Utilities
- Gaming & Fun

---

## 📦 Commands Summary

| काम | Command |
|-----|---------|
| Build everything (tools + blogs + sitemap + feeds + llms) | `npm run build` |
| Rebuild one blog only | `node scripts/generate_blogs.mjs --slug=<slug> --force` |
| Verify SEO | `node scripts/verify_seo.mjs` |
| Check duplicates | `node scripts/check_dup.mjs` |
| Deploy to Firebase | `firebase deploy --only hosting:toolsmaya-web` |
| Submit to IndexNow | `node scripts/ping_indexnow.mjs` |

---

## ⚠️ Important Rules

1. **कोई भी `/tools/<slug>/` static directory page नहीं बनाएं** — tools खुलते हैं `/?tool=<slug>` से
2. **सब कंटेंट English में** — बातचीत Hinglish में हो सकती है, लेकिन website content 100% English
3. **कोई `eval()` / `innerHTML` नहीं** — XSS से बचाव
4. **कोई signup / ads नहीं** — 100% free, client-side only
5. **हर tool को OG image चाहिए** — `assets/og/tool-<slug>.png` (1200x630)
6. **PWA installable** — ऑफलाइन भी काम करना चाहिए
7. **हर नए टूल और हर अपडेट पर पूरा workflow (Step 0 से Step 8) follow करना अनिवार्य है**
8. **अगर AI/API चाहिए → user को अपनी API key add करने को बोलें** — server-side AI नहीं
9. **कोड कॉपी नहीं करना** — REA से समझकर अपना ओरिजिनल कोड लिखें

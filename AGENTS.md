# KiloTools — New Tool Addition Workflow (SEO + Blog + Sitemap Auto)

जब भी KiloTools में कोई **नया tool add** किया जाए, या कोई **पुराना tool update** किया जाए, तो ये workflow follow करना ज़रूरी है। हर नए tool को automatic rich SEO content, case study, blog, sitemap entry मिलेगा।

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
- `status`: `"live"`
- `updatedAt`: आज की तारीख (YYYY-MM-DD)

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
firebase deploy --only hosting:kilotools-web
```
लाइव हो जाएगा: `https://kilotools.krishnavibez.in`

---

## 🔄 पुराने Tools को Update करना

अगर कोई पुराना tool update करना हो (content improve, features add, आदि):

1. `tools_catalog.json` में `updatedAt` आज की तारीख कर दें
2. `npm run build` चलाएं — सभी tool pages, blogs, sitemap, feeds auto-regenerate होंगे
3. Commit, push, deploy

---

## ✅ हर नए Tool को क्या-क्या मिलेगा (Automatic)

हर tool के landing page (`/tools/<slug>`) और blog (`/blog/<slug>`) में ये सब अपने आप जुड़ेगा:

| सेक्शन | डिटेल |
|--------|-------|
| **Unique Title** | `<tool name> — Free & Private \| KiloTools` (50-60 कैरेक्टर) |
| **Meta Description** | 140-160 कैरेक्टर, unique |
| **Canonical URL** | `https://kilotools.krishnavibez.in/tools/<slug>` |
| **OG Tags** | og:title, og:description, og:url, og:image (tool-specific image) |
| **Twitter Card** | summary_large_image |
| **JSON-LD Schema** | SoftwareApplication, FAQPage, BreadcrumbList, Article |
| **Case Study** | Real-life example with scenario + result |
| **Steps** | 5-step how-to-use guide |
| **Features** | Catalog features + 100% local, No sign-up, Mobile-friendly, Instant results, No ads |
| **FAQs** | 5-7 सवाल: फ्री है?, डेटा अपलोड नहीं, फोन पर काम करता है, कैसे खोलें, ऑफलाइन काम करता है |
| **Comparison Table** | KiloTools vs ad-funded tools vs spreadsheets |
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
| Deploy to Firebase | `firebase deploy --only hosting:kilotools-web` |
| Submit to IndexNow | `node scripts/ping_indexnow.mjs` |

---

## ⚠️ Important Rules

1. **कोई भी `/tools/<slug>/` static directory page नहीं बनाएं** — tools खुलते हैं `/?tool=<slug>` से
2. **सब कंटेंट English में** — बातचीत Hinglish में हो सकती है, लेकिन website content 100% English
3. **कोई `eval()` / `innerHTML` नहीं** — XSS से बचाव
4. **कोई signup / ads नहीं** — 100% free, client-side only
5. **हर tool को OG image चाहिए** — `assets/og/tool-<slug>.png` (1200x630)
6. **PWA installable** — ऑफलाइन भी काम करना चाहिए

# KiloTools — free tools that never upload your files

**[kilotools.krishnavibez.in](https://kilotools.krishnavibez.in)** · [All tools](https://kilotools.krishnavibez.in/tools/) · [Guides](https://kilotools.krishnavibez.in/blog/)

KiloTools is a collection of free browser utilities for PDFs, images, US finance and tax, unit conversion, developer work and GTA 6 planning. Every tool runs entirely on your device with JavaScript, so files, numbers and text are never uploaded to a server. No account, no watermark, no daily limit.

## Why it exists

Most "free online tools" upload your file, show an ad, and put the download behind a sign-up. KiloTools does the work in the browser tab:

- **Private by default** — no upload endpoint, no stored files.
- **Instant** — recalculation as you type, no queue.
- **Free** — every tool, every feature, no paywall.
- **Installable** — works as a PWA on Android, iOS and desktop.

## Tool categories

| Category | Examples |
| --- | --- |
| US Finance & Tax | Mortgage, refinance, federal income tax, sales tax, 401(k) and Roth IRA projection |
| Privacy & PDF | Local PDF redaction, PDF merging, EXIF/GPS metadata removal |
| Image & Media | Passport photo maker, bulk WebP/AVIF conversion, compression, image to PDF, QR codes |
| Developer & Security | JWT decoder, JSON formatter, hash and checksum generator, UUID, password tools |
| US Converters | Fraction to decimal, inch to millimetre, world time |
| General Utilities | Age, BMI, TDEE, GPA, percentage, concrete, typing speed |
| Gaming & Fun | GTA 6 heist payout splitter, money grind planner, download size calculator |

## How it is built

Static HTML, CSS and vanilla JavaScript. No server-side processing, no database, no Firebase Storage or Functions. The site is hosted on Firebase Hosting and the source lives in this repository.

## Local development

```bash
# serve the static site
python3 -m http.server 8080

# rebuild every guide and landing page, then the sitemap and feeds
npm run build

# deploy to Firebase Hosting and submit every URL to IndexNow
npm run deploy
```

## Guides

Every tool has a long-form guide with a worked example, comparison table, tips and FAQ: [kilotools.krishnavibez.in/blog](https://kilotools.krishnavibez.in/blog/).

## License

Content and code in this repository are provided for personal and commercial use of the hosted service. Do not republish the guides as your own.

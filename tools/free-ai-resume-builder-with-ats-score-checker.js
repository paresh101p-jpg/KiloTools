/*
 * Free AI Resume Builder & ATS Score Checker — 100% client-side.
 *
 * Everything (resume data, job description, ATS scoring) runs in this browser.
 * Nothing is uploaded to Tools Maya. The optional AI rewrite buttons use the
 * visitor's own API key through the shared window.ToolsMayaAI helper (BYOK),
 * so the request goes straight from the browser to the chosen provider.
 *
 * Security: all user values are written with textContent or escaped before
 * being placed in HTML. No eval, no dynamic code execution.
 */

const STORE_KEY = 'toolsmaya_resume_builder_v1';

/* ------------------------------- helpers -------------------------------- */

const STOP_WORDS = new Set(
  ('a about above after again against all am an and any are as at be because been before being below between both but by ' +
    'can could did do does doing down during each few for from further had has have having he her here hers herself him ' +
    'himself his how i if in into is it its itself just me more most my myself no nor not of off on once only or other ' +
    'our ours ourselves out over own same she should so some such than that the their theirs them themselves then there ' +
    'these they this those through to too under until up very was we were what when where which while who whom why will ' +
    'with would you your yours yourself yourselves work working works role roles job jobs team teams company companies ' +
    'candidate candidates ideal applicant applicants ability able also across using use used need needs needed must ' +
    'strong excellent good great plus preferred required requirements responsibilities responsibility including include ' +
    'including within years year experience experienced knowledge understanding new well etc via per day days week ' +
    'weeks month months time full part position positions opportunity opportunities apply join looking seeking hire ' +
    'hiring benefits salary equal employer diversity inclusive offer offers provide provided help helps ensure ensures ' +
    'environment fast paced based like related field degree bachelor bachelors master masters preferred minimum ' +
    'responsible duties qualifications skills skill tools tool technologies technology').split(/\s+/)
);

const ACTION_VERBS = new Set(
  ('led managed built created designed developed launched delivered drove grew increased reduced improved optimized ' +
    'streamlined automated implemented architected owned spearheaded coordinated executed produced generated saved ' +
    'accelerated scaled trained mentored hired coached analyzed researched tested shipped migrated upgraded maintained ' +
    'negotiated secured won converted retained supported partnered established founded transformed modernized ' +
    'reorganized standardized simplified consolidated recruited onboarded wrote published presented advised consulted ' +
    'engineered programmed coded documented validated measured forecasted planned budgeted scheduled resolved fixed ' +
    'resolved handled processed reviewed audited ensured achieved exceeded surpassed').split(/\s+/)
);

const WEAK_PHRASES = /responsible for|duties included|hard worker|team player|go-getter|think outside the box|detail oriented/i;
const FIRST_PERSON = /\b(i|me|my|mine)\b/i;

function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wordCount(text) {
  const trimmed = (text || '').trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function hasWord(haystack, needle) {
  if (!needle) return false;
  const word = needle.toLowerCase();
  if (/[^a-z0-9]/.test(word)) return haystack.includes(word);
  return new RegExp('(^|[^a-z0-9])' + word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z0-9])').test(haystack);
}

function uniquePush(list, value) {
  if (value && !list.includes(value)) list.push(value);
}

function extractKeywords(jobDescription, limit = 18) {
  if (!jobDescription || !jobDescription.trim()) return [];
  const cleaned = jobDescription
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const freq = new Map();
  cleaned.split(' ').forEach((raw) => {
    const token = raw.replace(/^[.\-]+|[.\-]+$/g, '');
    if (token.length < 3 || STOP_WORDS.has(token)) return;
    if (/^\d+$/.test(token)) return;
    freq.set(token, (freq.get(token) || 0) + 1);
  });
  const keys = [...freq.keys()];
  keys.forEach((token) => {
    if (token.endsWith('s') && token.length > 4) {
      const singular = token.slice(0, -1);
      if (!freq.has(singular)) freq.set(singular, freq.get(token));
    }
  });
  return [...freq.keys()]
    .sort((a, b) => {
      const diff = (freq.get(b) || 0) - (freq.get(a) || 0);
      return diff !== 0 ? diff : a.localeCompare(b);
    })
    .slice(0, limit);
}

/* -------------------------------- state --------------------------------- */

function emptyRole() {
  return { role: '', company: '', location: '', start: '', end: '', bullets: '' };
}
function emptyEducation() {
  return { school: '', degree: '', year: '', details: '' };
}
function emptyProject() {
  return { name: '', desc: '' };
}

function emptyResume() {
  return {
    template: 'classic',
    accent: '#2563eb',
    contact: { name: '', title: '', email: '', phone: '', location: '', linkedin: '', portfolio: '' },
    summary: '',
    experience: [emptyRole()],
    education: [emptyEducation()],
    projects: [],
    skills: '',
    certifications: '',
    jobDescription: ''
  };
}

const SAMPLE = {
  template: 'modern',
  accent: '#2563eb',
  contact: {
    name: 'Alex Morgan',
    title: 'Senior Product Marketing Manager',
    email: 'alex.morgan@email.com',
    phone: '+1 415 555 0132',
    location: 'Austin, TX',
    linkedin: 'linkedin.com/in/alexmorgan',
    portfolio: 'alexmorgan.co'
  },
  summary:
    'Product marketing manager with 7 years of experience launching B2B SaaS products. Led go-to-market for 12 releases that grew qualified pipeline by 46% and cut sales cycle time by 18 days. Strong in positioning, competitive analysis and cross-functional enablement.',
  experience: [
    {
      role: 'Senior Product Marketing Manager',
      company: 'Northwind Cloud',
      location: 'Austin, TX',
      start: '2021',
      end: 'Present',
      bullets:
        'Launched 4 platform releases in 18 months, generating $3.2M in new pipeline.\nLed a 9-person launch squad across product, sales and support, cutting launch time by 30%.\nBuilt 24 sales enablement assets that improved win rate from 21% to 28%.\nRan 15 customer interviews and turned findings into positioning used across 6 campaigns.'
    },
    {
      role: 'Product Marketing Manager',
      company: 'Bluepeak Analytics',
      location: 'Remote',
      start: '2018',
      end: '2021',
      bullets:
        'Grew product-led signups 62% by rebuilding onboarding messaging and lifecycle emails.\nManaged competitive research for 9 rivals and published a quarterly battlecard used by 40 reps.\nPartnered with demand gen on 8 webinars that produced 1,100 marketing qualified leads.'
    }
  ],
  education: [
    {
      school: 'University of Texas at Austin',
      degree: 'BBA, Marketing',
      year: '2012 - 2016',
      details: 'Minor in Data Analytics. Dean\'s List 2015.'
    }
  ],
  projects: [
    { name: 'Pricing Teardown Series', desc: 'Published 6 public teardowns of SaaS pricing pages, cited by 3 industry newsletters.' }
  ],
  skills:
    'Product marketing, Positioning, Competitive analysis, Go-to-market strategy, Salesforce, HubSpot, Google Analytics, SQL, A/B testing, Sales enablement, Copywriting, Roadmap planning',
  certifications: 'Pragmatic Institute PMC-III (2022)\nGoogle Analytics 4 Certification (2023)',
  jobDescription:
    'We are hiring a Senior Product Marketing Manager to own go-to-market strategy for our B2B SaaS platform. You will lead positioning, competitive analysis and messaging for new releases, partner with sales enablement, and build content that grows pipeline. Requirements: 6+ years in product marketing, strong written communication, experience with Salesforce and HubSpot, comfort with data and SQL, and a track record of launching products that hit revenue targets. Experience with pricing research, win/loss analysis and customer interviews is preferred.'
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return emptyResume();
    const parsed = JSON.parse(raw);
    const base = emptyResume();
    const merged = Object.assign(base, parsed);
    merged.contact = Object.assign(base.contact, parsed.contact || {});
    merged.experience = Array.isArray(parsed.experience) && parsed.experience.length
      ? parsed.experience.map((r) => Object.assign(emptyRole(), r))
      : [emptyRole()];
    merged.education = Array.isArray(parsed.education) && parsed.education.length
      ? parsed.education.map((r) => Object.assign(emptyEducation(), r))
      : [emptyEducation()];
    merged.projects = Array.isArray(parsed.projects) ? parsed.projects.map((r) => Object.assign(emptyProject(), r)) : [];
    return merged;
  } catch (_) {
    return emptyResume();
  }
}

/* ------------------------------- analysis ------------------------------- */

function collectText(s) {
  const parts = [s.contact.name, s.contact.title, s.contact.email, s.contact.location, s.contact.linkedin, s.contact.portfolio, s.summary];
  s.experience.forEach((r) => parts.push(r.role, r.company, r.location, r.start, r.end, r.bullets));
  s.education.forEach((r) => parts.push(r.school, r.degree, r.year, r.details));
  s.projects.forEach((r) => parts.push(r.name, r.desc));
  parts.push(s.skills, s.certifications);
  return parts.join(' ').toLowerCase();
}

function allBullets(s) {
  const out = [];
  s.experience.forEach((r) => {
    (r.bullets || '').split(/\n+/).forEach((line) => {
      const t = line.trim();
      if (t) out.push(t);
    });
  });
  return out;
}

function analyze(s) {
  const text = collectText(s);
  const bullets = allBullets(s);
  const totalWords = wordCount(text);
  const keywords = s.jobDescription.trim() ? extractKeywords(s.jobDescription) : [];
  const matched = keywords.filter((k) => hasWord(text, k));
  const missing = keywords.filter((k) => !hasWord(text, k));
  const coverage = keywords.length ? matched.length / keywords.length : 0;
  const summaryText = s.summary.toLowerCase();
  const bulletText = bullets.join(' ').toLowerCase();
  const bodyText = summaryText + ' ' + bulletText;
  const checks = [];

  const add = (id, label, points, max, hint) => {
    checks.push({ id, label, points: Math.max(0, Math.round(points)), max, hint, pass: points >= max });
  };

  /* 1. Contact block */
  const c = s.contact;
  let contact = 0;
  if (c.name.trim()) contact += 2;
  if (/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(c.email.trim())) contact += 3;
  else if (c.email.trim()) contact += 1;
  if ((c.phone.match(/\d/g) || []).length >= 7) contact += 2;
  if (c.location.trim()) contact += 2;
  if (c.linkedin.trim() || c.portfolio.trim()) contact += 1;
  add('contact', 'Contact details (name, email, phone, location, link)', contact, 10,
    'Add your full name, a valid email, a phone number with area code, city/state and a LinkedIn or portfolio link.');

  /* 2. Summary */
  const sumWords = wordCount(s.summary);
  let summary = 0;
  if (s.summary.trim()) {
    summary = sumWords >= 25 && sumWords <= 120 ? 5 : 2;
    if (/\d/.test(s.summary)) summary += 3;
    if (keywords.some((k) => hasWord(summaryText, k))) summary += 2;
  }
  add('summary', 'Professional summary (25-120 words, with a result)', summary, 10,
    'Write 3-4 lines: your role, years of experience, one measurable result and your top skills.');

  /* 3. Work history depth */
  const roles = s.experience.filter((r) => (r.role || '').trim() || (r.company || '').trim());
  let experience = roles.length >= 3 ? 10 : roles.length === 2 ? 8 : roles.length === 1 ? 5 : 0;
  if (roles.length && roles.some((r) => !r.start.trim() || !r.end.trim())) experience -= 2;
  add('experience', 'Work history with role, company and dates', experience, 10,
    'Add at least one role with company and start/end year. Two or three roles score highest.');

  /* 4. Bullet volume */
  let bulletPoints = bullets.length >= 8 ? 10 : bullets.length >= 5 ? 8 : bullets.length >= 3 ? 5 : bullets.length ? 2 : 0;
  const longBullets = bullets.filter((b) => wordCount(b) > 35).length;
  if (longBullets) bulletPoints -= Math.min(4, longBullets * 2);
  add('bullets', 'Six or more achievement bullets, each under 35 words', bulletPoints, 10,
    'Give each role 3-5 short bullets. Start with a verb and keep every bullet under two printed lines.');

  /* 5. Quantified achievements */
  const quantified = bullets.filter((b) => /\d/.test(b)).length;
  const ratio = bullets.length ? quantified / bullets.length : 0;
  const quantPoints = ratio >= 0.4 ? 10 : ratio >= 0.2 ? 7 : quantified > 0 ? 3 : 0;
  add('numbers', 'Measurable results (numbers, %, $, time saved)', quantPoints, 10,
    'Add a number to at least 40% of bullets: revenue, %, users, hours saved, team size or volume.');

  /* 6. Action verbs */
  const strongStarts = bullets.filter((b) => ACTION_VERBS.has(b.toLowerCase().split(/\s+/)[0].replace(/[^a-z]/g, ''))).length;
  const verbRatio = bullets.length ? strongStarts / bullets.length : 0;
  const verbPoints = verbRatio >= 0.7 ? 10 : verbRatio >= 0.4 ? 7 : verbRatio > 0 ? 3 : 0;
  add('verbs', 'Bullets start with strong action verbs', verbPoints, 10,
    'Start bullets with Led, Built, Launched, Grew, Reduced, Automated instead of "Responsible for".');

  /* 7. Keyword match (only when a job description is pasted) */
  if (keywords.length) {
    add('keywords', 'Job description keyword match', coverage * 30, 30,
      'Work the missing keywords into your summary, skills and bullets — but only where they are true.');
  }

  /* 8. Skills section */
  const skillCount = s.skills.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean).length;
  const skillPoints = skillCount >= 10 ? 5 : skillCount >= 6 ? 4 : skillCount >= 3 ? 2 : skillCount ? 1 : 0;
  add('skills', 'Skills section with 6+ relevant skills', skillPoints, 5,
    'List 8-12 skills that appear in the job post, separated by commas.');

  /* 9. Clean writing */
  const firstPerson = FIRST_PERSON.test(bodyText);
  const weak = WEAK_PHRASES.test(bodyText);
  const cleanPoints = !firstPerson && !weak ? 5 : firstPerson && weak ? 0 : 2;
  add('clean', 'No first-person pronouns or filler phrases', cleanPoints, 5,
    'Drop "I", "my", "responsible for" and "team player". Write about outcomes, not duties.');

  /* 10. Resume length */
  const lengthPoints = totalWords >= 250 && totalWords <= 900 ? 5 : totalWords >= 150 ? 3 : 0;
  add('length', 'Resume length between 250 and 900 words', lengthPoints, 5,
    'One page (about 400-650 words) is ideal for most roles. Two pages only for 10+ years.');

  const raw = checks.reduce((sum, chk) => sum + chk.points, 0);
  const max = checks.reduce((sum, chk) => sum + chk.max, 0) || 1;
  const score = Math.max(0, Math.min(100, Math.round((raw / max) * 100)));
  const grade = score >= 85 ? 'ATS ready' : score >= 70 ? 'Good — small fixes' : score >= 50 ? 'Needs work' : 'At risk';
  const tone = score >= 85 ? '#16a34a' : score >= 70 ? '#d97706' : '#dc2626';

  return { score, grade, tone, checks, matched, missing, keywords, coverage, bullets, totalWords };
}

/* ------------------------------- rendering ------------------------------ */

function contactLine(c) {
  return [c.email, c.phone, c.location, c.linkedin, c.portfolio].map((v) => (v || '').trim()).filter(Boolean).join('  •  ');
}

function renderPreview(s, analysis) {
  const sections = [];
  const contact = contactLine(s.contact);

  if (s.summary.trim()) {
    sections.push(`<section class="rb-sec"><h2>Professional Summary</h2><p>${esc(s.summary.trim())}</p></section>`);
  }

  if (s.experience.some((r) => (r.role || r.company || r.bullets).trim())) {
    const items = s.experience
      .filter((r) => (r.role || r.company || r.bullets).trim())
      .map((r) => {
        const dates = [r.start, r.end].filter((x) => x && x.trim()).join(' – ');
        const bullets = (r.bullets || '').split(/\n+/).map((b) => b.trim()).filter(Boolean);
        return `<article class="rb-job">
          <div class="rb-job-head">
            <strong>${esc(r.role || 'Role')}</strong>
            <span class="rb-dates">${esc(dates)}</span>
          </div>
          <div class="rb-job-sub">${esc([r.company, r.location].filter((x) => x && x.trim()).join(' · '))}</div>
          ${bullets.length ? `<ul>${bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
        </article>`;
      })
      .join('');
    sections.push(`<section class="rb-sec"><h2>Professional Experience</h2>${items}</section>`);
  }

  if (s.education.some((r) => (r.school || r.degree || r.details).trim())) {
    const items = s.education
      .filter((r) => (r.school || r.degree || r.details).trim())
      .map((r) => `<article class="rb-job">
          <div class="rb-job-head">
            <strong>${esc(r.school || 'School')}</strong>
            <span class="rb-dates">${esc(r.year || '')}</span>
          </div>
          <div class="rb-job-sub">${esc(r.degree || '')}</div>
          ${r.details.trim() ? `<p class="rb-small">${esc(r.details.trim())}</p>` : ''}
        </article>`)
      .join('');
    sections.push(`<section class="rb-sec"><h2>Education</h2>${items}</section>`);
  }

  if (s.projects.some((r) => (r.name || r.desc).trim())) {
    const items = s.projects
      .filter((r) => (r.name || r.desc).trim())
      .map((r) => `<div class="rb-proj"><strong>${esc(r.name || 'Project')}</strong>${r.desc.trim() ? ` — ${esc(r.desc.trim())}` : ''}</div>`)
      .join('');
    sections.push(`<section class="rb-sec"><h2>Projects</h2>${items}</section>`);
  }

  const skillList = s.skills.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);
  if (skillList.length) {
    sections.push(`<section class="rb-sec"><h2>Skills</h2><p>${esc(skillList.join(' · '))}</p></section>`);
  }

  const certs = s.certifications.split(/\n+/).map((x) => x.trim()).filter(Boolean);
  if (certs.length) {
    sections.push(`<section class="rb-sec"><h2>Certifications</h2><ul>${certs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`);
  }

  const empty = !sections.length;
  const header = `<header class="rb-head">
      <h1>${esc(s.contact.name || 'Your Name')}</h1>
      ${s.contact.title.trim() ? `<div class="rb-title">${esc(s.contact.title.trim())}</div>` : ''}
      ${contact ? `<div class="rb-contact">${esc(contact)}</div>` : ''}
    </header>`;

  return `<div id="rb-page" class="rb-page rb-t-${esc(s.template)}" style="--rb-accent:${esc(s.accent)}">
    ${header}
    ${empty ? '<p class="rb-empty">Start typing on the left — your resume builds here live, ready to print as a clean ATS-safe PDF.</p>' : sections.join('')}
    <footer class="rb-foot">ATS score ${analysis.score}/100 · single column, no tables or graphics · built with Tools Maya</footer>
  </div>`;
}

function scoreColor(score) {
  return score >= 85 ? '#16a34a' : score >= 70 ? '#d97706' : '#dc2626';
}

function renderATS(analysis, hasJob) {
  const { score, grade, checks, matched, missing } = analysis;
  const color = scoreColor(score);
  const keywordsBlock = !hasJob
    ? `<p class="rb-note">Paste the job description above to unlock the 30-point keyword match and see exactly which words are missing.</p>`
    : `<div class="rb-kw">
        <div class="rb-kw-col">
          <strong>Matched (${matched.length}/${analysis.keywords.length})</strong>
          <div class="rb-chips">${matched.length ? matched.map((k) => `<span class="rb-chip ok">${esc(k)}</span>`).join('') : '<span class="rb-chip muted">none yet</span>'}</div>
        </div>
        <div class="rb-kw-col">
          <strong>Missing keywords</strong>
          <div class="rb-chips">${missing.length ? missing.map((k) => `<span class="rb-chip miss">${esc(k)}</span>`).join('') : '<span class="rb-chip ok">all covered</span>'}</div>
        </div>
      </div>
      ${missing.length ? '<button id="rb-copy-missing" class="btn-ghost" type="button" style="padding:6px 12px;font-size:0.82rem;">Copy missing keywords</button>' : ''}`;

  const rows = checks
    .map((chk) => {
      const good = chk.points >= chk.max;
      const partial = chk.points > 0 && !good;
      const mark = good ? '✓' : partial ? '±' : '✕';
      const tint = good ? '#16a34a' : partial ? '#d97706' : '#dc2626';
      return `<details class="rb-check" ${good ? '' : 'open'}>
        <summary>
          <span style="color:${tint};font-weight:700;">${mark}</span>
          <span class="rb-check-label">${esc(chk.label)}</span>
          <span class="rb-check-pts">${chk.points}/${chk.max}</span>
        </summary>
        ${good ? '' : `<p>${esc(chk.hint)}</p>`}
      </details>`;
    })
    .join('');

  return `<section class="rb-card" id="rb-ats-card">
      <div class="rb-score-row">
        <div class="rb-score-ring" style="--rb-score-color:${color};--rb-pct:${score * 3.6}deg">
          <span id="rb-score-value" style="color:${color}">${score}</span>
          <small>/100</small>
        </div>
        <div style="min-width:0;">
          <h3 style="margin:0 0 2px;font-size:1.05rem;">ATS Score — <span id="rb-score-grade" style="color:${color}">${esc(grade)}</span></h3>
          <p class="rb-note" style="margin:0;">Checked like a real applicant tracking system: sections, dates, keywords, numbers and formatting. ${analysis.totalWords} words · ${analysis.bullets.length} bullets${analysis.keywords.length ? ` · ${Math.round(analysis.coverage * 100)}% keyword match` : ''}.</p>
        </div>
      </div>
      ${keywordsBlock}
      <div id="rb-check-list" class="rb-checks">${rows}</div>
    </section>`;
}

/* --------------------------------- mount -------------------------------- */

export function mount(container) {
  const state = loadState();
  let saveTimer = null;
  let lastAiText = '';

  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(state));
      } catch (_) {}
    }, 250);
  }

  container.innerHTML = `
    <style>
      #rb-app{display:grid;gap:14px;grid-template-columns:minmax(0,1fr);width:100%;min-width:0;}
      #rb-app .rb-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;}
      #rb-app .rb-card h3{font-size:1rem;margin:0 0 10px;}
      #rb-app label{display:block;font-size:0.8rem;color:var(--muted);margin:0 0 4px;}
      #rb-app input[type=text],#rb-app input[type=email],#rb-app input[type=tel],#rb-app input[type=url],#rb-app textarea,#rb-app select{
        width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;
        background:var(--bg);color:var(--text);font-size:0.88rem;font-family:inherit;
      }
      #rb-app textarea{resize:vertical;line-height:1.45;}
      #rb-app .rb-grid2{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));min-width:0;}
      #rb-app .rb-sec-block{border:1px solid var(--border-outer);border-radius:10px;padding:10px;margin:0 0 10px;background:var(--bg);min-width:0;}
      #rb-app .rb-sec-block summary{cursor:pointer;font-size:0.86rem;font-weight:600;color:var(--text);}
      #rb-app .rb-sec-block[open] summary{margin-bottom:8px;}
      #rb-app .rb-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;min-width:0;}
      #rb-app .rb-muted{color:var(--muted);font-size:0.8rem;line-height:1.5;margin:6px 0 0;}
      #rb-app .rb-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;min-width:0;}
      #rb-app .rb-actions button{padding:8px 14px;font-size:0.86rem;}
      #rb-app .rb-status{margin:8px 0 0;font-size:0.82rem;color:var(--muted);min-width:0;word-break:break-word;}
      #rb-app .rb-status.err{color:#dc2626;}
      #rb-app .rb-status.ok{color:#16a34a;}
      #rb-app .rb-note{color:var(--muted);font-size:0.8rem;line-height:1.55;margin:6px 0;}
      #rb-app .rb-score-row{display:flex;gap:14px;align-items:center;min-width:0;flex-wrap:wrap;}
      #rb-app .rb-score-ring{width:86px;height:86px;flex:0 0 86px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;
        background:conic-gradient(var(--rb-score-color) var(--rb-pct),var(--border-outer) 0);position:relative;}
      #rb-app .rb-score-ring::before{content:'';position:absolute;inset:7px;border-radius:50%;background:var(--surface);}
      #rb-app .rb-score-ring span{position:relative;font-size:1.45rem;font-weight:800;line-height:1;}
      #rb-app .rb-score-ring small{position:relative;font-size:0.68rem;color:var(--muted);}
      #rb-app .rb-kw{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));margin:12px 0 6px;min-width:0;}
      #rb-app .rb-chips{display:flex;gap:5px;flex-wrap:wrap;margin-top:5px;min-width:0;}
      #rb-app .rb-chip{font-size:0.74rem;padding:2px 7px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);}
      #rb-app .rb-chip.ok{border-color:#86efac;background:#f0fdf4;color:#166534;}
      #rb-app .rb-chip.miss{border-color:#fca5a5;background:#fef2f2;color:#991b1b;}
      #rb-app .rb-chip.muted{color:var(--muted);}
      #rb-app .rb-checks{margin-top:10px;display:grid;gap:4px;}
      #rb-app .rb-check{border:1px solid var(--border-outer);border-radius:8px;padding:6px 9px;background:var(--bg);min-width:0;}
      #rb-app .rb-check summary{display:flex;gap:8px;align-items:center;cursor:pointer;font-size:0.82rem;list-style:none;min-width:0;}
      #rb-app .rb-check summary::-webkit-details-marker{display:none;}
      #rb-app .rb-check-label{flex:1;min-width:0;}
      #rb-app .rb-check-pts{color:var(--muted);font-size:0.76rem;white-space:nowrap;}
      #rb-app .rb-check p{margin:6px 0 2px;font-size:0.78rem;color:var(--muted);line-height:1.45;}
      #rb-app .rb-preview-wrap{position:sticky;top:10px;}
      #rb-app .rb-page{background:#fff;color:#111827;border:1px solid var(--border-outer);border-radius:6px;padding:26px 28px;font-size:12px;line-height:1.45;
        box-shadow:0 6px 20px rgba(15,23,42,0.08);max-width:100%;overflow-wrap:anywhere;}
      #rb-app .rb-page *{max-width:100%;}
      #rb-app .rb-page h1{font-size:23px;margin:0 0 3px;letter-spacing:0.2px;color:#111827;}
      #rb-app .rb-title{font-size:12.5px;font-weight:600;color:var(--rb-accent);margin-bottom:5px;}
      #rb-app .rb-contact{font-size:10.5px;color:#4b5563;line-height:1.5;}
      #rb-app .rb-sec{margin-top:14px;}
      #rb-app .rb-sec h2{font-size:11px;text-transform:uppercase;letter-spacing:1.1px;margin:0 0 6px;padding-bottom:3px;border-bottom:1px solid #d1d5db;color:#111827;}
      #rb-app .rb-sec p{margin:0 0 6px;}
      #rb-app .rb-job{margin:0 0 9px;}
      #rb-app .rb-job-head{display:flex;justify-content:space-between;gap:8px;font-size:12px;flex-wrap:wrap;}
      #rb-app .rb-dates{font-size:10px;color:#6b7280;white-space:nowrap;}
      #rb-app .rb-job-sub{font-size:11px;color:#374151;font-weight:600;}
      #rb-app .rb-sec ul{margin:5px 0 0;padding-left:17px;}
      #rb-app .rb-sec li{margin:0 0 3px;}
      #rb-app .rb-small{margin:2px 0 0;font-size:10.5px;color:#4b5563;}
      #rb-app .rb-proj{margin:0 0 5px;}
      #rb-app .rb-empty{color:#9ca3af;text-align:center;padding:34px 8px;font-size:12px;}
      #rb-app .rb-foot{margin-top:16px;padding-top:6px;border-top:1px dashed #e5e7eb;font-size:9px;color:#9ca3af;text-align:center;}
      #rb-app .rb-page.rb-t-modern{padding-left:34px;border-left:5px solid var(--rb-accent);}
      #rb-app .rb-page.rb-t-modern h1{font-size:25px;}
      #rb-app .rb-page.rb-t-modern .rb-sec h2{border-bottom:none;color:var(--rb-accent);letter-spacing:1.4px;}
      #rb-app .rb-page.rb-t-compact{padding:20px 22px;font-size:11px;}
      #rb-app .rb-page.rb-t-compact h1{font-size:20px;}
      #rb-app .rb-page.rb-t-compact .rb-sec{margin-top:10px;}
      #rb-app .rb-page.rb-t-classic h1,#rb-app .rb-page.rb-t-classic .rb-head{text-align:center;}
      #rb-app .rb-page.rb-t-classic .rb-sec h2{text-align:center;border-bottom:1px solid #9ca3af;letter-spacing:1.6px;}
      #rb-app .rb-page.rb-t-classic .rb-job-head{text-align:left;}
      @media (min-width:920px){#rb-app{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start;}}
      @media print{
        body *{visibility:hidden !important;}
        #rb-page,#rb-page *{visibility:visible !important;}
        #rb-page{position:absolute;left:0;top:0;width:100%;border:none;box-shadow:none;border-radius:0;padding:16mm 14mm;font-size:11.2pt;}
        #rb-page .rb-foot{display:none;}
        @page{margin:0;}
      }
    </style>

    <div id="rb-app">
      <div style="display:grid;gap:14px;min-width:0;">

        <section class="rb-card">
          <div class="rb-row" style="justify-content:space-between;">
            <div style="min-width:0;">
              <h3 style="margin:0;">1. Your details</h3>
              <p class="rb-muted" style="margin:2px 0 0;">Saved automatically in this browser. Nothing is uploaded.</p>
            </div>
            <div class="rb-row">
              <button id="rb-sample" class="btn-ghost" type="button" style="padding:6px 12px;font-size:0.82rem;">Load sample</button>
              <button id="rb-reset" class="btn-ghost" type="button" style="padding:6px 12px;font-size:0.82rem;">Clear all</button>
            </div>
          </div>

          <div class="rb-grid2" style="margin-top:10px;">
            <div><label for="rb-name">Full name</label><input id="rb-name" type="text" data-scope="contact" data-field="name" placeholder="Alex Morgan" autocomplete="name"/></div>
            <div><label for="rb-title-field">Target job title</label><input id="rb-title-field" type="text" data-scope="contact" data-field="title" placeholder="Senior Product Manager"/></div>
            <div><label for="rb-email">Email</label><input id="rb-email" type="email" data-scope="contact" data-field="email" placeholder="you@email.com" autocomplete="email"/></div>
            <div><label for="rb-phone">Phone</label><input id="rb-phone" type="tel" data-scope="contact" data-field="phone" placeholder="+1 415 555 0132" autocomplete="tel"/></div>
            <div><label for="rb-location">City, State / Country</label><input id="rb-location" type="text" data-scope="contact" data-field="location" placeholder="Austin, TX"/></div>
            <div><label for="rb-linkedin">LinkedIn</label><input id="rb-linkedin" type="text" data-scope="contact" data-field="linkedin" placeholder="linkedin.com/in/you"/></div>
            <div><label for="rb-portfolio">Portfolio / GitHub</label><input id="rb-portfolio" type="text" data-scope="contact" data-field="portfolio" placeholder="yoursite.com"/></div>
          </div>
        </section>

        <section class="rb-card">
          <h3>2. Professional summary</h3>
          <textarea id="rb-summary" rows="4" data-scope="state" data-field="summary" placeholder="3-4 lines: role, years of experience, one measurable result, top skills."></textarea>
          <p class="rb-muted" id="rb-summary-count">0 words · aim for 25-120</p>
          <div class="rb-actions" style="margin-top:8px;">
            <button id="rb-ai-summary" class="btn-ghost" type="button" style="padding:7px 12px;font-size:0.84rem;">✨ AI write summary</button>
            <button id="rb-ai-polish" class="btn-ghost" type="button" style="padding:7px 12px;font-size:0.84rem;">✨ AI polish summary</button>
            <button id="rb-ai-tailor" class="btn-ghost" type="button" style="padding:7px 12px;font-size:0.84rem;">✨ AI tailor to job</button>
          </div>
          <div id="rb-ai-out" style="display:none;margin-top:10px;border:1px dashed var(--border-outer);border-radius:10px;padding:10px;background:var(--bg);min-width:0;">
            <div class="rb-row" style="justify-content:space-between;">
              <strong style="font-size:0.84rem;">AI suggestion</strong>
              <button id="rb-ai-apply" class="btn-primary" type="button" style="padding:5px 11px;font-size:0.8rem;">Apply to summary</button>
            </div>
            <p id="rb-ai-text" class="rb-muted" style="margin:8px 0 0;white-space:pre-wrap;"></p>
          </div>
          <p id="rb-ai-status" class="rb-status"></p>
        </section>

        <section class="rb-card">
          <div class="rb-row" style="justify-content:space-between;">
            <h3 style="margin:0;">3. Work experience</h3>
            <button id="rb-add-role" class="btn-ghost" type="button" style="padding:6px 12px;font-size:0.82rem;">+ Add role</button>
          </div>
          <div id="rb-roles" style="margin-top:10px;"></div>
        </section>

        <section class="rb-card">
          <div class="rb-row" style="justify-content:space-between;">
            <h3 style="margin:0;">4. Education</h3>
            <button id="rb-add-edu" class="btn-ghost" type="button" style="padding:6px 12px;font-size:0.82rem;">+ Add education</button>
          </div>
          <div id="rb-edu-list" style="margin-top:10px;"></div>
        </section>

        <section class="rb-card">
          <div class="rb-row" style="justify-content:space-between;">
            <h3 style="margin:0;">5. Projects</h3>
            <button id="rb-add-project" class="btn-ghost" type="button" style="padding:6px 12px;font-size:0.82rem;">+ Add project</button>
          </div>
          <div id="rb-projects" style="margin-top:10px;"></div>
        </section>

        <section class="rb-card">
          <h3>6. Skills &amp; certifications</h3>
          <label for="rb-skills">Skills (comma separated — mirror the job post)</label>
          <textarea id="rb-skills" rows="2" data-scope="state" data-field="skills" placeholder="Product marketing, SQL, Salesforce, A/B testing…"></textarea>
          <label for="rb-certs" style="margin-top:8px;">Certifications (one per line, optional)</label>
          <textarea id="rb-certs" rows="2" data-scope="state" data-field="certifications" placeholder="Google Analytics 4 (2023)"></textarea>
        </section>

        <section class="rb-card">
          <h3>7. Match a job description</h3>
          <p class="rb-muted" style="margin:0 0 6px;">Paste the job post. The checker compares it with your resume and lists the words you are missing — all locally.</p>
          <textarea id="rb-jd" rows="5" data-scope="state" data-field="jobDescription" placeholder="Paste the full job description here…"></textarea>
          <div class="rb-actions">
            <button id="rb-ats-run" class="btn-primary" type="button">Check ATS score</button>
            <button id="rb-copy-text" class="btn-ghost" type="button">Copy resume as text</button>
          </div>
          <p id="rb-action-status" class="rb-status"></p>
        </section>

        <section class="rb-card">
          <h3>8. Design &amp; export</h3>
          <div class="rb-grid2">
            <div>
              <label for="rb-template">Template (all ATS-safe)</label>
              <select id="rb-template">
                <option value="classic">Classic — centered serif feel</option>
                <option value="modern">Modern — accent sidebar</option>
                <option value="compact">Compact — fits more on one page</option>
              </select>
            </div>
            <div>
              <label for="rb-accent">Accent colour</label>
              <input id="rb-accent" type="color" value="#2563eb" style="width:100%;height:38px;padding:2px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);"/>
            </div>
          </div>
          <div class="rb-actions">
            <button id="rb-print" class="btn-primary" type="button">Print / Save as PDF</button>
            <button id="rb-export" class="btn-ghost" type="button">Export JSON</button>
            <button id="rb-import-btn" class="btn-ghost" type="button">Import JSON</button>
            <input id="rb-import" type="file" accept="application/json,.json" style="display:none;"/>
          </div>
          <p class="rb-muted">Print opens your browser dialog — choose “Save as PDF”. There is no watermark, no sign-up and no page limit.</p>
          <p id="rb-file-status" class="rb-status"></p>
          <div id="rb-file-link" style="display:none;margin-top:6px;"></div>
        </section>

      </div>

      <div class="rb-preview-wrap" style="display:grid;gap:14px;min-width:0;">
        <div id="rb-preview-host"></div>
        <div id="rb-ats-host"></div>
      </div>
    </div>
  `;

  const $ = (sel) => container.querySelector(sel);

  /* ---------------------------- form rendering --------------------------- */

  function renderRoles() {
    const host = $('#rb-roles');
    host.innerHTML = state.experience
      .map(
        (r, i) => `<details class="rb-sec-block" open>
          <summary>Role ${i + 1}${r.role ? ' — ' + esc(r.role) : ''}</summary>
          <div class="rb-grid2">
            <div><label for="rb-role-${i}">Job title</label><input id="rb-role-${i}" type="text" data-scope="exp" data-idx="${i}" data-field="role" value="${esc(r.role)}" placeholder="Product Manager"/></div>
            <div><label for="rb-company-${i}">Company</label><input id="rb-company-${i}" type="text" data-scope="exp" data-idx="${i}" data-field="company" value="${esc(r.company)}" placeholder="Acme Inc."/></div>
            <div><label for="rb-start-${i}">Start</label><input id="rb-start-${i}" type="text" data-scope="exp" data-idx="${i}" data-field="start" value="${esc(r.start)}" placeholder="2021"/></div>
            <div><label for="rb-end-${i}">End</label><input id="rb-end-${i}" type="text" data-scope="exp" data-idx="${i}" data-field="end" value="${esc(r.end)}" placeholder="Present"/></div>
            <div><label for="rb-loc-${i}">Location</label><input id="rb-loc-${i}" type="text" data-scope="exp" data-idx="${i}" data-field="location" value="${esc(r.location)}" placeholder="Remote"/></div>
          </div>
          <label for="rb-bullets-${i}" style="margin-top:8px;">Achievements — one per line (start with a verb, add a number)</label>
          <textarea id="rb-bullets-${i}" rows="4" data-scope="exp" data-idx="${i}" data-field="bullets" placeholder="Led 4 launches that generated $3.2M in pipeline.">${esc(r.bullets)}</textarea>
          <div class="rb-row" style="margin-top:6px;">
            <button class="btn-ghost rb-del" data-scope="exp" data-idx="${i}" type="button" style="padding:4px 10px;font-size:0.78rem;">Remove role</button>
          </div>
        </details>`
      )
      .join('');
  }

  function renderEducation() {
    const host = $('#rb-edu-list');
    host.innerHTML = state.education
      .map(
        (r, i) => `<details class="rb-sec-block">
          <summary>Education ${i + 1}${r.school ? ' — ' + esc(r.school) : ''}</summary>
          <div class="rb-grid2">
            <div><label for="rb-school-${i}">School</label><input id="rb-school-${i}" type="text" data-scope="edu" data-idx="${i}" data-field="school" value="${esc(r.school)}" placeholder="University of Texas"/></div>
            <div><label for="rb-degree-${i}">Degree</label><input id="rb-degree-${i}" type="text" data-scope="edu" data-idx="${i}" data-field="degree" value="${esc(r.degree)}" placeholder="BBA, Marketing"/></div>
            <div><label for="rb-year-${i}">Years</label><input id="rb-year-${i}" type="text" data-scope="edu" data-idx="${i}" data-field="year" value="${esc(r.year)}" placeholder="2012 - 2016"/></div>
            <div><label for="rb-edu-details-${i}">Details (optional)</label><input id="rb-edu-details-${i}" type="text" data-scope="edu" data-idx="${i}" data-field="details" value="${esc(r.details)}" placeholder="GPA, honours, relevant coursework"/></div>
          </div>
          <div class="rb-row" style="margin-top:6px;">
            <button class="btn-ghost rb-del" data-scope="edu" data-idx="${i}" type="button" style="padding:4px 10px;font-size:0.78rem;">Remove</button>
          </div>
        </details>`
      )
      .join('');
  }

  function renderProjects() {
    const host = $('#rb-projects');
    if (!state.projects.length) {
      host.innerHTML = '<p class="rb-muted">No projects yet — useful for students and career switchers.</p>';
      return;
    }
    host.innerHTML = state.projects
      .map(
        (r, i) => `<div class="rb-sec-block">
          <div class="rb-grid2">
            <div><label for="rb-proj-name-${i}">Project name</label><input id="rb-proj-name-${i}" type="text" data-scope="proj" data-idx="${i}" data-field="name" value="${esc(r.name)}" placeholder="Portfolio tracker"/></div>
            <div><label for="rb-proj-desc-${i}">One-line result</label><input id="rb-proj-desc-${i}" type="text" data-scope="proj" data-idx="${i}" data-field="desc" value="${esc(r.desc)}" placeholder="Built a React app used by 300 students"/></div>
          </div>
          <div class="rb-row" style="margin-top:6px;">
            <button class="btn-ghost rb-del" data-scope="proj" data-idx="${i}" type="button" style="padding:4px 10px;font-size:0.78rem;">Remove</button>
          </div>
        </div>`
      )
      .join('');
  }

  function fillForm() {
    $('#rb-name').value = state.contact.name;
    $('#rb-title-field').value = state.contact.title;
    $('#rb-email').value = state.contact.email;
    $('#rb-phone').value = state.contact.phone;
    $('#rb-location').value = state.contact.location;
    $('#rb-linkedin').value = state.contact.linkedin;
    $('#rb-portfolio').value = state.contact.portfolio;
    $('#rb-summary').value = state.summary;
    $('#rb-skills').value = state.skills;
    $('#rb-certs').value = state.certifications;
    $('#rb-jd').value = state.jobDescription;
    $('#rb-template').value = state.template;
    $('#rb-accent').value = state.accent;
    $('#rb-summary-count').textContent = wordCount(state.summary) + ' words · aim for 25-120';
    renderRoles();
    renderEducation();
    renderProjects();
  }

  /* ------------------------------ rendering ------------------------------ */

  function render() {
    const analysis = analyze(state);
    $('#rb-preview-host').innerHTML = renderPreview(state, analysis);
    $('#rb-ats-host').innerHTML = renderATS(analysis, Boolean(state.jobDescription.trim()));
    bindPreviewButtons();
    save();
  }

  function bindPreviewButtons() {
    const copyMissing = container.querySelector('#rb-copy-missing');
    if (copyMissing) {
      copyMissing.addEventListener('click', async () => {
        const analysis = analyze(state);
        const text = analysis.missing.join(', ');
        try {
          await navigator.clipboard.writeText(text);
          setStatus('#rb-action-status', '✅ Missing keywords copied.', 'ok');
        } catch (_) {
          setStatus('#rb-action-status', 'Copy failed — select the red keywords above manually.', 'err');
        }
      });
    }
  }

  function setStatus(sel, message, kind) {
    const el = $(sel);
    if (!el) return;
    el.textContent = message;
    el.className = 'rb-status' + (kind ? ' ' + kind : '');
  }

  function refreshAll() {
    $('#rb-summary-count').textContent = wordCount(state.summary) + ' words · aim for 25-120';
    render();
  }

  /* ------------------------------ form events ---------------------------- */

  container.addEventListener('input', (event) => {
    const el = event.target;
    if (!el || !el.dataset || !el.dataset.scope) return;
    const scope = el.dataset.scope;
    const field = el.dataset.field;
    if (scope === 'state') {
      state[field] = el.value;
    } else if (scope === 'contact') {
      state.contact[field] = el.value;
    } else if (scope === 'exp' || scope === 'edu' || scope === 'proj') {
      const list = scope === 'exp' ? state.experience : scope === 'edu' ? state.education : state.projects;
      const item = list[Number(el.dataset.idx)];
      if (item && field) item[field] = el.value;
    } else {
      return;
    }
    refreshAll();
  });

  container.addEventListener('click', (event) => {
    const btn = event.target.closest('.rb-del');
    if (!btn) return;
    const scope = btn.dataset.scope;
    const idx = Number(btn.dataset.idx);
    if (scope === 'exp') {
      if (state.experience.length <= 1) state.experience[0] = emptyRole();
      else state.experience.splice(idx, 1);
      renderRoles();
    } else if (scope === 'edu') {
      if (state.education.length <= 1) state.education[0] = emptyEducation();
      else state.education.splice(idx, 1);
      renderEducation();
    } else if (scope === 'proj') {
      state.projects.splice(idx, 1);
      renderProjects();
    }
    refreshAll();
  });

  $('#rb-add-role').addEventListener('click', () => {
    state.experience.push(emptyRole());
    renderRoles();
    refreshAll();
  });

  $('#rb-add-edu').addEventListener('click', () => {
    state.education.push(emptyEducation());
    renderEducation();
    refreshAll();
  });

  $('#rb-add-project').addEventListener('click', () => {
    state.projects.push(emptyProject());
    renderProjects();
    refreshAll();
  });

  $('#rb-template').addEventListener('change', (e) => {
    state.template = e.target.value;
    render();
  });

  $('#rb-accent').addEventListener('input', (e) => {
    state.accent = e.target.value;
    render();
  });

  /* -------------------------------- actions ------------------------------ */

  $('#rb-ats-run').addEventListener('click', () => {
    const analysis = analyze(state);
    render();
    const target = '#rb-ats-card';
    const card = container.querySelector(target);
    if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setStatus('#rb-action-status', `ATS score: ${analysis.score}/100 — ${analysis.grade}.`, analysis.score >= 70 ? 'ok' : 'err');
  });

  $('#rb-sample').addEventListener('click', () => {
    Object.assign(state, JSON.parse(JSON.stringify(SAMPLE)));
    fillForm();
    refreshAll();
    setStatus('#rb-action-status', 'Sample resume loaded — edit any field to make it yours.', 'ok');
  });

  let clearArmed = false;
  $('#rb-reset').addEventListener('click', () => {
    if (!clearArmed) {
      clearArmed = true;
      $('#rb-reset').textContent = 'Click again to clear';
      setStatus('#rb-action-status', 'Click “Click again to clear” to wipe this browser copy.', 'err');
      setTimeout(() => {
        clearArmed = false;
        const b = container.querySelector('#rb-reset');
        if (b) b.textContent = 'Clear all';
      }, 4000);
      return;
    }
    Object.assign(state, emptyResume());
    try {
      localStorage.removeItem(STORE_KEY);
    } catch (_) {}
    clearArmed = false;
    $('#rb-reset').textContent = 'Clear all';
    fillForm();
    refreshAll();
    setStatus('#rb-action-status', 'Resume cleared. Nothing was ever sent to a server.', 'ok');
  });

  function resumeAsText() {
    const analysis = analyze(state);
    const lines = [];
    lines.push(state.contact.name || 'Your Name');
    if (state.contact.title.trim()) lines.push(state.contact.title.trim());
    const contact = contactLine(state.contact).replace(/  •  /g, ' | ');
    if (contact) lines.push(contact);
    if (state.summary.trim()) {
      lines.push('', 'PROFESSIONAL SUMMARY', state.summary.trim());
    }
    const roles = state.experience.filter((r) => (r.role || r.company || r.bullets).trim());
    if (roles.length) {
      lines.push('', 'PROFESSIONAL EXPERIENCE');
      roles.forEach((r) => {
        const dates = [r.start, r.end].filter((x) => x && x.trim()).join(' - ');
        lines.push('', `${r.role || 'Role'}${dates ? ' | ' + dates : ''}`);
        if (r.company || r.location) lines.push([r.company, r.location].filter((x) => x && x.trim()).join(' | '));
        (r.bullets || '').split(/\n+/).map((b) => b.trim()).filter(Boolean).forEach((b) => lines.push('- ' + b));
      });
    }
    const edu = state.education.filter((r) => (r.school || r.degree).trim());
    if (edu.length) {
      lines.push('', 'EDUCATION');
      edu.forEach((r) => {
        lines.push(`${r.school || 'School'}${r.degree ? ' | ' + r.degree : ''}${r.year ? ' | ' + r.year : ''}`);
        if (r.details.trim()) lines.push(r.details.trim());
      });
    }
    const projects = state.projects.filter((r) => (r.name || r.desc).trim());
    if (projects.length) {
      lines.push('', 'PROJECTS');
      projects.forEach((r) => lines.push(`${r.name || 'Project'}${r.desc.trim() ? ' | ' + r.desc.trim() : ''}`));
    }
    const skills = state.skills.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);
    if (skills.length) lines.push('', 'SKILLS', skills.join(', '));
    const certs = state.certifications.split(/\n+/).map((x) => x.trim()).filter(Boolean);
    if (certs.length) lines.push('', 'CERTIFICATIONS', ...certs.map((x) => '- ' + x));
    return lines.join('\n').trim();
  }

  $('#rb-copy-text').addEventListener('click', async () => {
    const text = resumeAsText();
    try {
      await navigator.clipboard.writeText(text);
      setStatus('#rb-action-status', '✅ Plain-text resume copied — paste it into any job portal form.', 'ok');
    } catch (_) {
      setStatus('#rb-action-status', 'Clipboard blocked by the browser. Use Export JSON or print instead.', 'err');
    }
  });

  $('#rb-print').addEventListener('click', () => {
    setStatus('#rb-file-status', 'Opening the print dialog — choose “Save as PDF” and set margins to none.', '');
    try {
      if (typeof window.print === 'function') window.print();
    } catch (_) {
      setStatus('#rb-file-status', 'This browser blocked printing. Use Export JSON or the plain-text copy instead.', 'err');
    }
  });

  $('#rb-export').addEventListener('click', () => {
    try {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const name = (state.contact.name || 'resume').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'resume';
      const a = document.createElement('a');
      a.href = url;
      a.download = name + '-toolsmaya.json';
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
      const linkBox = $('#rb-file-link');
      linkBox.style.display = 'block';
      linkBox.innerHTML = '';
      const fallback = document.createElement('a');
      fallback.href = url;
      fallback.download = name + '-toolsmaya.json';
      fallback.textContent = 'If the download did not start, tap here to save the JSON file';
      fallback.style.fontSize = '0.82rem';
      fallback.style.color = 'var(--cat-color,#6366f1)';
      linkBox.appendChild(fallback);
      setStatus('#rb-file-status', '✅ Backup exported. Keep it private — it contains your contact details.', 'ok');
    } catch (_) {
      setStatus('#rb-file-status', 'Could not create the file in this browser.', 'err');
    }
  });

  $('#rb-import-btn').addEventListener('click', () => {
    $('#rb-import').click();
  });

  $('#rb-import').addEventListener('change', (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || '{}'));
        const base = emptyResume();
        Object.assign(state, base, data);
        state.contact = Object.assign(base.contact, data.contact || {});
        state.experience = Array.isArray(data.experience) && data.experience.length
          ? data.experience.map((r) => Object.assign(emptyRole(), r))
          : [emptyRole()];
        state.education = Array.isArray(data.education) && data.education.length
          ? data.education.map((r) => Object.assign(emptyEducation(), r))
          : [emptyEducation()];
        state.projects = Array.isArray(data.projects) ? data.projects.map((r) => Object.assign(emptyProject(), r)) : [];
        fillForm();
        refreshAll();
        setStatus('#rb-file-status', '✅ Resume imported from ' + file.name + '.', 'ok');
      } catch (_) {
        setStatus('#rb-file-status', 'That file is not a valid Tools Maya resume JSON backup.', 'err');
      }
    };
    reader.onerror = () => setStatus('#rb-file-status', 'Could not read that file.', 'err');
    reader.readAsText(file);
    event.target.value = '';
  });

  /* ---------------------------------- AI --------------------------------- */

  function aiReady() {
    const ai = window.ToolsMayaAI;
    if (ai && typeof ai.generate === 'function') {
      try {
        const cfg = ai.getConfig ? ai.getConfig() : null;
        if (cfg && cfg.apiKey) return ai;
      } catch (_) {}
    }
    return null;
  }

  function aiDataBlock() {
    const roles = state.experience
      .filter((r) => (r.role || r.company || r.bullets).trim())
      .map((r) => `${r.role} at ${r.company} (${r.start} - ${r.end}): ${(r.bullets || '').replace(/\n+/g, ' ')}`)
      .join('\n');
    return [
      'Name: ' + (state.contact.name || 'not given'),
      'Target title: ' + (state.contact.title || 'not given'),
      'Current summary: ' + (state.summary || 'none'),
      'Experience: ' + (roles || 'none'),
      'Education: ' + state.education.map((e) => `${e.degree} ${e.school} ${e.year}`).join('; '),
      'Skills: ' + (state.skills || 'none'),
      'Certifications: ' + (state.certifications || 'none'),
      'Job description: ' + (state.jobDescription || 'none')
    ].join('\n');
  }

  async function runAI(kind) {
    const ai = aiReady();
    if (!ai) {
      setStatus('#rb-ai-status', 'Add your free API key in the ✨ AI bar at the top of the page to use AI rewriting. Everything else works without it.', 'err');
      return;
    }
    const buttons = [$('#rb-ai-summary'), $('#rb-ai-polish'), $('#rb-ai-tailor')];
    buttons.forEach((b) => { if (b) b.disabled = true; });
    setStatus('#rb-ai-status', '✨ Thinking… 40%', '');
    const system = 'You are an expert resume writer and former recruiter. Write concise, ATS-friendly resume content. Use strong action verbs, quantified results where the data supports it, and never invent employers or degrees. Return plain text only, no markdown, no bullet symbols, no explanations.';
    let prompt = '';
    if (kind === 'write') {
      prompt = 'Write a 3-4 sentence professional summary (55-85 words) for this candidate. Lead with their role and years of experience, include one measurable result, and finish with their strongest skills. Plain text only.\n\n' + aiDataBlock();
    } else if (kind === 'polish') {
      prompt = 'Rewrite the current summary to be sharper and recruiter-friendly in 3-4 sentences (55-85 words). Keep every fact true, keep numbers, remove filler and first-person pronouns. Plain text only.\n\n' + aiDataBlock();
    } else {
      prompt = 'Rewrite the current summary so it targets the job description in under 90 words. Naturally include 3-5 of the most important missing keywords, but only where the candidate\'s real experience supports them. Plain text only.\n\n' + aiDataBlock();
    }

    try {
      const text = await ai.generate(prompt, system);
      const clean = String(text || '').replace(/[*_#`]/g, '').replace(/^\s*[-•]\s*/gm, '').trim();
      if (!clean) throw new Error('Empty response');
      lastAiText = clean;
      const out = $('#rb-ai-out');
      out.style.display = 'block';
      $('#rb-ai-text').textContent = clean;
      setStatus('#rb-ai-status', '✅ Suggestion ready — review it, then apply.', 'ok');
    } catch (err) {
      const msg = String((err && err.message) || err || 'AI request failed');
      setStatus('#rb-ai-status', '⚠️ ' + msg + ' Your resume is safe; nothing was lost.', 'err');
    } finally {
      buttons.forEach((b) => { if (b) b.disabled = false; });
    }
  }

  $('#rb-ai-summary').addEventListener('click', () => runAI('write'));
  $('#rb-ai-polish').addEventListener('click', () => runAI('polish'));
  $('#rb-ai-tailor').addEventListener('click', () => runAI('tailor'));

  $('#rb-ai-apply').addEventListener('click', () => {
    if (!lastAiText) return;
    state.summary = lastAiText;
    $('#rb-summary').value = lastAiText;
    refreshAll();
    setStatus('#rb-ai-status', '✅ Applied to your summary. Print or export when ready.', 'ok');
  });

  /* -------------------------------- start -------------------------------- */

  fillForm();
  refreshAll();

  return () => {
    clearTimeout(saveTimer);
  };
}

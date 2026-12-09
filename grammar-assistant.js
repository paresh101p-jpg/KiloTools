/**
 * Tools Maya Pro Grammarly-style Writing Assistant
 * - LanguageTool Free API (no key) + Local Fallback
 * - Individual clickable fix chips (e.g. "yourr -> your") + Fix All
 * - Live Word & Character counter
 */
(function () {
  if (window.__kiloGrammarInit) return;
  window.__kiloGrammarInit = true;

  const TYPOS = {
    teh: 'the', recieve: 'receive', seperate: 'separate', definately: 'definitely',
    occured: 'occurred', untill: 'until', wich: 'which', becuase: 'because',
    thier: 'their', alot: 'a lot', wierd: 'weird', acheive: 'achieve',
    beleive: 'believe', calender: 'calendar', commited: 'committed', concious: 'conscious',
    enviroment: 'environment', existance: 'existence', experiance: 'experience',
    goverment: 'government', grammer: 'grammar', happend: 'happened', immediatly: 'immediately',
    independant: 'independent', knowlege: 'knowledge', maintainance: 'maintenance',
    neccessary: 'necessary', noticable: 'noticeable', occassion: 'occasion',
    persue: 'pursue', posession: 'possession', prefered: 'preferred', priviledge: 'privilege',
    proffesional: 'professional', publically: 'publicly', realy: 'really', recomend: 'recommend',
    refered: 'referred', religous: 'religious', rythm: 'rhythm', succesful: 'successful',
    suprise: 'surprise', tommorow: 'tomorrow', tounge: 'tongue', truely: 'truly',
    usefull: 'useful', whereever: 'wherever', writting: 'writing',
    howw: 'how', helo: 'hello', heloo: 'hello', helllo: 'hello', whyy: 'why',
  };

  function localAnalyzeAndFix(text) {
    if (!text || !text.trim()) return { count: 0, fixed: text };
    let fixed = text;
    let count = 0;

    fixed = fixed.replace(/\b([a-zA-Z]+)\b/g, (m, word) => {
      const lower = word.toLowerCase();
      if (Object.prototype.hasOwnProperty.call(TYPOS, lower)) {
        count++;
        const rep = TYPOS[lower];
        return word[0] === word[0].toUpperCase() ? rep[0].toUpperCase() + rep.slice(1) : rep;
      }
      return word;
    });
    fixed = fixed.replace(/([a-zA-Z])\1{2,}/g, (m, ch) => { count++; return ch + ch; });
    fixed = fixed.replace(/\b([a-zA-Z]+)\s+\1\b/gi, (m, w) => { count++; return w; });
    fixed = fixed.replace(/(^|\s)i(\s|[,.!?']|$)/g, (m, pre, post) => { count++; return `${pre}I${post}`; });
    fixed = fixed.replace(/\s+([,.!?;:])/g, (m, p) => { count++; return p; });
    fixed = fixed.replace(/ {2,}/g, () => { count++; return ' '; });
    fixed = fixed.replace(/(^|[.!?]\s+)([a-z])/g, (m, pre, ch) => { count++; return pre + ch.toUpperCase(); });

    return { count, fixed };
  }

  function applyLanguageToolMatches(text, matches) {
    if (!matches || !matches.length) return text;
    const sorted = [...matches]
      .filter((m) => m.replacements && m.replacements.length > 0)
      .sort((a, b) => b.offset - a.offset);
    let out = text;
    let lastStart = Infinity;
    for (const m of sorted) {
      if (m.offset + m.length > lastStart) continue;
      const rep = m.replacements[0].value;
      out = out.slice(0, m.offset) + rep + out.slice(m.offset + m.length);
      lastStart = m.offset;
    }
    return out;
  }

  function countStats(val) {
    const trimmed = val.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    return `${words}w • ${val.length}c`;
  }

  function attachAssistant(ta) {
    if (ta.dataset.kiloGrammarAttached || ta.readOnly || ta.disabled) return;
    ta.dataset.kiloGrammarAttached = '1';
    ta.setAttribute('spellcheck', 'true');

    const bar = document.createElement('div');
    bar.className = 'kilo-grammar-bar';
    bar.style.cssText =
      'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;' +
      'margin-top:6px;margin-bottom:4px;padding:6px 10px;border-radius:8px;' +
      'font-size:12px;line-height:1.35;background:rgba(16,185,129,0.12);' +
      'border:1px solid rgba(16,185,129,0.35);color:#059669;';

    const left = document.createElement('div');
    left.style.cssText = 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;flex:1;min-width:0;';

    const status = document.createElement('span');
    status.textContent = '✓ Grammar Assistant Ready';
    status.style.cssText = 'font-weight:600;color:#059669;';

    const chipsWrap = document.createElement('span');
    chipsWrap.style.cssText = 'display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;';

    left.appendChild(status);
    left.appendChild(chipsWrap);

    const right = document.createElement('div');
    right.style.cssText = 'display:flex;align-items:center;gap:8px;flex-shrink:0;';

    const stats = document.createElement('span');
    stats.textContent = countStats(ta.value || '');
    stats.style.cssText = 'font-size:11px;opacity:0.75;color:var(--muted,#64748b);font-weight:500;';

    const fixBtn = document.createElement('button');
    fixBtn.type = 'button';
    fixBtn.textContent = 'Fix All';
    fixBtn.style.cssText =
      'display:none;padding:4px 12px;border-radius:6px;border:none;cursor:pointer;' +
      'font-size:11.5px;font-weight:700;background:#6366f1;color:#fff;';

    right.appendChild(stats);
    right.appendChild(fixBtn);
    bar.appendChild(left);
    bar.appendChild(right);
    ta.insertAdjacentElement('afterend', bar);

    let lastFixed = ta.value;
    let timer = null;
    let reqSeq = 0;

    function setGreen(msg) {
      bar.style.background = 'rgba(16,185,129,0.12)';
      bar.style.borderColor = 'rgba(16,185,129,0.35)';
      status.textContent = msg;
      status.style.color = '#059669';
      chipsWrap.innerHTML = '';
      fixBtn.style.display = 'none';
    }

    function renderChips(val, matches) {
      chipsWrap.innerHTML = '';
      const fixable = matches.filter((m) => m.replacements && m.replacements.length > 0).slice(0, 3);
      for (const m of fixable) {
        const orig = val.slice(m.offset, m.offset + m.length);
        const reps = m.replacements.slice(0, 3).map((r) => r.value).filter((r) => r && r !== orig);
        if (!orig || !reps.length) continue;

        const grp = document.createElement('span');
        grp.style.cssText = 'display:inline-flex;align-items:center;gap:3px;background:rgba(255,255,255,0.75);padding:2px 6px;border-radius:999px;border:1px solid rgba(217,119,6,0.35);';

        const lbl = document.createElement('span');
        lbl.textContent = `${orig} →`;
        lbl.style.cssText = 'font-size:11px;color:#92400e;font-weight:600;margin-right:2px;';
        grp.appendChild(lbl);

        for (const rep of reps) {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.title = m.message || 'Click to replace';
          chip.textContent = rep;
          chip.style.cssText =
            'padding:1px 7px;border-radius:999px;border:1px solid rgba(16,185,129,0.45);' +
            'background:rgba(16,185,129,0.14);color:#047857;font-size:11px;font-weight:700;cursor:pointer;';
          chip.onclick = () => {
            const cur = ta.value;
            if (cur.slice(m.offset, m.offset + m.length) === orig) {
              ta.value = cur.slice(0, m.offset) + rep + cur.slice(m.offset + m.length);
              ta.dispatchEvent(new Event('input', { bubbles: true }));
              ta.dispatchEvent(new Event('change', { bubbles: true }));
              runCheck();
            }
          };
          grp.appendChild(chip);
        }
        chipsWrap.appendChild(grp);
      }
    }

    async function runCheck() {
      const val = ta.value;
      stats.textContent = countStats(val || '');
      if (!val || !val.trim()) {
        setGreen('✓ Grammar Assistant Ready');
        return;
      }

      const mySeq = ++reqSeq;
      status.textContent = 'Checking...';
      status.style.color = '#6366f1';
      chipsWrap.innerHTML = '';

      try {
        const body = new URLSearchParams({ text: val.slice(0, 15000), language: 'en-US' });
        const resp = await fetch('https://api.languagetool.org/v2/check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: body.toString(),
        });
        if (mySeq !== reqSeq) return;
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        const data = await resp.json();
        const matches = data.matches || [];
        const fixable = matches.filter((m) => m.replacements && m.replacements.length > 0);
        lastFixed = applyLanguageToolMatches(val, fixable);

        if (matches.length > 0 && lastFixed !== val) {
          bar.style.background = 'rgba(245,158,11,0.12)';
          bar.style.borderColor = 'rgba(245,158,11,0.35)';
          status.textContent = `⚠ ${matches.length} ${matches.length === 1 ? 'issue' : 'issues'}:`;
          status.style.color = '#b45309';
          renderChips(val, fixable);
          fixBtn.style.display = 'inline-block';
          return;
        }
        setGreen('✓ Looks good (0 issues)');
      } catch {
        if (mySeq !== reqSeq) return;
        const res = localAnalyzeAndFix(val);
        lastFixed = res.fixed;
        if (res.count > 0 && res.fixed !== val) {
          bar.style.background = 'rgba(245,158,11,0.12)';
          bar.style.borderColor = 'rgba(245,158,11,0.35)';
          status.textContent = `⚠ ${res.count} ${res.count === 1 ? 'issue' : 'issues'} found`;
          status.style.color = '#b45309';
          fixBtn.style.display = 'inline-block';
        } else {
          setGreen('✓ Looks good (0 issues)');
        }
      }
    }

    fixBtn.addEventListener('click', () => {
      ta.value = lastFixed;
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.dispatchEvent(new Event('change', { bubbles: true }));
      runCheck();
    });

    ta.addEventListener('input', () => {
      stats.textContent = countStats(ta.value || '');
      clearTimeout(timer);
      timer = setTimeout(runCheck, 600);
    });

    if (ta.value && ta.value.trim()) runCheck();
  }

  function scan() {
    document.querySelectorAll('textarea').forEach(attachAssistant);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scan);
  } else {
    scan();
  }

  new MutationObserver(() => scan()).observe(document.documentElement, { childList: true, subtree: true });
})();

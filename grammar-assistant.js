/**
 * KiloTools Full Grammarly-style Writing Assistant
 * Powered by LanguageTool Free API (no API key) + 100% Local Fallback.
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
    if (!text || !text.trim()) return { matches: [], fixed: text };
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
    // Apply from end to start so offsets stay valid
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

    const status = document.createElement('span');
    status.textContent = '✓ Grammar Assistant Ready';
    status.style.cssText = 'font-weight:600;color:#059669;';

    const fixBtn = document.createElement('button');
    fixBtn.type = 'button';
    fixBtn.textContent = 'Fix All';
    fixBtn.style.cssText =
      'display:none;padding:4px 12px;border-radius:6px;border:none;cursor:pointer;' +
      'font-size:11.5px;font-weight:700;background:#6366f1;color:#fff;';

    bar.appendChild(status);
    bar.appendChild(fixBtn);
    ta.insertAdjacentElement('afterend', bar);

    let lastFixed = ta.value;
    let timer = null;
    let reqSeq = 0;

    async function runCheck() {
      const val = ta.value;
      if (!val || !val.trim()) {
        bar.style.background = 'rgba(16,185,129,0.12)';
        bar.style.borderColor = 'rgba(16,185,129,0.35)';
        status.textContent = '✓ Grammar Assistant Ready';
        status.style.color = '#059669';
        fixBtn.style.display = 'none';
        return;
      }

      const mySeq = ++reqSeq;
      status.textContent = 'Checking grammar...';
      status.style.color = '#6366f1';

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
          const firstMsg = matches[0].shortMessage || matches[0].message || 'Grammar/spelling issue';
          status.textContent = `⚠ ${matches.length} ${matches.length === 1 ? 'issue' : 'issues'}: ${firstMsg}`;
          status.style.color = '#b45309';
          fixBtn.style.display = 'inline-block';
          return;
        }
        bar.style.background = 'rgba(16,185,129,0.12)';
        bar.style.borderColor = 'rgba(16,185,129,0.35)';
        status.textContent = '✓ Looks good (0 issues)';
        status.style.color = '#059669';
        fixBtn.style.display = 'none';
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
          bar.style.background = 'rgba(16,185,129,0.12)';
          bar.style.borderColor = 'rgba(16,185,129,0.35)';
          status.textContent = '✓ Looks good (0 issues)';
          status.style.color = '#059669';
          fixBtn.style.display = 'none';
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
      clearTimeout(timer);
      timer = setTimeout(runCheck, 650);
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

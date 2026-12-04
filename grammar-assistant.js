/**
 * KiloTools 100% Local Grammarly-style Writing Assistant
 * Runs completely in-browser with zero API calls and zero UI overlap.
 */
(function () {
  if (window.__kiloGrammarInit) return;
  window.__kiloGrammarInit = true;

  const TYPOS = {
    teh: 'the',
    recieve: 'receive',
    seperate: 'separate',
    definately: 'definitely',
    occured: 'occurred',
    untill: 'until',
    wich: 'which',
    becuase: 'because',
    thier: 'their',
    alot: 'a lot',
    wierd: 'weird',
    acheive: 'achieve',
    beleive: 'believe',
    calender: 'calendar',
    commited: 'committed',
    concious: 'conscious',
    enviroment: 'environment',
    existance: 'existence',
    experiance: 'experience',
    goverment: 'government',
    grammer: 'grammar',
    happend: 'happened',
    immediatly: 'immediately',
    independant: 'independent',
    knowlege: 'knowledge',
    maintainance: 'maintenance',
    neccessary: 'necessary',
    noticable: 'noticeable',
    occassion: 'occasion',
    persue: 'pursue',
    posession: 'possession',
    prefered: 'preferred',
    priviledge: 'privilege',
    proffesional: 'professional',
    publically: 'publicly',
    realy: 'really',
    recomend: 'recommend',
    refered: 'referred',
    religous: 'religious',
    rythm: 'rhythm',
    succesful: 'successful',
    suprise: 'surprise',
    tommorow: 'tomorrow',
    tounge: 'tongue',
    truely: 'truly',
    usefull: 'useful',
    whereever: 'wherever',
    writting: 'writing',
    cant: "can't",
    dont: "don't",
    wont: "won't",
    didnt: "didn't",
    doesnt: "doesn't",
    isnt: "isn't",
    arent: "aren't",
    wasnt: "wasn't",
    werent: "weren't",
    havent: "haven't",
    hasnt: "hasn't",
    hadnt: "hadn't",
    wouldnt: "wouldn't",
    couldnt: "couldn't",
    shouldnt: "shouldn't",
    im: "I'm",
    ive: "I've",
    ill: "I'll",
    howw: 'how',
    helo: 'hello',
    heloo: 'hello',
    helllo: 'hello',
    whyy: 'why',
    thx: 'thanks',
    pls: 'please',
    plz: 'please',
    u: 'you',
    ur: 'your',
  };

  function analyzeAndFix(text) {
    if (!text || !text.trim()) return { issues: 0, fixed: text };
    let issues = 0;
    let fixed = text;

    // 1. Common typos (case-preserving for first letter)
    fixed = fixed.replace(/\b([a-zA-Z]+)\b/g, (m, word) => {
      const lower = word.toLowerCase();
      if (Object.prototype.hasOwnProperty.call(TYPOS, lower)) {
        issues++;
        const rep = TYPOS[lower];
        if (word[0] === word[0].toUpperCase() && rep[0] === rep[0].toLowerCase()) {
          return rep[0].toUpperCase() + rep.slice(1);
        }
        return rep;
      }
      return word;
    });

    // 1b. Collapse 3+ identical consecutive letters (e.g. "helllo" -> "hello", "goood" -> "good")
    fixed = fixed.replace(/([a-zA-Z])\1{2,}/g, (m, ch) => {
      issues++;
      return ch + ch;
    });

    // 2. Repeated consecutive words ("the the")
    fixed = fixed.replace(/\b([a-zA-Z]+)\s+\1\b/gi, (m, w) => {
      issues++;
      return w;
    });

    // 3. Standalone lowercase "i"
    fixed = fixed.replace(/(^|\s)i(\s|[,.!?']|$)/g, (m, pre, post) => {
      issues++;
      return `${pre}I${post}`;
    });

    // 4. "a" before vowel-starting common words
    fixed = fixed.replace(/\b(a)\s+([aeiou][a-z]{2,})\b/gi, (m, art, next) => {
      if (/^(user|use|uni|one|once|euro)/i.test(next)) return m;
      issues++;
      return (art === 'A' ? 'An' : 'an') + ' ' + next;
    });

    // 5. Space before punctuation ("word ,")
    fixed = fixed.replace(/\s+([,.!?;:])/g, (m, p) => {
      issues++;
      return p;
    });

    // 6. Multiple spaces
    fixed = fixed.replace(/ {2,}/g, () => {
      issues++;
      return ' ';
    });

    // 7. Capitalize start of text / after sentence-ending punctuation
    fixed = fixed.replace(/(^|[.!?]\s+)([a-z])/g, (m, pre, ch) => {
      issues++;
      return pre + ch.toUpperCase();
    });

    return { issues, fixed };
  }

  function attachAssistant(ta) {
    if (ta.dataset.kiloGrammarAttached) return;
    if (ta.readOnly || ta.disabled) return;
    ta.dataset.kiloGrammarAttached = '1';
    ta.setAttribute('spellcheck', 'true');

    const bar = document.createElement('div');
    bar.className = 'kilo-grammar-bar';
    bar.style.cssText =
      'display:flex;align-items:center;justify-content:space-between;gap:8px;' +
      'margin-top:6px;margin-bottom:4px;padding:5px 10px;border-radius:8px;' +
      'font-size:12px;line-height:1.3;background:rgba(16,185,129,0.12);' +
      'border:1px solid rgba(16,185,129,0.35);color:#059669;';

    const status = document.createElement('span');
    status.textContent = '✓ Grammar Assistant Ready (Local)';
    status.style.cssText = 'font-weight:600;color:#059669;';

    const fixBtn = document.createElement('button');
    fixBtn.type = 'button';
    fixBtn.textContent = 'Fix All';
    fixBtn.style.cssText =
      'display:none;padding:3px 10px;border-radius:6px;border:none;cursor:pointer;' +
      'font-size:11.5px;font-weight:700;background:#6366f1;color:#fff;';

    bar.appendChild(status);
    bar.appendChild(fixBtn);
    ta.insertAdjacentElement('afterend', bar);

    let lastFixed = ta.value;
    let timer = null;

    function runCheck() {
      const val = ta.value;
      if (!val || !val.trim()) {
        status.textContent = '✓ Grammar Assistant Ready (Local)';
        status.style.color = '#059669';
        fixBtn.style.display = 'none';
        return;
      }
      const res = analyzeAndFix(val);
      lastFixed = res.fixed;
      if (res.issues > 0 && res.fixed !== val) {
        status.textContent = `⚠ ${res.issues} writing ${res.issues === 1 ? 'issue' : 'issues'} found`;
        status.style.color = '#d97706';
        fixBtn.style.display = 'inline-block';
      } else {
        status.textContent = '✓ Looks good (0 issues)';
        status.style.color = '#059669';
        fixBtn.style.display = 'none';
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
      timer = setTimeout(runCheck, 350);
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

  const obs = new MutationObserver(() => scan());
  obs.observe(document.documentElement, { childList: true, subtree: true });
})();

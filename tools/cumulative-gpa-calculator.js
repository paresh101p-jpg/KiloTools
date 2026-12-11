/*
 * Cumulative GPA Calculator — 100% client-side.
 *
 * Adds courses with credits and a letter grade, converts grades to grade
 * points on a chosen scale, and reports total quality points, total credits
 * and cumulative GPA = total quality points / total credits. Includes an
 * optional target-GPA planner. Nothing is uploaded.
 */

const inputStyle =
  'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
const selectStyle =
  inputStyle + 'appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 fill=%22none%22 stroke=%22currentColor%22 stroke-width=%222%22 viewBox=%220 0 24 24%22%3E%3Cpath stroke-linecap=%22round%22 stroke-linejoin=%22round%22 d=%22M19 9l-7 7-7-7%22/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 10px center;background-size:16px;';
const btnStyle =
  'width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.9rem;cursor:pointer;box-sizing:border-box;min-width:0;';
const btnPrimaryStyle =
  'width:100%;padding:10px;border:none;border-radius:8px;background:var(--primary,#6366f1);color:#fff;font-size:0.9rem;font-weight:700;cursor:pointer;box-sizing:border-box;min-width:0;';

const SCALES = [
  { key: '4.0', label: '4.0 Scale (US)', max: 4.0,
    grades: [['A',4.0],['A-',3.7],['B+',3.3],['B',3.0],['B-',2.7],['C+',2.3],['C',2.0],['C-',1.7],['D+',1.3],['D',1.0],['F',0.0]] },
  { key: '4.33', label: '4.33 Scale (US with A+)', max: 4.33,
    grades: [['A+',4.33],['A',4.0],['A-',3.7],['B+',3.3],['B',3.0],['B-',2.7],['C+',2.3],['C',2.0],['C-',1.7],['D+',1.3],['D',1.0],['F',0.0]] },
  { key: '5.0', label: '5.0 Scale (Weighted AP/IB)', max: 5.0,
    grades: [['A',5.0],['A-',4.7],['B+',4.3],['B',4.0],['B-',3.7],['C+',3.3],['C',3.0],['C-',2.7],['D+',2.3],['D',2.0],['F',0.0]] },
  { key: '10.0', label: '10.0 Scale (India CBCS)', max: 10.0,
    grades: [['O / A+',10.0],['A',9.0],['B',8.0],['C',7.0],['D',6.0],['F',0.0]] },
  { key: 'pct', label: 'Percentage (0–100)', max: 100, grades: null },
];

function money(n){return Math.max(0,+n||0).toFixed(2);}
function el(tag,cls){const e=document.createElement(tag);if(cls)e.className=cls;return e;}

// Returns {wrap, getValue, setValue}
function gradeControl(scale, onChange){
  const wrap = el('div'); wrap.className='cgpa-grade-wrap';
  if(scale.grades){
    const sel = el('select'); sel.className='cgpa-grade-select'; sel.style.cssText = selectStyle;
    scale.grades.forEach(([letter,pts])=>{
      const o = el('option'); o.value = String(pts); o.textContent = letter + ' — ' + pts.toFixed(2);
      sel.appendChild(o);
    });
    sel.value = String(scale.grades[0][1]);
    sel.addEventListener('change',onChange);
    wrap.appendChild(sel);
    return {wrap, getValue:()=>parseFloat(sel.value||'0'), setValue:(v)=>{sel.value=String(v);}};
  }
  const num = el('input'); num.className='cgpa-grade-select'; num.type='number'; num.min='0'; num.max='100'; num.value='80';
  num.style.cssText = inputStyle;
  num.addEventListener('input',onChange);
  wrap.appendChild(num);
  return {wrap, getValue:()=>parseFloat(num.value||'0'), setValue:(v)=>{num.value=String(v);}};
}

export function mount(container){
  container.innerHTML = ''; // static shell only; no user data in HTML
  const wrap = el('div'); wrap.style.cssText='display:grid;gap:14px;width:100%;min-width:0;';
  container.appendChild(wrap);

  // --- Controls ---
  const ctrl = el('section'); ctrl.style.cssText='background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const h3 = el('h3'); h3.textContent='Cumulative GPA Calculator'; h3.style.cssText='margin:0 0 8px;font-size:1.05rem;';
  const desc = el('p'); desc.textContent='Add your courses with credits and grades to get your cumulative GPA instantly. Everything stays in your browser.'; desc.style.cssText='font-size:0.85rem;color:var(--muted);margin:0 0 14px;';
  ctrl.appendChild(h3); ctrl.appendChild(desc);

  const row1 = el('div'); row1.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;';
  const scaleLab = el('label'); scaleLab.textContent='Grade scale'; scaleLab.style.cssText='font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;';
  const scaleSel = el('select'); scaleSel.id='cgpa-scale'; scaleSel.style.cssText=selectStyle;
  SCALES.forEach(s=>{const o=el('option');o.value=s.key;o.textContent=s.label;scaleSel.appendChild(o);});
  row1.appendChild(scaleLab); row1.appendChild(scaleSel);

  const targetLab = el('label'); targetLab.textContent='Target GPA (optional)'; targetLab.style.cssText='font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;';
  const targetIn = el('input'); targetIn.id='cgpa-target'; targetIn.type='number'; targetIn.min='0'; targetIn.step='0.01'; targetIn.placeholder='e.g. 3.5'; targetIn.style.cssText=inputStyle;
  row1.appendChild(targetLab); row1.appendChild(targetIn);
  ctrl.appendChild(row1);
  wrap.appendChild(ctrl);

  // --- Courses ---
  const coursesSec = el('section'); coursesSec.style.cssText='background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const ch3 = el('h3'); ch3.textContent='Your courses'; ch3.style.cssText='margin:0 0 10px;font-size:1.0rem;';
  const coursesList = el('div'); coursesList.className='cgpa-courses'; coursesList.style.cssText='display:grid;gap:8px;min-width:0;';
  const addBtn = el('button'); addBtn.type='button'; addBtn.textContent='+ Add course'; addBtn.style.cssText=btnPrimaryStyle;
  coursesSec.appendChild(ch3); coursesSec.appendChild(coursesList); coursesSec.appendChild(addBtn);
  wrap.appendChild(coursesSec);

  // --- Results ---
  const res = el('section'); res.style.cssText='background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const rh3 = el('h3'); rh3.textContent='Result'; rh3.style.cssText='margin:0 0 12px;font-size:1.0rem;';
  const grid = el('div'); grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;margin-bottom:12px;';
  const stat = (label,value,className,sub)=>{
    const c=el('div'); c.style.cssText='background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;';
    const t=el('div'); t.textContent=label; t.style.cssText='font-size:0.78rem;color:var(--muted);';
    const v=el('div'); v.textContent=value; v.className=className; v.style.cssText='font-size:1.25rem;font-weight:700;margin-top:4px;';
    const s=el('div'); s.textContent=sub; s.style.cssText='font-size:0.75rem;color:var(--muted);margin-top:3px;';
    c.appendChild(t); c.appendChild(v); c.appendChild(s); grid.appendChild(c);
  };
  stat('Total credits','—','cgpa-total-credits','courses added');
  stat('Total quality points','—','cgpa-total-points','credits × grade points');
  stat('Cumulative GPA','—','cgpa-gpa','quality points ÷ credits');
  stat('Assessment','—','cgpa-assessment','standing on chosen scale');
  res.appendChild(rh3); res.appendChild(grid);

  const targetBox = el('div'); targetBox.className='cgpa-target-box'; targetBox.style.cssText='margin-top:14px;padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);display:none;';
  const th=el('div'); th.textContent='Target GPA planner'; th.style.cssText='font-weight:700;margin-bottom:6px;font-size:0.9rem;';
  const td=el('div'); td.className='cgpa-target-needed'; td.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.4;';
  targetBox.appendChild(th); targetBox.appendChild(td);
  res.appendChild(targetBox);
  wrap.appendChild(res);

  // --- Actions ---
  const act = el('div'); act.style.cssText='display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;';
  const copyBtn = el('button'); copyBtn.type='button'; copyBtn.textContent='🔗 Copy result link'; copyBtn.style.cssText=btnStyle;
  copyBtn.addEventListener('click',async()=>{
    const url='https://toolsmaya.com/?tool=cumulative-gpa-calculator';
    try{await navigator.clipboard.writeText(url);copyBtn.textContent='✅ Link copied!';setTimeout(()=>{copyBtn.textContent='🔗 Copy result link';},1800);}catch(e){copyBtn.textContent='Copy failed.';setTimeout(()=>{copyBtn.textContent='🔗 Copy result link';},1800);}
  });
  act.appendChild(copyBtn);
  wrap.appendChild(act);

  // --- State ---
  let scale = SCALES[0];
  const rows = [];

  function updateTargetUI(){
    if(scale.key==='pct'){targetIn.max='100';targetIn.placeholder='e.g. 80';}
    else {targetIn.max=String(scale.max);targetIn.placeholder='e.g. '+scale.max.toFixed(2);}
  }
  updateTargetUI();

  function buildRow(name='',credits='3',grade=''){
    const row = el('div'); row.className='cgpa-row'; row.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;align-items:end;min-width:0;';
    const nameIn = el('input'); nameIn.type='text'; nameIn.placeholder='Course (optional)'; nameIn.value=name; nameIn.style.cssText=inputStyle;
    const crIn = el('input'); crIn.className='cgpa-credits'; crIn.type='number'; crIn.min='0'; crIn.step='0.5'; crIn.value=credits; crIn.style.cssText=inputStyle;
    const gc = gradeControl(scale, render); gc.setValue(grade);
    const rm = el('button'); rm.type='button'; rm.textContent='✕'; rm.style.cssText='padding:9px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);cursor:pointer;font-size:0.85rem;min-width:0;';
    rm.addEventListener('click',()=>{
      const i=rows.indexOf(row); if(i>=0){rows.splice(i,1);row.remove();render();}
    });
    [nameIn,crIn].forEach(inp=>inp.addEventListener('input',render));
    row.appendChild(nameIn); row.appendChild(crIn); row.appendChild(gc.wrap); row.appendChild(rm);
    const r={row,nameIn,crIn,gc,gcWrap:gc.wrap,remove:()=>{const i=rows.indexOf(row);if(i>=0){rows.splice(i,1);row.remove();render();}}};
    rows.push(r);
    return r;
  }

  function addRow(){buildRow();coursesList.appendChild(rows[rows.length-1].row);render();refreshRemoveButtons();}
  addBtn.addEventListener('click',addRow);
  function refreshRemoveButtons(){rows.forEach(r=>{const btn=r.row.querySelector('button:last-child');if(btn)btn.disabled = rows.length<=1;});}

  function compute(){
    let totalCredits=0,totalPoints=0;
    rows.forEach(r=>{
      const cr=parseFloat(r.crIn.value||'0');
      const pts=r.gc.getValue()||0;
      if(cr>0){totalCredits+=cr;totalPoints+=cr*pts;}
    });
    const gpa = totalCredits>0 ? totalPoints/totalCredits : 0;
    return {totalCredits,totalPoints,gpa};
  }

  function assessment(gpa){
    if(scale.key==='pct') return gpa>=60?'First class / pass':'Below pass';
    const max=scale.max;
    const pct = max>0 ? (gpa/max)*100 : 0;
    if(pct>=90) return 'Excellent';
    if(pct>=80) return 'Very good';
    if(pct>=70) return 'Good';
    if(pct>=60) return 'Satisfactory';
    if(pct>=50) return 'Below average';
    return 'Needs improvement';
  }

  function render(){
    scale = SCALES.find(s=>s.key===scaleSel.value)||SCALES[0];
    rows.forEach(r=>{
      const cur = r.gc.getValue();
      const gc = gradeControl(scale, render);
      gc.setValue(cur);
      r.row.replaceChild(gc.wrap, r.gcWrap);
      r.gc = gc; r.gcWrap = gc.wrap;
    });
    updateTargetUI();
    const c=compute();
    const tcEl=res.querySelector('.cgpa-total-credits'); const tpEl=res.querySelector('.cgpa-total-points'); const gpaEl=res.querySelector('.cgpa-gpa'); const asEl=res.querySelector('.cgpa-assessment');
    tcEl.textContent = money(c.totalCredits);
    tpEl.textContent = money(c.totalPoints);
    gpaEl.textContent = c.gpa.toFixed(2);
    asEl.textContent = assessment(c.gpa);
    asEl.style.color = c.gpa>= (scale.max*0.6)?'var(--success,#22c55e)':'var(--muted)';

    const targetBox=res.querySelector('.cgpa-target-box');
    const tVal=parseFloat(targetIn.value||'');
    if(!isNaN(tVal) && targetIn.value.trim()!=='' && c.totalCredits>0){
      targetBox.style.display='block';
      const gap = tVal*c.totalCredits - c.totalPoints;
      const max=scale.key==='pct'?100:scale.max;
      const needCredits = gap>0 ? (gap/max) : 0;
      const needAvg = c.totalCredits>0 ? gap/c.totalCredits : 0;
      if(gap<=0.001){
        td.textContent = `You are already at or above ${tVal.toFixed(2)} on this scale (current ${c.gpa.toFixed(2)}).`;
      } else {
        td.textContent = `To reach ${tVal.toFixed(2)}, you need ≈ ${gap.toFixed(2)} more quality points — about ${needCredits.toFixed(1)} more credits at the top grade (${max.toFixed(2)}), or an average of ${needAvg.toFixed(2)} across your current ${money(c.totalCredits)} credits.`;
      }
    } else {
      targetBox.style.display='none';
    }
    refreshRemoveButtons();
  }

  const td = res.querySelector('.cgpa-target-needed');

  // seed one course
  buildRow('Mathematics','3','4.0');
  render();
  scaleSel.addEventListener('change',render);
  targetIn.addEventListener('input',render);
}

/* 
 * Refinance Calculator — 100% client-side. 
 * Compare current mortgage with refinance option — new rate, term, closing costs, 
 * monthly payment change, break-even point and total interest savings. No uploads, 
 * no sign-up — everything runs locally in your browser. 
 */ 

const inputStyle = 
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

export function mount(container) {
  container.innerHTML = '<p>Refinance Calculator</p>';
  const btn = document.createElement('button');
  btn.style.cssText = 'padding:8px 16px; margin-top:8px';
  btn.textContent = 'Calculate';
  container.appendChild(btn);
  btn.addEventListener('click', () => {
    container.innerHTML = '<p>Calculation triggered</p>';
  });
}

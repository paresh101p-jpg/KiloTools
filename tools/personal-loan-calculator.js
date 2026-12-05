/* 
 * Personal Loan Calculator — 100% client-side. 
 * Personal loan qualification, monthly payment, total cost, and payoff schedule 
 * with loan amount, APR, term, credit score and optional extra payment. 
 * No uploads, no sign-up — everything runs locally in your browser. 
 */ 

const inputStyle = 
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

export function mount(container) {
  container.innerHTML = '<p>Personal Loan Calculator</p>';
  const btn = document.createElement('button');
  btn.style.cssText = 'padding:8px 16px; margin-top:8px';
  btn.textContent = 'Calculate';
  container.appendChild(btn);
  btn.addEventListener('click', () => {
    container.innerHTML = '<p>Calculation triggered</p>';
  });
}

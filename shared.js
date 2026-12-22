/* Shared by the shop (index.html) and the admin page (admin.html) */
const CATS=[
 {id:'snacks',nl:'Snacks',en:'Snacks',col:'#ffd400'},
 {id:'chocolade',nl:'Chocolade',en:'Chocolate',col:'#6b3b1f'},
 {id:'frisdrank',nl:'Frisdrank',en:'Cold drinks',col:'#c62828'},
 {id:'warm',nl:'Warme dranken',en:'Hot drinks',col:'#ff6a13'},
 {id:'slijterij',nl:'Slijterij 18+',en:'Liquor 18+',col:'#3a0f2e'}];
const catOf=id=>CATS.find(c=>c.id===id)||CATS[0];
const ICON={
 snacks:'<svg viewBox="0 0 100 100"><path d="M25 10h50l-6 80H31z" fill="#ff6a13"/><path d="M25 10h50v10H25zM31 80h38v10H31z" fill="#3a0f2e"/><circle cx="50" cy="48" r="14" fill="#ffd400"/></svg>',
 chocolade:'<svg viewBox="0 0 100 100"><rect x="18" y="14" width="64" height="72" rx="6" fill="#3d1f10"/><g fill="#6b3b1f"><rect x="24" y="20" width="24" height="18" rx="3"/><rect x="52" y="20" width="24" height="18" rx="3"/><rect x="24" y="42" width="24" height="18" rx="3"/><rect x="52" y="42" width="24" height="18" rx="3"/></g><path d="M18 62h64v24H18z" fill="#fff8f0"/><path d="M18 62h64v8H18z" fill="#ffd400"/></svg>',
 frisdrank:'<svg viewBox="0 0 100 100"><rect x="30" y="16" width="40" height="72" rx="10" fill="#fff"/><rect x="30" y="34" width="40" height="34" fill="#c62828"/><rect x="36" y="10" width="28" height="8" rx="3" fill="#b9b9b9"/><path d="M36 50h28" stroke="#fff" stroke-width="5"/></svg>',
 warm:'<svg viewBox="0 0 100 100"><path d="M20 40h50v30a18 18 0 0 1-18 18H38a18 18 0 0 1-18-18z" fill="#fff"/><path d="M70 46h6a10 10 0 0 1 0 20h-6" fill="none" stroke="#fff" stroke-width="6"/><path d="M36 30c-6-8 6-12 0-20M52 30c-6-8 6-12 0-20" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
 slijterij:'<svg viewBox="0 0 100 100"><path d="M38 90V48c0-10 6-12 6-22V10h12v16c0 10 6 12 6 22v42z" fill="#ffd400"/><rect x="38" y="56" width="24" height="20" fill="#fff"/></svg>'};
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur=n=>new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'}).format(+n||0);
const toast=m=>{const t=$('toast');t.textContent=m;t.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>t.style.display='none',3000)};
const catSort=(a,b)=>CATS.indexOf(catOf(a.cat))-CATS.indexOf(catOf(b.cat))||String(a.name).localeCompare(b.name);

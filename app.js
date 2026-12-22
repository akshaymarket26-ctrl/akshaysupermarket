/* Shop page: Dutch / English, product list, basket and order list */
{
const T={
 nl:{navShop:'Assortiment',navLiquor:'Slijterij',navContact:'Contact',basket:'Mandje',
  heroTitle:'Je buurtsuper in Rijswijk. Online bestellen, dag en nacht.',
  heroText:'Snacks, chocolade, frisdrank, warme dranken en een volle slijterij aan de Herenstraat. Stel je mandje samen wanneer het jou uitkomt en haal het op in de winkel.',
  ctaShop:'Bekijk assortiment',tag:'Online bestellen 24/7',ctaRoute:'Route & openingstijden',f1:'online bestellen',f2:'producten online',f3:'NIX18 in de slijterij',
  priceNote:'Prijzen in euro, inclusief btw.',search:'Zoek een product',all:'Alles',
  liqTitle:'De slijterij',liqText:'Alleen 18+. Geen ID, geen alcohol.',
  liqBtn:'Bekijk de slijterij',liqId:'Wie jonger is dan 25, laat altijd zonder vragen een geldig ID zien.',
  howTitle:'Zo bestel je',s1t:'Kies je producten',s1:'Leg alles in je mandje, ook midden in de nacht.',
  s2t:'Stuur je bestellijst',s2:'Vul je naam en telefoonnummer in en stuur de lijst naar de winkel.',
  s3t:'Ophalen en betalen',s3:'We zetten alles klaar. Je betaalt bij het ophalen, contant of met pin.',
  addr:'Adres',maps:'Open in Google Maps',hoursT:'Openingstijden winkel',tel:'Telefoon',foot:'Alcohol verkopen we niet aan jongeren onder de 18.',
  yourBasket:'Je mandje',close:'Sluiten',total:'Totaal',oName:'Naam',oWhen:'Ophalen op',oWhenPh:'bijv. morgen 17:00',oNote:'Opmerking',
  age:'Ik ben 18 jaar of ouder en laat bij het ophalen mijn ID zien.',make:'Maak bestellijst',copy:'Kopieer bestellijst',wa:'Stuur via WhatsApp',
  add:'+ Mandje',sold:'Uitverkocht',none:'Geen producten gevonden.',empty:'Je mandje is nog leeg.',added:'Toegevoegd aan je mandje',
  needAge:'Bevestig dat je 18 jaar of ouder bent',basketEmpty:'Je mandje is leeg',copied:'Bestellijst gekopieerd',copyFail:'Kopiëren lukt niet, selecteer de tekst zelf',
  orderHead:'Bestelling Akshay Supermarkt & Slijterij',pickup:'Ophalen',note:'Opmerking',
  sendNote:'Stuur deze lijst naar de winkel. Je bestelling is pas geplaatst als de winkel hem heeft ontvangen.',callUs:'Bel of app de winkel op',
  soon:'Volgt binnenkort',loadFail:'Het assortiment kon niet laden. Probeer het later opnieuw.'},
 en:{navShop:'Products',navLiquor:'Liquor store',navContact:'Contact',basket:'Basket',
  heroTitle:'Your local supermarket in Rijswijk. Order online, day and night.',
  heroText:'Snacks, chocolate, cold drinks, hot drinks and a full liquor store on the Herenstraat. Fill your basket whenever it suits you and pick it up in the shop.',
  ctaShop:'See products',tag:'Order online 24/7',ctaRoute:'Directions & opening hours',f1:'online ordering',f2:'products online',f3:'NIX18 in the liquor store',
  priceNote:'Prices in euro, VAT included.',search:'Search a product',all:'All',
  liqTitle:'The liquor store',liqText:'18+ only. No ID, no alcohol.',
  liqBtn:'See the liquor store',liqId:'If you are under 25, always show valid ID without being asked.',
  howTitle:'How to order',s1t:'Pick your products',s1:'Put everything in your basket, even in the middle of the night.',
  s2t:'Send your order list',s2:'Fill in your name and phone number and send the list to the shop.',
  s3t:'Pick up and pay',s3:'We get everything ready. You pay at pickup, cash or card.',
  addr:'Address',maps:'Open in Google Maps',hoursT:'Shop opening hours',tel:'Phone',foot:'We do not sell alcohol to anyone under 18.',
  yourBasket:'Your basket',close:'Close',total:'Total',oName:'Name',oWhen:'Pick up at',oWhenPh:'e.g. tomorrow 17:00',oNote:'Note',
  age:'I am 18 or older and will show my ID at pickup.',make:'Make order list',copy:'Copy order list',wa:'Send via WhatsApp',
  add:'+ Basket',sold:'Sold out',none:'No products found.',empty:'Your basket is empty.',added:'Added to your basket',
  needAge:'Please confirm you are 18 or older',basketEmpty:'Your basket is empty',copied:'Order list copied',copyFail:'Copy failed, please select the text yourself',
  orderHead:'Order Akshay Supermarkt & Slijterij',pickup:'Pick up',note:'Note',
  sendNote:'Send this list to the shop. Your order is placed once the shop has received it.',callUs:'Call or message the shop on',
  soon:'Coming soon',loadFail:'Products could not load. Please try again later.'}};

let lang='nl';try{lang=localStorage.getItem('akshay-lang')||((navigator.language||'').startsWith('nl')?'nl':'en')}catch(e){}
if(!T[lang])lang='nl';
const t=k=>T[lang][k]??T.nl[k]??k;
const pname=p=>(lang==='en'&&p.nameEn)?p.nameEn:p.name;

let products=[],settings={},cat='alle',query='';
let cart={};try{cart=JSON.parse(localStorage.getItem('akshay-cart')||'{}')}catch(e){}
const saveCart=()=>{try{localStorage.setItem('akshay-cart',JSON.stringify(cart))}catch(e){}};

function applyLang(){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));
  document.querySelectorAll('[data-tp]').forEach(e=>e.placeholder=t(e.dataset.tp));
  $('lang').textContent=lang==='nl'?'EN':'NL';
  $('lang').setAttribute('aria-label',lang==='nl'?'Switch to English':'Schakel naar Nederlands');
  renderChips();renderGrid();renderCart();renderSettings();
  if($('summary').style.display==='block')$('orderForm').requestSubmit();
}
$('lang').onclick=()=>{lang=lang==='nl'?'en':'nl';try{localStorage.setItem('akshay-lang',lang)}catch(e){}applyLang()};

function renderChips(){
  $('chips').innerHTML=[{id:'alle',nl:t('all'),en:t('all')},...CATS].map(c=>`<button type="button" class="chip" data-c="${c.id}" aria-pressed="${c.id===cat}">${esc(c[lang])}</button>`).join('');
}
$('chips').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;cat=b.dataset.c;renderChips();renderGrid()};
$('q').oninput=e=>{query=e.target.value.toLowerCase();renderGrid()};
$('showLiquor').onclick=()=>{cat='slijterij';renderChips();renderGrid();$('assortiment').scrollIntoView()};

const shown=()=>products.filter(p=>p.visible!==false);
function renderGrid(){
  const list=shown().filter(p=>(cat==='alle'||p.cat===cat)&&(!query||(p.name+' '+(p.nameEn||'')).toLowerCase().includes(query))).sort((a,b)=>CATS.indexOf(catOf(a.cat))-CATS.indexOf(catOf(b.cat))||pname(a).localeCompare(pname(b)));
    $('grid').innerHTML=list.length?list.map(p=>{const c=catOf(p.cat);return `<article class="card"><div class="pic" style="background:${c.col};position:relative">${p.cat==='slijterij'?'<span class="tag18" style="top:0;left:0;z-index:1">18+</span>':''}${/^images\/[\w.-]+$/.test(p.img||'')?`<img src="${p.img}" alt="" loading="lazy">`:ICON[c.id]}</div>
   <div class="body"><div class="name">${esc(pname(p))}</div><div class="unit">${esc(p.unit)}${p.unit?' · ':''}${esc(c[lang])}</div>
   <div class="row"><span class="price">${eur(p.price)}</span>${p.stock===false?`<span class="out">${t('sold')}</span>`:`<button type="button" class="add" data-add="${esc(p.id)}" aria-label="${esc(pname(p))}">${t('add')}</button>`}</div></div></article>`}).join('')
   :`<div class="empty" style="grid-column:1/-1">${t('none')}</div>`;
}
$('grid').onclick=e=>{const b=e.target.closest('[data-add]');if(!b)return;const id=b.dataset.add;cart[id]=(cart[id]||0)+1;saveCart();renderCart();toast(t('added'))};

const openCart=o=>{$('cart').classList.toggle('open',o);$('shade').classList.toggle('open',o)};
$('cartBtn').onclick=()=>openCart(true);$('closeCart').onclick=$('shade').onclick=()=>openCart(false);
addEventListener('keydown',e=>{if(e.key==='Escape')openCart(false)});
const cartItems=()=>Object.entries(cart).map(([id,q])=>({p:products.find(x=>x.id===id),q})).filter(x=>x.p&&x.q>0);
function renderCart(){
  const items=cartItems();
  $('count').textContent=items.reduce((s,x)=>s+x.q,0);
  $('lines').innerHTML=items.length?items.map(({p,q})=>`<div class="line"><div><b>${esc(pname(p))}</b><div class="note">${eur(p.price)}${p.stock===false?' · '+t('sold'):''}</div></div>
   <div class="qty"><button type="button" data-d="${esc(p.id)}" aria-label="-">−</button><span>${q}</span><button type="button" data-i="${esc(p.id)}" aria-label="+">+</button></div><b>${eur(p.price*q)}</b></div>`).join('')
   :`<p class="note">${t('empty')}</p>`;
  $('total').textContent=eur(items.reduce((s,x)=>s+x.p.price*x.q,0));
  $('ageBox').style.display=items.some(x=>x.p.cat==='slijterij')?'flex':'none';
}
$('lines').onclick=e=>{const d=e.target.closest('[data-d]'),i=e.target.closest('[data-i]');
  if(d){cart[d.dataset.d]--;if(cart[d.dataset.d]<=0)delete cart[d.dataset.d]}
  if(i)cart[i.dataset.i]++;saveCart();renderCart()};
$('orderForm').onsubmit=e=>{e.preventDefault();
  const items=cartItems();if(!items.length){toast(t('basketEmpty'));return}
  if(items.some(x=>x.p.cat==='slijterij')&&!$('oAge').checked){toast(t('needAge'));return}
  const txt=[t('orderHead'),t('oName')+': '+$('oName').value,t('tel')+': '+$('oTel').value,$('oWhen').value?t('pickup')+': '+$('oWhen').value:'','',
   ...items.map(x=>`${x.q} x ${pname(x.p)}${x.p.unit?' ('+x.p.unit+')':''} = ${eur(x.p.price*x.q)}`),'',t('total')+': '+$('total').textContent,$('oNote').value?t('note')+': '+$('oNote').value:''].filter((l,i,a)=>l!==''||a[i-1]!=='').join('\n');
  $('summary').textContent=txt;$('summary').style.display='block';$('sendRow').style.display='flex';
  const wa=String(settings.whatsapp||'').replace(/\D/g,'');
  $('waBtn').style.display=wa?'inline-flex':'none';if(wa)$('waBtn').href='https://wa.me/'+wa+'?text='+encodeURIComponent(txt);
  $('sendNote').textContent=t('sendNote')+(settings.phone?' '+t('callUs')+' '+settings.phone+'.':'');$('sendNote').style.display='block';
};
$('copyBtn').onclick=async()=>{try{await navigator.clipboard.writeText($('summary').textContent);toast(t('copied'))}catch(e){toast(t('copyFail'))}};

function renderSettings(){
  const L=lang==='en'?'En':'Nl';
  $('hours').textContent=settings['hours'+L]||settings.hoursNl||t('soon');$('hours').style.whiteSpace='pre-line';
  $('phone').textContent=settings.phone||t('soon');
  $('email').textContent=settings.email||t('soon');
  const b=settings['banner'+L]||settings.bannerNl||'';$('banner').textContent=b;$('banner').style.display=b?'block':'none';
}

applyLang();
const bust='?v='+Date.now();
const show=(p,s)=>{products=Array.isArray(p)?p:[];settings=s||{};renderGrid();renderCart();renderSettings()};
Promise.all([fetch('data/products.json'+bust).then(r=>r.json()),fetch('data/settings.json'+bust).then(r=>r.json()).catch(()=>({}))])
 .then(([p,s])=>{if(!fromDb)show(p,s)})
 .catch(()=>{if(!fromDb)$('srcNote').textContent=t('loadFail')});
/* Inside the Claude preview: live data and an Admin button for the owner only */
let fromDb=false;
if(window.claude?.use)(async()=>{
  try{
    const u=await window.claude.use('user');
    if(await u?.canEdit?.())$('adminBtn').style.display='inline-flex';
    const db=await window.claude.use('db');if(!db)return;
    const [p,s]=await Promise.all([db.doc('site/products').get(),db.doc('site/settings').get()]);
    if(p.exists){fromDb=true;show(p.data().list,s.exists?{...s.data()}:{})}
  }catch(e){console.warn(e)}
})();

/* Secret way in for the owner: tap the shop name 5 times quickly */
{let taps=0,tt;const go=e=>{taps++;clearTimeout(tt);tt=setTimeout(()=>taps=0,2500);if(taps>=5){taps=0;e.preventDefault();location.href='admin.html'}};
 document.querySelector('.logo').addEventListener('click',go);document.querySelector('.board h1').addEventListener('click',go);}
}

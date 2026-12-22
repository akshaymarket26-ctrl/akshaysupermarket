/* Admin page: reads and writes data/products.json and data/settings.json in the GitHub repository */
{
const DEFAULT_REPO='saravananguna025-lang/akshay-website';
const BRANCH='main';
const FILES={products:'data/products.json',settings:'data/settings.json'};

let token='',repo='',products=[],settings={},sha={},saved='';
const store=(k,v,remember)=>{try{(remember?localStorage:sessionStorage).setItem(k,v)}catch(e){}};
const read=k=>{try{return sessionStorage.getItem(k)||localStorage.getItem(k)||''}catch(e){return ''}};

const b64dec=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
const b64enc=s=>{const b=new TextEncoder().encode(s);let o='';for(let i=0;i<b.length;i+=8192)o+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(o)};

async function gh(path,opt={}){
  const r=await fetch('https://api.github.com/repos/'+repo+'/contents/'+path+(opt.method?'':'?ref='+BRANCH+'&t='+Date.now()),{
    ...opt,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}});
  const j=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(r.status===401?'Token not accepted. Check it was copied fully and has not expired.':r.status===404?'Repository or file not found, or the token has no access to it.':r.status===409||r.status===422?'Someone else saved in the meantime. Press Discard to load the latest, then redo your change.':(j.message||('Error '+r.status)));
  return j;
}
let db=null;
async function load(){
  if(db){
    const [p,s]=await Promise.all([db.doc('site/products').get(),db.doc('site/settings').get()]);
    if(p.exists){products=JSON.parse(JSON.stringify(p.data().list||[]))}
    else{products=await fetch('data/products.json?v='+Date.now()).then(r=>r.json())}
    settings=s.exists?{...s.data()}:await fetch('data/settings.json?v='+Date.now()).then(r=>r.json()).catch(()=>({}));
    saved=p.exists?snapshot():'';render();fillSettings();dirty();return;
  }
  const [p,s]=await Promise.all([gh(FILES.products),gh(FILES.settings).catch(()=>null)]);
  products=JSON.parse(b64dec(p.content));sha.products=p.sha;
  settings=s?JSON.parse(b64dec(s.content)):{};sha.settings=s?.sha;
  saved=snapshot();render();fillSettings();dirty();
}
const snapshot=()=>JSON.stringify([products,settings]);
function dirty(){
  const d=snapshot()!==saved;$('savebar').classList.toggle('show',d);
  const n=products.length;$('kAll').textContent=n;
  $('kStock').textContent=products.filter(p=>p.stock!==false&&p.visible!==false).length;
  $('kOut').textContent=products.filter(p=>p.stock===false).length;
  $('kHid').textContent=products.filter(p=>p.visible===false).length;
}
addEventListener('beforeunload',e=>{if(saved&&snapshot()!==saved){e.preventDefault();e.returnValue=''}});

/* login */
$('repo').value=read('akshay-repo')||DEFAULT_REPO;
$('loginForm').onsubmit=async e=>{e.preventDefault();
  token=$('token').value.trim();repo=$('repo').value.trim().replace(/^https:\/\/github\.com\//,'').replace(/\/$/,'');
  $('loginMsg').textContent='Signing in…';
  try{await load();store('akshay-token',token,$('remember').checked);store('akshay-repo',repo,true);start()}
  catch(err){$('loginMsg').textContent=err.message}};
function start(){$('loginPanel').style.display='none';$('app').style.display='block';$('logout').style.display='inline-flex';$('token').value=''}
$('logout').onclick=()=>{try{localStorage.removeItem('akshay-token');sessionStorage.removeItem('akshay-token')}catch(e){}location.reload()};
if(window.claude?.use){
  $('loginPanel').innerHTML='<h2>Opening control panel…</h2><p class="note" id="loginMsg"></p>';
  (async()=>{
    try{
      const u=await window.claude.use('user');
      if(!(await u?.canEdit?.())){$('loginMsg').textContent='Only the shop owner can open this page.';return}
      db=await window.claude.use('db');
      if(!db){$('loginMsg').textContent='Could not connect. Please reload.';return}
      await load();start();$('logout').style.display='none';
    }catch(err){$('loginMsg').textContent=err.message||String(err)}
  })();
}else(async()=>{const tk=read('akshay-token');if(!tk)return;token=tk;repo=read('akshay-repo')||DEFAULT_REPO;
  try{await load();start()}catch(err){$('loginMsg').textContent=err.message}})();

/* products */
const catOpts=sel=>CATS.map(c=>`<option value="${c.id}"${c.id===sel?' selected':''}>${c.en}</option>`).join('');
$('aCat').innerHTML=catOpts('snacks');
$('aFilter').innerHTML='<option value="">All categories</option>'+catOpts('');
$('aFilter').onchange=$('aSearch').oninput=()=>render();
function render(){
  const f=$('aFilter').value,s=$('aSearch').value.toLowerCase();
  const list=products.filter(p=>(!f||p.cat===f)&&(!s||(p.name+' '+(p.nameEn||'')).toLowerCase().includes(s))).sort(catSort);
  $('aBody').innerHTML=list.length?list.map(p=>`<tr data-id="${esc(p.id)}">
   <td><input data-f="name" value="${esc(p.name)}" aria-label="Name Dutch"></td>
   <td><input data-f="nameEn" value="${esc(p.nameEn)}" aria-label="Name English"></td>
   <td><select data-f="cat" aria-label="Category">${catOpts(p.cat)}</select></td>
   <td><input data-f="price" type="number" step="0.01" min="0" value="${esc(p.price)}" style="width:96px" aria-label="Price"></td>
   <td><input data-f="unit" value="${esc(p.unit)}" style="width:110px" aria-label="Unit"></td>
   <td><label class="toggle"><input type="checkbox" data-f="stock"${p.stock!==false?' checked':''}>Yes</label></td>
   <td><label class="toggle"><input type="checkbox" data-f="visible"${p.visible!==false?' checked':''}>Yes</label></td>
   <td><button type="button" class="del" data-del>Delete</button></td></tr>`).join('')
   :'<tr><td colspan="8" class="note">No products. Add one above.</td></tr>';
}
$('aBody').addEventListener('input',e=>{const el=e.target,f=el.dataset.f,tr=el.closest('tr');if(!f||!tr)return;
  const p=products.find(x=>x.id===tr.dataset.id);if(!p)return;
  let v=el.type==='checkbox'?el.checked:el.value;
  if(f==='price')v=Math.round(parseFloat(String(v).replace(',','.'))*100)/100||0;
  p[f]=v;dirty()});
$('aBody').addEventListener('change',e=>{if(e.target.dataset.f==='cat')render()});
let pendingDel=null;
$('aBody').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;const id=b.closest('tr').dataset.id;
  if(pendingDel!==id){pendingDel=id;b.textContent='Sure?';setTimeout(()=>{if(pendingDel===id){pendingDel=null;b.textContent='Delete'}},3000);return}
  pendingDel=null;products=products.filter(p=>p.id!==id);render();dirty();toast('Removed. Press Publish changes to save.')});
$('addForm').onsubmit=e=>{e.preventDefault();
  const p={id:'p'+Date.now().toString(36),name:$('aName').value.trim(),nameEn:$('aNameEn').value.trim(),cat:$('aCat').value,
    price:Math.round(parseFloat($('aPrice').value.replace(',','.'))*100)/100||0,unit:$('aUnit').value.trim(),stock:true,visible:true};
  if(!p.name)return;products.push(p);render();dirty();
  ['aName','aNameEn','aPrice','aUnit'].forEach(i=>$(i).value='');$('aName').focus();toast('Added. Press Publish changes to save.')};

/* settings */
function fillSettings(){document.querySelectorAll('#setForm [data-k]').forEach(el=>el.value=settings[el.dataset.k]||'')}
$('setForm').addEventListener('input',e=>{const k=e.target.dataset.k;if(k){settings[k]=e.target.value;dirty()}});

/* save */
$('discard').onclick=async()=>{try{await load();toast('Changes discarded')}catch(err){toast(err.message)}};
$('publish').onclick=async()=>{
  const b=$('publish');b.disabled=true;b.textContent='Publishing…';
  try{
    if(db){
      await db.doc('site/products').set({list:products});await db.doc('site/settings').set(settings);
      saved=snapshot();dirty();toast('Saved. The shop shows it now.');b.disabled=false;b.textContent='Publish changes';return;
    }
    const [oldP,oldS]=JSON.parse(saved);
    if(JSON.stringify(oldP)!==JSON.stringify(products)){
      const r=await gh(FILES.products,{method:'PUT',body:JSON.stringify({message:'Update products',branch:BRANCH,sha:sha.products,content:b64enc(JSON.stringify(products,null,1)+'\n')})});
      sha.products=r.content.sha;}
    if(JSON.stringify(oldS)!==JSON.stringify(settings)){
      const r=await gh(FILES.settings,{method:'PUT',body:JSON.stringify({message:'Update shop details',branch:BRANCH,sha:sha.settings,content:b64enc(JSON.stringify(settings,null,1)+'\n')})});
      sha.settings=r.content.sha;}
    saved=snapshot();dirty();toast('Published. The shop updates in about 1 minute.');
  }catch(err){toast(err.message)}
  b.disabled=false;b.textContent='Publish changes';
};
}

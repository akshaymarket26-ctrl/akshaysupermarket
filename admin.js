/* Admin page: edits data/products.json, data/settings.json and product photos (images/) in the GitHub repository.
   Every change saves by itself; GitHub Pages then updates the shop in about a minute. */
{
const DEFAULT_REPO='akshaymarket26-ctrl/akshaysupermarket';
const BRANCH='main';
const FILES={products:'data/products.json',settings:'data/settings.json'};

let token='',repo='',products=[],settings={},sha={},saved='[[],{}]',db=null;
const localImg={}; // photos uploaded in this visit, shown before the site has rebuilt
const store=(k,v,remember)=>{try{(remember?localStorage:sessionStorage).setItem(k,v)}catch(e){}};
const read=k=>{try{return sessionStorage.getItem(k)||localStorage.getItem(k)||''}catch(e){return ''}};

const b64dec=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
const bytesB64=b=>{let o='';for(let i=0;i<b.length;i+=8192)o+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(o)};
const b64enc=s=>bytesB64(new TextEncoder().encode(s));

async function gh(path,opt={}){
  const r=await fetch('https://api.github.com/repos/'+repo+'/contents/'+path+(opt.method?'':'?ref='+BRANCH+'&t='+Date.now()),{
    ...opt,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}});
  const j=await r.json().catch(()=>({}));
  if(!r.ok){const e=new Error(r.status===401?'Key not accepted. Sign out and sign in again with a new key.':r.status===404?'Not found, or the key has no access to this repository.':r.status===409||r.status===422?'Changed somewhere else. Reload this page and try again.':(j.message||('Error '+r.status)));e.status=r.status;throw e}
  return j;
}

/* ---------- load ---------- */
async function load(){
  if(db){
    const [p,s]=await Promise.all([db.doc('site/products').get(),db.doc('site/settings').get()]);
    products=p.exists?JSON.parse(JSON.stringify(p.data().list||[])):await fetch('data/products.json?v='+Date.now()).then(r=>r.json());
    settings=s.exists?{...s.data()}:await fetch('data/settings.json?v='+Date.now()).then(r=>r.json()).catch(()=>({}));
  }else{
    const [p,s]=await Promise.all([gh(FILES.products),gh(FILES.settings).catch(()=>null)]);
    products=JSON.parse(b64dec(p.content));sha.products=p.sha;
    settings=s?JSON.parse(b64dec(s.content)):{};sha.settings=s?.sha;
  }
  saved=snapshot();render();fillSettings();counts();
}
const snapshot=()=>JSON.stringify([products,settings]);
function counts(){
  $('kAll').textContent=products.length;
  $('kStock').textContent=products.filter(p=>p.stock!==false&&p.visible!==false).length;
  $('kOut').textContent=products.filter(p=>p.stock===false).length;
  $('kHid').textContent=products.filter(p=>p.visible===false).length;
}

/* ---------- status bar ---------- */
let hideT;
function status(text,kind){
  const b=$('savebar');$('saveText').textContent=text;b.className='savebar show'+(kind?' '+kind:'');
  clearTimeout(hideT);if(kind==='ok')hideT=setTimeout(()=>b.className='savebar',4000);
}

/* ---------- auto-save ---------- */
let timer=null,running=null,failed=false;
function changed(){counts();failed=false;status('Saving…');clearTimeout(timer);timer=setTimeout(saveNow,1200)}
async function saveNow(){
  if(running)await running;
  if(snapshot()===saved)return;
  running=(async()=>{
    const now=snapshot();
    try{
      const [oldP,oldS]=JSON.parse(saved);
      if(db){
        await db.doc('site/products').set({list:products});await db.doc('site/settings').set(settings);
      }else{
        if(JSON.stringify(oldP)!==JSON.stringify(products)){
          const r=await gh(FILES.products,{method:'PUT',body:JSON.stringify({message:'Update products',branch:BRANCH,sha:sha.products,content:b64enc(JSON.stringify(products,null,1)+'\n')})});
          sha.products=r.content.sha;
          const still=new Set(products.map(p=>p.img).filter(Boolean)); // remove photos no product uses any more
          for(const img of new Set(oldP.map(p=>p.img).filter(Boolean)))if(!still.has(img))await removeFile(img);
        }
        if(JSON.stringify(oldS)!==JSON.stringify(settings)){
          const r=await gh(FILES.settings,{method:'PUT',body:JSON.stringify({message:'Update shop details',branch:BRANCH,sha:sha.settings,content:b64enc(JSON.stringify(settings,null,1)+'\n')})});
          sha.settings=r.content.sha;
        }
      }
      saved=now;
      if(snapshot()===saved)status(db?'Saved. The shop shows it now.':'Saved. Live on your website in about 1 minute.','ok');
    }catch(err){failed=true;status('Not saved: '+err.message,'err')}
  })();
  await running;running=null;
  if(!failed&&snapshot()!==saved)saveNow();
}
async function removeFile(path){
  if(!/^images\/[\w.-]+$/.test(path))return;
  try{const f=await gh(path);await gh(path,{method:'DELETE',body:JSON.stringify({message:'Remove photo',branch:BRANCH,sha:f.sha})})}catch(e){}
}
addEventListener('beforeunload',e=>{if(snapshot()!==saved){e.preventDefault();e.returnValue=''}});

/* ---------- photos ---------- */
async function shrink(file){ // at most 900 px, JPEG
  const url=URL.createObjectURL(file);
  try{
    const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('This file is not a photo we can read. Try a JPG or PNG.'));i.src=url});
    const k=Math.min(1,900/Math.max(img.naturalWidth,img.naturalHeight));
    const c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);
    const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
    return await new Promise(ok=>c.toBlob(ok,'image/jpeg',0.82));
  }finally{URL.revokeObjectURL(url)}
}
async function uploadPhoto(file,id){
  if(db)throw new Error('Photos can be added on your live website, not in this preview.');
  const blob=await shrink(file);
  const path='images/'+String(id).replace(/[^\w-]/g,'')+'-'+Date.now().toString(36)+'.jpg';
  await gh(path,{method:'PUT',body:JSON.stringify({message:'Add photo',branch:BRANCH,content:bytesB64(new Uint8Array(await blob.arrayBuffer()))})});
  localImg[path]=URL.createObjectURL(blob);
  return path;
}
const imgSrc=p=>localImg[p.img]||('https://raw.githubusercontent.com/'+repo+'/'+BRANCH+'/'+p.img);

/* ---------- sign in ---------- */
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

/* ---------- product table ---------- */
const catOpts=sel=>CATS.map(c=>`<option value="${c.id}"${c.id===sel?' selected':''}>${c.en}</option>`).join('');
$('aCat').innerHTML=catOpts('snacks');
$('aFilter').innerHTML='<option value="">All categories</option>'+catOpts('');
$('aFilter').onchange=$('aSearch').oninput=()=>render();
function render(){
  const f=$('aFilter').value,s=$('aSearch').value.toLowerCase();
  const list=products.filter(p=>(!f||p.cat===f)&&(!s||(p.name+' '+(p.nameEn||'')).toLowerCase().includes(s))).sort(catSort);
  $('aBody').innerHTML=list.length?list.map(p=>`<tr data-id="${esc(p.id)}">
   <td><div class="photo">${p.img?`<img class="thumb" src="${esc(imgSrc(p))}" alt="">`:'<span class="thumb"></span>'}
     ${db?'':`<label class="pick alt" style="min-height:40px;padding:0 10px">${p.img?'Change':'Add photo'}<input type="file" accept="image/*" data-photo></label>`}
     ${p.img&&!db?'<button type="button" class="del" data-nophoto style="min-height:40px">Remove</button>':''}</div></td>
   <td><input data-f="name" value="${esc(p.name)}" aria-label="Name Dutch"></td>
   <td><input data-f="nameEn" value="${esc(p.nameEn)}" aria-label="Name English"></td>
   <td><select data-f="cat" aria-label="Category">${catOpts(p.cat)}</select></td>
   <td><input data-f="price" type="number" step="0.01" min="0" value="${esc(p.price)}" style="width:96px" aria-label="Price"></td>
   <td><input data-f="unit" value="${esc(p.unit)}" style="width:110px" aria-label="Unit"></td>
   <td><label class="toggle"><input type="checkbox" data-f="stock"${p.stock!==false?' checked':''}>Yes</label></td>
   <td><label class="toggle"><input type="checkbox" data-f="visible"${p.visible!==false?' checked':''}>Yes</label></td>
   <td><button type="button" class="del" data-del>Delete</button></td></tr>`).join('')
   :'<tr><td colspan="9" class="note">No products. Add one above.</td></tr>';
}
const rowProduct=el=>{const tr=el.closest('tr');return tr&&products.find(x=>x.id===tr.dataset.id)};
// text and number fields save when you leave the field; ticks, lists and photos save at once
$('aBody').addEventListener('change',async e=>{
  const el=e.target,p=rowProduct(el);if(!p)return;
  if(el.matches('[data-photo]')){
    const file=el.files[0];if(!file)return;
    status('Uploading photo…');
    try{p.img=await uploadPhoto(file,p.id);render();changed()}catch(err){status('Photo not saved: '+err.message,'err')}
    return;
  }
  const f=el.dataset.f;if(!f)return;
  let v=el.type==='checkbox'?el.checked:el.value;
  if(f==='price')v=Math.round(parseFloat(String(v).replace(',','.'))*100)/100||0;
  if(f==='name'&&!String(v).trim()){el.value=p.name;status('A product needs a Dutch name','err');return}
  p[f]=v;if(f==='cat')render();changed();
});
let pendingDel=null;
$('aBody').addEventListener('click',e=>{
  const nb=e.target.closest('[data-nophoto]');
  if(nb){const p=rowProduct(nb);if(p){delete p.img;render();changed()}return}
  const b=e.target.closest('[data-del]');if(!b)return;const id=b.closest('tr').dataset.id;
  if(pendingDel!==id){pendingDel=id;b.textContent='Sure?';setTimeout(()=>{if(pendingDel===id){pendingDel=null;b.textContent='Delete'}},3000);return}
  pendingDel=null;products=products.filter(p=>p.id!==id);render();changed();
});

/* ---------- add product ---------- */
let newPhoto=null;
function setNewPhoto(file){
  newPhoto=file||null;
  if($('aPrev').src.startsWith('blob:'))URL.revokeObjectURL($('aPrev').src);
  $('aPrev').hidden=!file;$('aClear').hidden=!file;if(file)$('aPrev').src=URL.createObjectURL(file);
}
$('aCam').onchange=$('aFile').onchange=e=>{setNewPhoto(e.target.files[0]);e.target.value=''};
$('aClear').onclick=()=>setNewPhoto(null);
if(window.claude?.use)$('aPhotoRow').innerHTML='<p class="note">Photos can be added on your live website.</p>';
$('addForm').onsubmit=async e=>{e.preventDefault();
  const id='p'+Date.now().toString(36);
  const p={id,name:$('aName').value.trim(),nameEn:$('aNameEn').value.trim(),cat:$('aCat').value,
    price:Math.round(parseFloat($('aPrice').value.replace(',','.'))*100)/100||0,unit:$('aUnit').value.trim(),stock:true,visible:true};
  if(!p.name)return;
  $('aSubmit').disabled=true;
  try{
    if(newPhoto){status('Uploading photo…');p.img=await uploadPhoto(newPhoto,id)}
    products.push(p);render();changed();
    ['aName','aNameEn','aPrice','aUnit'].forEach(i=>$(i).value='');setNewPhoto(null);$('aName').focus();
  }catch(err){status('Not added: '+err.message,'err')}
  $('aSubmit').disabled=false;
};

/* ---------- shop details ---------- */
function fillSettings(){document.querySelectorAll('#setForm [data-k]').forEach(el=>el.value=settings[el.dataset.k]||'')}
$('setForm').addEventListener('change',e=>{const k=e.target.dataset.k;if(k){settings[k]=e.target.value.trim();changed()}});
$('setForm').addEventListener('submit',e=>e.preventDefault());
}

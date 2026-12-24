/* Trendslope storage + one-time data transfer.  Same file goes in the old and the new repo.
   - www.trendslope.com : favorites live in marcitech.is-a.dev storage, reached through bridge.html (TSB.on = true)
   - marcitech.is-a.dev : normal localStorage, plus a "move my data" popup that redirects to the new site */
(()=>{
const NEW_URL='https://www.trendslope.com/';
const BRIDGE='https://marcitech.is-a.dev/bridge.html';
const AUTO_FROM=Date.parse('2027-01-01');   // on/after this date the old site transfers + redirects without asking
const KEYS=['movies_favs','shows_favs','music_favs','stocks_favs','futures_favs','software_favs2','ba_favs','trending_favorites','slickdeals_favorites','singleManSavedWeeks','singleManCurrentWeek','singleManFormData'];
const okKey=k=>KEYS.includes(k)||k.startsWith('fb_');
const H=location.hostname, NEW=/(^|\.)trendslope\.com$/.test(H), OLD=/(^|\.)marcitech\.is-a\.dev$/.test(H);
const T=window.TSB={on:NEW,M:new Map()};
// Safari keeps storage written by a frame on another site (the bridge) only for the session, so favorites and picks held there can vanish
// when the app is closed. On the new domain this page also keeps its own copy (first-party storage, 'ts_bk') and puts anything the bridge lost back.
let bkSoon=()=>{};
const bkRead=()=>{try{const o=JSON.parse(localStorage.getItem('ts_bk')||'{}');return o&&typeof o=='object'?o:{}}catch{return{}}};
const fire=()=>dispatchEvent(new Event('storage'));

/* ---------- bridge client (new site only) ---------- */
let send=()=>Promise.resolve(null);
if(NEW){
 const BO=new URL(BRIDGE).origin;let frame,n=0;const pend=new Map();
 const fr=document.createElement('iframe');fr.src=BRIDGE;fr.title='storage';fr.setAttribute('aria-hidden','true');
 fr.style.cssText='position:fixed;left:-9999px;width:1px;height:1px;border:0;visibility:hidden';
 const loaded=new Promise(r=>{fr.addEventListener('load',r,{once:true});setTimeout(r,3000)});
 (document.body||document.documentElement).appendChild(fr);frame=fr;
 send=m=>new Promise(res=>{const id=++n;pend.set(id,res);m.ts=1;m.id=id;
  loaded.then(()=>{try{frame.contentWindow.postMessage(m,BO)}catch{res(null)}});
  setTimeout(()=>{if(pend.delete(id))res(null)},3500)});
 bkSoon=(()=>{let t=0;return()=>{if(t)return;t=setTimeout(()=>{t=0;try{const o={};T.M.forEach((v,k)=>{o[k]=v});localStorage.setItem('ts_bk',JSON.stringify(o))}catch{}},400)}})();
 const load=()=>send({op:'get'}).then(r=>{if(r&&r.data){T.M.clear();for(const[k,v]of Object.entries(r.data))T.M.set(k,v);return true}
  T.M.clear();for(const[k,v]of Object.entries(bkRead()))if(typeof v=='string')T.M.set(k,v);return false});   // bridge didn't answer: show our own copy
 const restore=async()=>{const miss={};for(const[k,v]of Object.entries(bkRead())){if(typeof v=='string'&&!T.M.has(k))miss[k]=v}
  if(Object.keys(miss).length){for(const[k,v]of Object.entries(miss))T.M.set(k,v);await send({op:'setMany',items:miss})}   // the bridge lost these: put them back
  bkSoon()};
 addEventListener('message',e=>{
  if(e.origin!==BO||e.source!==frame.contentWindow)return;const m=e.data;if(!m||m.ts!==1)return;
  if(m.re){const f=pend.get(m.id);if(f){pend.delete(m.id);f(m)}return}
  if(m.op==='changed'){if(m.key==null)load().then(fire);else{m.value==null?T.M.delete(m.key):T.M.set(m.key,m.value);bkSoon();fire()}}
 });
 T.ready=load().then(async ok=>{T.bridgeOk=ok;if(ok)await restore();else fire();return ok});
}else T.ready=Promise.resolve(true);

/* ---------- storage API used by index.html ---------- */
T.get=k=>{if(NEW)return T.M.has(k)?T.M.get(k):null;try{return localStorage.getItem(k)}catch{return null}};
T.setRaw=(k,s)=>{
 if(NEW){s==null?T.M.delete(k):T.M.set(k,s);bkSoon();return send({op:'set',key:k,value:s==null?null:s})}
 try{s==null?localStorage.removeItem(k):localStorage.setItem(k,s)}catch(e){return Promise.reject(e)}return Promise.resolve();
};
T.setMany=o=>{
 if(NEW){for(const[k,v]of Object.entries(o))T.M.set(k,v);bkSoon();return send({op:'setMany',items:o})}
 try{for(const[k,v]of Object.entries(o))localStorage.setItem(k,v)}catch{}return Promise.resolve();
};

/* ---------- helpers ---------- */
const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unb64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const pipe=async(u8,S)=>new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new S('gzip'))).arrayBuffer());
const enc=async o=>{const j=new TextEncoder().encode(JSON.stringify(o));
 if(typeof CompressionStream!='undefined')try{return'g.'+b64(await pipe(j,CompressionStream))}catch{}
 return'j.'+b64(j)};
const dec=async s=>{const k=s.slice(0,2),u=unb64(s.slice(2));
 const j=k==='g.'?await pipe(u,DecompressionStream):u;return JSON.parse(new TextDecoder().decode(j))};
const nextAug1=()=>{const n=new Date(),y=n.getUTCFullYear();let d=new Date(Date.UTC(y,7,1));if(n>=d)d=new Date(Date.UTC(y+1,7,1));return d.toUTCString()};
const toast=(t,ms=7000)=>{const d=document.createElement('div');d.textContent=t;d.setAttribute('role','status');
 d.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#4a1d7a;color:#fff;padding:12px 18px;border-radius:12px;font:600 14px system-ui,sans-serif;z-index:99999;box-shadow:0 6px 24px rgba(0,0,0,.35);max-width:90vw;text-align:center';
 document.body.appendChild(d);setTimeout(()=>d.remove(),ms)};

/* ---------- old site: collect + send ---------- */
async function collect(){
 const ls={},ck={};
 try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(okKey(k))ls[k]=localStorage.getItem(k)}}catch{}
 document.cookie.split(';').forEach(r=>{r=r.trim();const i=r.indexOf('=');if(i<1)return;const n=r.slice(0,i);if(/^(ts_|pick_)/.test(n))ck[n]=r.slice(i+1)});
 return{v:1,ls,ck};
}
async function goNew(){
 const p=await collect(),s=await enc(p);
 if(s.length>1500000){alert('Your saved data is too large to move automatically. Open the new site without transferring.');location.href=NEW_URL;return}
 try{localStorage.setItem('ts_migrated',String(Date.now()))}catch{}
 location.href=NEW_URL+'#migrate='+s;
}
function popup(){
 const w=document.createElement('div');
 w.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:99998;display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif';
 w.innerHTML='<div style="background:#fff;color:#222;max-width:420px;width:100%;border-radius:16px;overflow:hidden;box-shadow:0 12px 48px rgba(0,0,0,.5)"><div style="background:#7B2CBF;color:#fff;padding:14px 18px;font-weight:800;font-size:17px">Trendslope has a new home</div><div style="padding:18px;line-height:1.45;font-size:15px">Trendslope now lives at <b>www.trendslope.com</b>, and <b>this site will be removed on 1/1/2027</b>. Move your favorites, picks and settings over in one click. Your data stays here too, so nothing is lost.</div><div style="display:flex;gap:10px;padding:0 18px 18px;flex-wrap:wrap"><button id="tsGo" style="flex:1;min-width:150px;background:#7B2CBF;color:#fff;border:0;border-radius:10px;padding:12px;font:700 15px system-ui,sans-serif;cursor:pointer">Transfer my data</button><button id="tsSkip" style="flex:1;min-width:110px;background:#eee;color:#333;border:0;border-radius:10px;padding:12px;font:600 15px system-ui,sans-serif;cursor:pointer">Not now</button></div></div>';
 document.body.appendChild(w);
 w.querySelector('#tsGo').onclick=()=>{w.querySelector('#tsGo').textContent='Transferring\u2026';goNew()};
 w.querySelector('#tsSkip').onclick=()=>{try{localStorage.setItem('ts_migrate_skip',String(Date.now()))}catch{}w.remove()};
}
function banner(){
 const b=document.createElement('div');b.id='tsOldBanner';
 b.style.cssText='background:#7B2CBF;color:#fff;text-align:center;padding:9px 14px;font:600 14px/1.35 system-ui,sans-serif;position:relative;z-index:50';
 b.innerHTML='This site will be removed on <b>1/1/2027</b>. Trendslope has moved to <a href="'+NEW_URL+'" style="color:#fff;text-decoration:underline">www.trendslope.com</a> \u2014 <a href="#" id="tsBannerGo" style="color:#ffe08a;text-decoration:underline">transfer my data</a>';
 const st=document.createElement('style');st.textContent='html:has(body.site-mode) #tsOldBanner{display:none}';document.head.appendChild(st);
 document.documentElement.insertBefore(b,document.body);   // above <body>, so the page's absolutely-positioned menu is measured from below the bar
 b.querySelector('#tsBannerGo').onclick=e=>{e.preventDefault();goNew()};
}
if(OLD){
 const run=()=>{
  banner();
  if(Date.now()>=AUTO_FROM){goNew();return}
  let skip=0;try{skip=+localStorage.getItem('ts_migrate_skip')||0}catch{}
  if(Date.now()-skip>3*864e5)popup();
 };
 document.readyState==='loading'?addEventListener('DOMContentLoaded',run):run();
}

/* ---------- new site: receive ---------- */
const mergeVal=(oldS,newS)=>{
 if(oldS==null)return newS;
 try{const a=JSON.parse(oldS),b=JSON.parse(newS);
  if(Array.isArray(a)&&Array.isArray(b)){const seen=new Set(a.map(x=>JSON.stringify(x))),out=a.slice();for(const x of b){const j=JSON.stringify(x);if(!seen.has(j)){seen.add(j);out.push(x)}}return JSON.stringify(out)}
  if(a&&b&&typeof a=='object'&&typeof b=='object'&&!Array.isArray(a)&&!Array.isArray(b))return JSON.stringify({...b,...a});
 }catch{}
 return oldS;   // existing value on the new site wins
};
let payload=null;
if(NEW){
 const m=location.hash.match(/^#migrate=([gj]\.[\w-]+)$/);
 if(m){payload=m[1];history.replaceState(null,'',location.pathname+location.search)}   // strip before the page's hash routing runs
 try{const n=sessionStorage.getItem('ts_imported');if(n){sessionStorage.removeItem('ts_imported');addEventListener('DOMContentLoaded',()=>toast('Transferred '+n+' saved items from the old site.'))}}catch{}
}
async function receive(){
 let p;try{p=await dec(payload)}catch{toast('The transfer data could not be read. Try the button on the old site again.');return}
 if(!p||p.v!==1)return;
 await T.ready;
 if(!T.bridgeOk){toast('Could not reach the storage bridge. Try again in a moment.');return}
 const items={};let count=0;
 // sports picks were cookies on the old site; on the new one they live in the shared store (as fb_pick_<cookie name>), so the Sports frame and Trendslope both see them
 for(const[n,v]of Object.entries(p.ck||{})){if(!/^pick_[\w.-]*$/.test(n)||typeof v!=='string')continue;const key='fb_pick_'+n;if(T.get(key)!=null)continue;
  try{items[key]=JSON.stringify({x:Date.parse(nextAug1()),v:decodeURIComponent(v)});count++}catch{}}
 for(const[k,v]of Object.entries(p.ls||{})){if(!okKey(k)||typeof v!=='string')continue;const mv=mergeVal(T.get(k),v);if(mv!==T.get(k)){items[k]=mv;count++}}
 const ack=Object.keys(items).length?await T.setMany(items):{ok:true};
 for(const[n,v]of Object.entries(p.ck||{})){if(!/^ts_[\w.-]*$/.test(n)||typeof v!=='string')continue;
  if(document.cookie.split(';').some(c=>c.trim().startsWith(n+'=')))continue;
  document.cookie=n+'='+v+'; max-age=31536000'+'; path=/; SameSite=Lax';count++}
 if(ack===null){toast('The transfer did not finish saving. Try again.');return}
 try{sessionStorage.setItem('ts_imported',String(count))}catch{}
 location.reload();
}
if(payload)document.addEventListener('DOMContentLoaded',receive);

/* ---------- Transfer button: a link that adds favorites, sports bets and diet info to another browser ---------- */
const isShare=k=>KEYS.includes(k)||k.startsWith('fb_pick_');
const J=s=>{try{return JSON.parse(s)}catch{return null}};
async function shareLink(){
 await T.ready;
 let d={};
 if(NEW){const r=await send({op:'get'});d=r&&r.data?r.data:Object.fromEntries(T.M)}
 else try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);d[k]=localStorage.getItem(k)}}catch{}
 const o={};
 for(const[k,v]of Object.entries(d))if(isShare(k)&&typeof v=='string'&&!['[]','{}','null'].includes(v))o[k]=v;
 for(const c of document.cookie.split(';')){const m=/^\s*(pick_[\w.-]+)=(.*)$/.exec(c);   // bets still saved as old cookies
  if(m&&!o['fb_pick_'+m[1]])try{o['fb_pick_'+m[1]]=JSON.stringify({x:Date.parse(nextAug1()),v:decodeURIComponent(m[2])})}catch{}}
 return Object.keys(o).length?NEW_URL+'#add='+await enc(o):'';
}
// add, and replace what matches; never drop what this browser already has
function addVal(k,cur,inc){
 const a=J(cur),b=J(inc);
 if(b==null)return cur;
 if(a==null||k==='singleManCurrentWeek'||k==='singleManFormData')return inc;
 if(k.startsWith('fb_pick_')){
  if(a.x<=Date.now())return inc;
  const g=s=>{const p=J(s);return!p?{}:'main'in p||'total'in p?p:{main:p}},A=g(a.v),B=g(b.v);
  return JSON.stringify({x:b.x,v:JSON.stringify({main:B.main||A.main||null,total:B.total||A.total||null})});
 }
 if(Array.isArray(a)&&Array.isArray(b)){
  if(k!=='singleManSavedWeeks')return JSON.stringify([...new Set([...a,...b])]);
  const id=w=>w&&Array.isArray(w.days)&&w.days.map(d=>d&&d.date||'').join('')||JSON.stringify(w),out=a.slice();
  for(const w of b){const i=out.findIndex(x=>id(x)===id(w));i<0?out.push(w):out[i]=w}
  return JSON.stringify(out);
 }
 return JSON.stringify({...a,...b});
}
async function receiveAdd(code){
 let o;try{o=await dec(code)}catch{toast('That transfer link is incomplete. Copy the whole link and paste it again.');return}
 await T.ready;
 if(NEW&&!T.bridgeOk){toast('Could not reach your saved data. Paste the link again in a moment.');return}
 const items={};
 for(const[k,v]of Object.entries(o||{})){if(!isShare(k)||typeof v!='string')continue;const cur=T.get(k),mv=addVal(k,cur,v);if(mv!==cur)items[k]=mv}
 if(Object.keys(items).length&&await T.setMany(items)===null){toast('The transfer did not finish saving. Paste the link again.');return}
 try{sessionStorage.setItem('ts_added','1')}catch{}
 location.reload();
}
const grab=()=>{const m=location.hash.match(/^#add=([gj]\.[\w-]+)$/);if(!m)return;history.replaceState(null,'',location.pathname+location.search);
 document.readyState==='loading'?addEventListener('DOMContentLoaded',()=>receiveAdd(m[1])):receiveAdd(m[1])};
grab();addEventListener('hashchange',grab);   // hashchange: the link pasted into a tab already on Trendslope
try{if(sessionStorage.getItem('ts_added')){sessionStorage.removeItem('ts_added');addEventListener('DOMContentLoaded',()=>toast('Your favorites, sports bets and diet info were added to this browser.'))}}catch{}
function openShare(){
 let d=document.getElementById('xferDlg');
 if(!d){
  d=document.createElement('dialog');d.id='xferDlg';d.setAttribute('aria-labelledby','xferH');
  d.innerHTML='<h2 id="xferH">Transfer to another browser</h2><div><p>Trendslope only uses cookies and your browser’s own storage, with no account. Your favorites, sports bets and diet info stay in this browser, and this link is how you move them to another web browser.</p><p>Copy the link, then paste it into the address bar of the other browser. It adds your items and replaces matching ones. Nothing else there is removed.</p><textarea readonly rows="3" aria-label="Transfer link"></textarea><p><small>The link holds a copy of your data as it is now. Anyone who has it can see that data, so keep it to yourself.</small></p><button type="button" class="copy">Copy link</button> <button type="button" class="close" autofocus>Close</button></div>';
  document.body.appendChild(d);
  const t=d.querySelector('textarea'),c=d.querySelector('.copy'),ok=()=>{c.textContent='Copied'};
  c.onclick=()=>{(navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).then(ok,()=>{t.select();if(document.execCommand('copy'))ok()})};
  d.querySelector('.close').onclick=()=>d.close();
  d.onclick=e=>{if(e.target===d)d.close()};
 }
 const t=d.querySelector('textarea'),c=d.querySelector('.copy');
 t.value='Making your link…';c.textContent='Copy link';c.disabled=true;
 d.showModal();
 shareLink().then(u=>{t.value=u||'Nothing to transfer yet. Add a favorite, make a bet or save a diet week first.';c.disabled=!u}).catch(()=>{t.value='Could not make the link. Close this and try again.'});
}
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#xferBtn'))openShare()});
})();

/* AZATH0TH · Миний Ертөнц — Supabase синк
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
/* ================= SUPABASE СИНК (сайт дээр) ================= */
let sb=null,sbUser=null,sbBusy=false,sbT=null,sbErr='';
const lsG=k=>{try{return localStorage.getItem(k)||''}catch(e){return''}},lsS=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
const sbCfg=()=>{const z=window.AZ_CONFIG||{};if(z.supabaseUrl&&z.supabaseAnonKey)return{url:z.supabaseUrl,key:z.supabaseAnonKey,fixed:true};try{return JSON.parse(lsG('az_sb')||'{}')}catch(e){return{}}};
function sbLib(){return new Promise((res,rej)=>{if(window.supabase&&supabase.createClient)return res();const x=document.createElement('script');x.src=new URL('../vendor/supabase.js',document.baseURI).href;x.onload=res;x.onerror=()=>rej(new Error('lib'));document.head.appendChild(x)})}
function sbStatus(){if(ref)return;if(sbUser&&!sbErr)setSync('cloud','Синк хийгдсэн');else if(sbUser)setSync('err',sbErr);else setSync('local','Энэ төхөөрөмжид')}
async function sbInit(){const c=sbCfg();if(!c.url||!c.key)return;
 try{if(!sb){await sbLib();sb=supabase.createClient(c.url.trim(),c.key.trim(),{auth:{persistSession:true,autoRefreshToken:true,storageKey:'az_sb_auth'}})}
  const {data}=await sb.auth.getSession();sbUser=data&&data.session?data.session.user:null;sbErr='';
  if(sbUser)await sbPull(true)}catch(e){sb=null;sbErr='Холбогдож чадсангүй'}
 sbStatus();if(cur()==='system')route()}
/* ---- Синкийн суурь ----
   Үүлэн дэх мөр бүр rev-тэй. Энэ төхөөрөмж хамгийн сүүлд үүлтэй адилхан байсан төлөвөө «суурь» болгож IndexedDB-д хадгална.
   Илгээхдээ rev өөрчлөгдөөгүй үед л бичнэ; өөрчлөгдсөн бол нөгөө төхөөрөмжийн өөрчлөлттэй нэгтгээд (core/merge.js) дахин илгээнэ.
   Ингэснээр хоёр төхөөрөмж дээр зэрэг бичсэн зүйл бие биенээ дарж устгахгүй. */
const sbBase={
 db:null,
 open(){return this.db||(this.db=new Promise((res,rej)=>{const r=indexedDB.open('azath0th-sync',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))},
 async run(mode,fn){const db=await this.open();return new Promise((res,rej)=>{const tx=db.transaction('kv',mode),r=fn(tx.objectStore('kv'));tx.oncomplete=()=>res(r&&r.result);tx.onerror=()=>rej(tx.error)})},
 async get(){try{const b=await this.run('readonly',st=>st.get('base'));return b&&sbUser&&b.uid===sbUser.id?b:null}catch(e){return null}},
 async set(rev,data){sbBaseRev=rev;try{await this.run('readwrite',st=>st.put({uid:sbUser.id,rev,data},'base'))}catch(e){sbBaseRev=''}}
};
let sbBaseRev='',sbFresh=null;            /* sbFresh — энэ төхөөрөмж анх нээгдэхэд үүссэн жишээ төлөв */
const sbIsDirty=()=>lsG('az_sb_dirty')==='1';
let sbQ=Promise.resolve();
/* Таталт, илгээлт хэзээ ч давхцахгүй: нэг нэгээр нь дараалуулна */
function sbRun(f,msg){const p=sbQ.then(async()=>{if(!sb||!sbUser)return;sbBusy=true;try{await f();sbErr=''}catch(e){sbErr=msg}sbBusy=false;sbStatus()});sbQ=p;return p}
async function sbPull(force){
 if(!sb||!sbUser)return;if(!force&&(sbT||sbBusy||typing()||modalOpen()))return;
 return sbRun(sbTake,'Синк алдаа')}
async function sbPush(){if(!sb||!sbUser)return;return sbRun(sbSend,'Илгээж чадсангүй')}
async function sbRemote(cols){const {data,error}=await sb.from('ws').select(cols).eq('user_id',sbUser.id).maybeSingle();if(error)throw error;return data}
/* Бичилт бүр зөвхөн нэг хэрэглэгчийнх: өөр хүн нэвтэрвэл өмнөх хүний өгөгдлийг түүний үүлэнд илгээхгүй */
function sbOwner(){
 const prev=lsG('az_sb_uid');if(!sbUser||prev===sbUser.id)return;
 if(prev){const raw=lsG(KEY);if(raw){lsS('az_bak_user',raw);lsS(KEY,null)}
  lsS('az_sb_rev',null);lsS('az_sb_dirty',null);S=starter();sbFresh=JSON.stringify(S);refresh()}
 lsS('az_sb_uid',sbUser.id);
}
async function sbTake(){
 sbOwner();const mine=lsG('az_sb_rev');
 if(mine){const h=await sbRemote('rev'); /* эхлээд зөвхөн хувилбарыг асууна: өөрчлөгдөөгүй бол бүх өгөгдлийг татахгүй */
  if(h&&h.rev===mine){
   if(sbIsDirty())await sbSend();
   else if(sbBaseRev!==mine){const b=await sbBase.get();if(b&&b.rev===mine)sbBaseRev=mine;else await sbBase.set(mine,JSON.stringify(S))}
   return}}
 const d=await sbRemote('data,rev');
 if(!d){await sbSend();return}
 await sbMergeIn(d);if(sbIsDirty())await sbSend();
}
/* Үүлэн дэх шинэ хувилбарыг энэ төхөөрөмж дээрхтэй нэгтгэнэ */
async function sbMergeIn(d){
 const theirs=merge(JSON.parse(d.data)),was=lsG('az_sb_rev'),snap=JSON.stringify(S);let next=theirs,left=false,copies=0;
 if(sbIsDirty()){
  const b=await sbBase.get(),base=b&&(b.rev===was||b.rev===d.rev)?JSON.parse(b.data):!was&&sbFresh?JSON.parse(sbFresh):undefined;
  const st={copies:0},cur=JSON.stringify(S);next=azMerge.merge3(base,JSON.parse(cur),theirs,uid,st);copies=st.copies;
  left=!azMerge.same(next,theirs);bakState('az_bak_sync',cur);
 }else if(!was&&!sbFresh)bakState('az_bak_sync',snap);
 azMerge.adopt(S,merge(next));sbFresh=null;
 lsS('az_sb_rev',d.rev);lsS('az_sb_dirty',left?'1':null);await sbBase.set(d.rev,d.data);refresh();
 if(copies)toast('Хоёр төхөөрөмж дээр зэрэг засагдсан '+copies+' зүйлийн хуулбарыг үлдээлээ');
}
async function sbSend(){
 sbOwner();
 for(let i=0;i<5;i++){
  const mine=lsG('az_sb_rev'),snap=JSON.stringify(S),rev=uid(),row={data:snap,rev,updated_at:new Date().toISOString()};let ok;
  if(mine){const {data,error}=await sb.from('ws').update(row).eq('user_id',sbUser.id).eq('rev',mine).select('rev');if(error)throw error;ok=!!(data&&data.length)}
  else{const {error}=await sb.from('ws').insert({user_id:sbUser.id,...row});if(error&&error.code!=='23505')throw error;ok=!error}
  if(ok){lsS('az_sb_rev',rev);if(JSON.stringify(S)===snap)lsS('az_sb_dirty',null);sbFresh=null;await sbBase.set(rev,snap);return}
  const d=await sbRemote('data,rev');
  if(!d){lsS('az_sb_rev',null);continue}
  lsS('az_sb_dirty','1');await sbMergeIn(d);if(!sbIsDirty())return;
 }
 throw new Error('conflict');
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sbPull()});
window.addEventListener('focus',()=>sbPull());
window.addEventListener('online',()=>sbPull(true));
setInterval(()=>{if(document.visibilityState==='visible')sbPull()},25000);
function sbPanel(){
 if(ref)return'';const c=sbCfg();
 return `<div class="pn studs"><h3><span class="g">⇅</span>Утас ↔ Компьютер синк</h3>
 ${sbUser?`<p class="muted" style="font-size:12.5px;margin-top:0">Нэвтэрсэн: <b>${esc(sbUser.email||'')}</b>. Энд бичсэн бүхэн автоматаар үүлэнд хадгалагдаж, нөгөө төхөөрөмж дээрээ нээхэд шууд гарч ирнэ.</p>
  <div class="sw"><div>Төлөв<small>${esc(sbErr||'Хэвийн')}</small></div><button class="btn" data-a="sbNow">Одоо синк хийх</button></div>
  <button class="btn" data-a="sbOut" style="margin-top:8px">Гарах</button>`
 :sb?`<p class="muted" style="font-size:12.5px;margin-top:0">Хоёр төхөөрөмж дээрээ <b>ижил имэйл, нууц үгээр</b> нэвтэрнэ. Эхлээд мэдээлэлтэй төхөөрөмж дээрээ нэвтэрээрэй.</p>
  <input class="in" id="sbE" type="email" placeholder="Имэйл" autocomplete="username" style="width:100%;margin-bottom:8px">
  <input class="in" id="sbP" type="password" placeholder="Нууц үг (6+ тэмдэгт)" autocomplete="current-password" style="width:100%;margin-bottom:8px">
  <div class="row" style="flex-wrap:wrap;gap:8px"><button class="btn red" data-a="sbIn">Нэвтрэх</button><button class="btn" data-a="sbUp">Анх бүртгүүлэх</button></div>
  <details class="how" style="margin-top:10px"><summary>Холболтын тохиргоо</summary><button class="btn" data-a="sbReset" style="margin-top:8px">Supabase холболтыг солих</button></details>`
 :`<p class="muted" style="font-size:12.5px;margin-top:0">Supabase төслийнхөө <b>Project URL</b> ба <b>anon / publishable key</b>-ийг оруулна. Нэг л удаа хийнэ.</p>
  <input class="in" id="sbU" placeholder="https://xxxx.supabase.co" value="${esc(c.url||'')}" style="width:100%;margin-bottom:8px">
  <input class="in" id="sbK" placeholder="anon key" value="${esc(c.key||'')}" style="width:100%;margin-bottom:8px">
  <button class="btn red" data-a="sbSave">Холбох</button>${sbErr?`<p class="muted" style="font-size:12px">${esc(sbErr)}</p>`:''}`}
 </div>`}

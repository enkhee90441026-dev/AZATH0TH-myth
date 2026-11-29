/* AZATH0TH · Миний Ертөнц — Supabase синк
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
/* ================= SUPABASE СИНК (сайт дээр) ================= */
let sb=null,sbUser=null,sbBusy=false,sbDirty=false,sbT=null,sbErr='';
const lsG=k=>{try{return localStorage.getItem(k)||''}catch(e){return''}},lsS=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
const sbCfg=()=>{const z=window.AZ_CONFIG||{};if(z.supabaseUrl&&z.supabaseAnonKey)return{url:z.supabaseUrl,key:z.supabaseAnonKey,fixed:true};try{return JSON.parse(lsG('az_sb')||'{}')}catch(e){return{}}};
function sbLib(){return new Promise((res,rej)=>{if(window.supabase&&supabase.createClient)return res();const x=document.createElement('script');x.src=new URL('../vendor/supabase.js',document.baseURI).href;x.onload=res;x.onerror=()=>rej(new Error('lib'));document.head.appendChild(x)})}
function sbStatus(){if(ref)return;if(sbUser&&!sbErr)setSync('cloud','Синк хийгдсэн');else if(sbUser)setSync('err',sbErr);else setSync('local','Энэ төхөөрөмжид')}
async function sbInit(){const c=sbCfg();if(!c.url||!c.key)return;
 try{if(!sb){await sbLib();sb=supabase.createClient(c.url.trim(),c.key.trim(),{auth:{persistSession:true,autoRefreshToken:true,storageKey:'az_sb_auth'}})}
  const {data}=await sb.auth.getSession();sbUser=data&&data.session?data.session.user:null;sbErr='';
  if(sbUser)await sbPull(true)}catch(e){sb=null;sbErr='Холбогдож чадсангүй'}
 sbStatus();if(cur()==='system')route()}
async function sbPull(force){
 if(!sb||!sbUser)return;if(!force&&(sbT||sbBusy))return;
 try{const {data,error}=await sb.from('ws').select('data,rev').eq('user_id',sbUser.id).maybeSingle();if(error)throw error;
  if(!data){await sbPush();return}
  const mine=lsG('az_sb_rev'),dirty=lsG('az_sb_dirty')==='1';
  if(data.rev===mine){if(dirty)await sbPush()}
  else{if(dirty)lsS('az_bak',JSON.stringify(S));S=merge(JSON.parse(data.data));lsS('az_sb_rev',data.rev);lsS('az_sb_dirty',null);refresh()}
  sbErr=''}catch(e){sbErr='Синк алдаа'}
 sbStatus()}
async function sbPush(){
 if(!sb||!sbUser)return;if(sbBusy){sbDirty=true;return}sbBusy=true;sbDirty=false;
 try{const rev=uid();const {error}=await sb.from('ws').upsert({user_id:sbUser.id,data:JSON.stringify(S),rev,updated_at:new Date().toISOString()});if(error)throw error;
  lsS('az_sb_rev',rev);if(!sbDirty)lsS('az_sb_dirty',null);sbErr=''}catch(e){sbErr='Илгээж чадсангүй'}
 sbBusy=false;sbStatus();if(sbDirty)sbPush()}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sbPull()});
window.addEventListener('focus',()=>sbPull());
setInterval(()=>{if(document.visibilityState==='visible'&&!typing())sbPull()},25000);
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

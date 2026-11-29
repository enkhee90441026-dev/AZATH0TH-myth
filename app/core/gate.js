/* AZATH0TH · Миний Ертөнц — Нэвтрэлтийн хаалга
   /app/ нь Supabase-ээр нэвтрээгүй бол агуулгаа огт зурахгүй (route() дуудагдахгүй), зөвхөн нэвтрэх дэлгэц гарна.
   claude.ai дотор нээсэн үед (HOSTED) хаалга алгасагдана — тэнд Claude өөрөө нэвтрүүлдэг. */
let gateDone=null;
/* Нэвтрэх нэрийг Supabase-ийн имэйл хэлбэрт хөрвүүлнэ: «azath0th» → «azath0th@azath0th.local». @ агуулсан бол имэйлээр нь ашиглана. */
const GATE_DOMAIN='azath0th.local';
const loginEmail=n=>{n=String(n||'').trim().toLowerCase();return n.includes('@')?n:n+'@'+GATE_DOMAIN};
async function gateClient(){
 const c=sbCfg();if(!c.url||!c.key)return false;if(sb)return true;
 await sbLib();sb=supabase.createClient(c.url.trim(),c.key.trim(),{auth:{persistSession:true,autoRefreshToken:true,storageKey:'az_sb_auth'}});
 return true;
}
function gateShow(mode,msg){
 const c=sbCfg();
 $('#gate').innerHTML=`<div class="gate-in">
  <div class="gate-sig"><img src="${IMG}sigil.webp" alt=""></div>
  <h1>Миний Ертөнц</h1>
  <p class="muted">Хувийн орон зай. Үргэлжлүүлэхийн тулд нэвтэрнэ үү.</p>
  ${mode==='cfg'?`<p class="muted" style="font-size:12px">Supabase төслийнхөө <b>Project URL</b> ба <b>anon / publishable key</b>-ийг оруулна. Энэ төхөөрөмж дээр нэг л удаа.</p>
   <input class="in" id="gU" placeholder="https://xxxx.supabase.co" value="${esc(c.url||'')}" autocomplete="off">
   <input class="in" id="gK" placeholder="anon key" value="${esc(c.key||'')}" autocomplete="off">
   <button class="btn red" data-gate="cfg">Үргэлжлүүлэх</button>`
  :`<input class="in" id="gE" type="text" placeholder="Нэвтрэх нэр" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false">
   <input class="in" id="gP" type="password" placeholder="Нууц үг" autocomplete="current-password">
   <button class="btn red" data-gate="in">Нэвтрэх</button>`}
  ${msg?`<p class="gate-err">${esc(msg)}</p>`:''}
  ${mode!=='cfg'&&!c.fixed?`<button class="gate-link" data-gate="reset">Supabase холболтыг солих</button>`:''}
  <a class="gate-link" href="../">← Портфолио руу буцах</a>
 </div>`;
 document.body.classList.add('locked');
 setTimeout(()=>{const i=$('#gate input');i&&i.focus()},50);
}
function gateOpen(){document.body.classList.remove('locked');$('#gate').innerHTML='';const f=gateDone;gateDone=null;f&&f()}
function gateInit(){
 if(HOSTED)return Promise.resolve();
 return new Promise(async res=>{
  gateDone=res;
  try{
   /* Офлайн бөгөөд энэ төхөөрөмж дээр өмнө нь нэвтэрсэн бол шууд нээнэ (PWA) */
   if(!navigator.onLine&&lsG('az_sb_auth')){try{await gateClient();const {data}=await sb.auth.getSession();if(data&&data.session)sbUser=data.session.user}catch(e){}gateOpen();return}
   if(!await gateClient()){gateShow('cfg');return}
   const {data}=await sb.auth.getSession();
   if(data&&data.session){sbUser=data.session.user;gateOpen();return}
   gateShow('in');
  }catch(e){
   /* Сан ачаалагдаагүй / сүлжээгүй: өмнө нь энэ төхөөрөмж дээр нэвтэрсэн бол офлайн нээнэ */
   if(!navigator.onLine&&lsG('az_sb_auth')){gateOpen();return}
   gateShow(sbCfg().url?'in':'cfg','Холбогдож чадсангүй. Интернэтээ шалгаад дахин оролдоно уу.');
  }
 });
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-gate]');if(!b)return;const k=b.dataset.gate;
 if(k==='cfg'){const u=($('#gU').value||'').trim(),key=($('#gK').value||'').trim();
  if(!/^https:\/\/.+/.test(u)||key.length<20){gateShow('cfg','URL эсвэл key буруу байна');return}
  lsS('az_sb',JSON.stringify({url:u,key}));sb=null;
  try{await gateClient();gateShow('in')}catch(err){sb=null;gateShow('cfg','Холбогдож чадсангүй')}}
 else if(k==='in'){const nm=($('#gE').value||'').trim(),pw=$('#gP').value||'';
  if(!nm||!pw){gateShow('in','Нэвтрэх нэр, нууц үгээ бичнэ үү');return}
  const em=loginEmail(nm);
  b.disabled=true;b.textContent='Нэвтэрч байна…';
  try{const {data,error}=await sb.auth.signInWithPassword({email:em,password:pw});
   if(error){gateShow('in',/confirm/i.test(error.message)?'Бүртгэл баталгаажаагүй байна (Auto Confirm)':'Нэвтрэх нэр эсвэл нууц үг буруу');return}
   sbUser=data.user;gateOpen();
  }catch(err){gateShow('in','Холбогдож чадсангүй. Интернэтээ шалгана уу.')}}
 else if(k==='reset'){lsS('az_sb',null);sb=null;gateShow('cfg')}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest&&e.target.closest('#gate')&&e.target.tagName==='INPUT'){const b=$('#gate [data-gate="cfg"],#gate [data-gate="in"]');b&&b.click()}});

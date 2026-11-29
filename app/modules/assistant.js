/* AZATH0TH · Миний Ертөнц — AI туслах, сануулга (Web Push), PWA
   AI: «Өнгөрсөн сард юунд хамгийн их мөнгө зарсан бэ?» гэх мэт асуултад таны өгөгдлөөс монголоор хариулна.
       Claude API түлхүүр зөвхөн Supabase Edge Function «ai-ask»-д (secret) байна.
   Сануулга: Supabase Edge Function «push» + pg_cron 15 минут тутам. iPhone дээр iOS 16.4+ ба нүүр дэлгэцэд нэмсэн үед ажиллана. */
const AI_EX=['Өнгөрсөн сард юунд хамгийн их мөнгө зарсан бэ?','Солонгос хэл маань хэр ахисан бэ?',`${new Date().getFullYear()} оны 3-р сард юу хийж байсан бэ?`,'Энэ сард хэдэн км гүйсэн бэ?'];
let aiBusy=false;
function aiModal(q){
 $('#md').innerHTML=`<h3>✦ AI туслах</h3><div class="row" style="gap:6px"><input class="in" id="aiQ" value="${esc(q||'')}" placeholder="Өөрийн өгөгдлөөсөө асуу…" style="flex:1"><button class="btn red" id="aiGo">Асуух</button></div>
  <div class="chips" style="margin:10px 0">${AI_EX.map(x=>`<button class="chip" data-aiex="${esc(x)}">${esc(x)}</button>`).join('')}</div>
  <div id="aiOut" class="md-view ai-out"></div><div class="acts"><span class="sp"></span><button class="btn" id="aiX">Хаах</button></div>`;
 $('#ov').classList.add('show');$('#aiX').onclick=closeModal;
 const go=()=>aiAsk(($('#aiQ').value||'').trim());$('#aiGo').onclick=go;$('#aiQ').onkeydown=e=>{if(e.key==='Enter')go()};
 $('#md').querySelectorAll('[data-aiex]').forEach(b=>b.onclick=()=>{$('#aiQ').value=b.dataset.aiex;go()});
 if(q)go();else setTimeout(()=>$('#aiQ').focus(),40);
}
async function aiAsk(q){if(!q||aiBusy)return;const out=$('#aiOut');if(!out)return;aiBusy=true;out.innerHTML='<p class="muted ai-wait">✦ Өгөгдлөө уншиж байна…</p>';
 if(typeof sbPush==='function')try{await sbPush()}catch(e){}
 try{const d=await aiCall({q,today:TODAY()});out.innerHTML=md(d.text||'—',null)}
 catch(e){out.innerHTML=`<p class="gate-err">${esc(aiErr(e&&e.code)||'Алдаа гарлаа')}</p>`}
 aiBusy=false}
function aiCardHTML(){if(HOSTED)return '';
 return `<div class="pn studs full ai-card"><h3><span class="g">✦</span>AI туслах<span class="sp"></span><small class="muted">Таны өгөгдлөөс хариулна</small></h3>
  <div class="row" style="gap:6px"><input class="in" id="aiHome" placeholder="Жишээ нь: ${esc(AI_EX[0])}" style="flex:1"><button class="btn red" data-a="aiOpen">Асуух</button></div>
  <div class="chips" style="margin-top:8px">${AI_EX.slice(0,3).map(x=>`<button class="chip" data-a="aiOpen" data-id="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>`}
const _vHomeAi=V.home;
V.home=()=>{const h=_vHomeAi(),k='<div class="pn studs full mo-otd">',i=h.indexOf(k);const c=aiCardHTML();return !c?h:i<0?h+c:h.slice(0,i)+c+h.slice(i)};
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='aiHome'){const v=e.target.value.trim();if(v)aiModal(v)}});
const _CMDS_ai=CMDS;CMDS=()=>[{g:'✦',l:'AI туслахаас асуух',f:()=>aiModal('')},..._CMDS_ai()];

/* ---------- Сануулга ---------- */
const REM_DEF={moment:true,mt:'21:00',workout:false,wt:'07:30',wd:[1,3,5],daily:true,dt:'09:00',capsule:true,otd:true,bday:true};
const remP=()=>({...REM_DEF,...(S.rem||{})});
const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let pushState='?';
async function pushStatus(){try{if(!('serviceWorker' in navigator)||!('PushManager' in window)){pushState='na';return}const reg=await navigator.serviceWorker.getRegistration();const sub=reg&&await reg.pushManager.getSubscription();pushState=sub&&Notification.permission==='granted'?'on':'off'}catch(e){pushState='off'}}
function urlB64(b){const p='='.repeat((4-b.length%4)%4);const s=atob((b+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(s,c=>c.charCodeAt(0))}
let remT=null;
function remSync(){clearTimeout(remT);remT=setTimeout(async()=>{if(!sb||!sbUser)return;try{await sb.from('reminders').upsert({user_id:sbUser.id,tz:Intl.DateTimeFormat().resolvedOptions().timeZone||'Asia/Seoul',prefs:remP(),updated_at:new Date().toISOString()})}catch(e){}},800)}
async function pushEnable(){
 if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window)){toast(isIOS&&!isStandalone()?'iPhone дээр эхлээд Safari → Хуваалцах → «Нүүр дэлгэцэд нэмэх» хийгээд тэндээс нээнэ үү':'Энэ хөтөч мэдэгдэл дэмжихгүй');return}
 if(!sb||!sbUser){toast('Эхлээд нэвтэрнэ үү');return}
 const perm=await Notification.requestPermission();if(perm!=='granted'){toast('Мэдэгдлийн зөвшөөрөл өгөөгүй байна');return}
 try{const reg=await navigator.serviceWorker.ready;const {data,error}=await sb.functions.invoke('push',{method:'GET'});if(error||!data||!data.publicKey)throw 0;
  let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlB64(data.publicKey)});
  const j=sub.toJSON();const r=await sb.from('push_subs').upsert({endpoint:j.endpoint,user_id:sbUser.id,p256dh:j.keys.p256dh,auth:j.keys.auth});if(r.error)throw r.error;
  remSync();pushState='on';route();toast('🔔 Сануулга асаалттай')}catch(e){toast('Сануулгыг асааж чадсангүй')}}
async function pushDisable(){try{const reg=await navigator.serviceWorker.getRegistration();const sub=reg&&await reg.pushManager.getSubscription();if(sub){const ep=sub.endpoint;await sub.unsubscribe();if(sb)await sb.from('push_subs').delete().eq('endpoint',ep)}}catch(e){}pushState='off';route();toast('Сануулга унтарлаа')}
function remPanel(){if(HOSTED)return '';const p=remP();
 const tog=(k,l,s)=>`<div class="sw"><div>${l}${s?`<small>${s}</small>`:''}</div><input type="checkbox" class="tog" data-ch="remT" data-id="${k}" ${p[k]?'checked':''}></div>`;
 const tm=(k)=>`<input class="in" type="time" data-ch="remTm" data-id="${k}" value="${esc(p[k])}" style="width:auto;padding:6px 8px">`;
 return `<div class="pn studs"><h3><span class="g">🔔</span>Сануулга</h3>
  ${isIOS&&!isStandalone()?`<p class="muted" style="font-size:12px;margin-top:0">📱 iPhone дээр сануулга авахын тулд: Safari → <b>Хуваалцах ⬆</b> → <b>«Нүүр дэлгэцэд нэмэх»</b>, дараа нь нүүр дэлгэц дээрх AZATH0TH дүрсээр нээгээд энд асаана (iOS 16.4+).</p>`:''}
  <div class="sw"><div>Энэ төхөөрөмж<small>${pushState==='on'?'Мэдэгдэл ирнэ':pushState==='na'?'Энэ хөтөч дэмжихгүй':'Унтраалттай'}</small></div>${pushState==='on'?`<button class="btn sm" data-a="pushOff">Унтраах</button>`:`<button class="btn sm red" data-a="pushOn">🔔 Асаах</button>`}</div>
  <div class="orn">✦</div>
  ${tog('moment','☾ Өдрийн мөч','Өнөөдөр мөч үлдээгээгүй бол')}<div class="row rm-row">Цаг ${tm('mt')}</div>
  ${tog('workout','⚔ Дасгалын өдөр','Сонгосон гарагт дасгал бүртгээгүй бол')}<div class="row rm-row">Цаг ${tm('wt')}<span class="sp"></span>${['Ня','Да','Мя','Лх','Пү','Ба','Бя'].map((d,i)=>`<button class="chip ${p.wd.includes(i)?'on':''}" data-a="remWd" data-id="${i}">${d}</button>`).join('')}</div>
  ${tog('daily','✦ Өглөөний мэдэгдэл','Капсул нээгдэх, Энэ өдөр, Төрсөн өдөр')}<div class="row rm-row">Цаг ${tm('dt')}</div>
  <div class="rm-sub">${tog('capsule','✉ Капсул нээгдлээ','')}${tog('otd','⟲ Энэ өдрийн дурсамж','')}${tog('bday','🎂 Төрсөн өдөр','')}</div>
  ${pushState==='on'?`<button class="btn" data-a="pushTest" style="margin-top:8px">Туршилтын мэдэгдэл илгээх</button>`:''}
  <p class="muted" style="font-size:11.5px;margin:10px 0 0">Сануулга 15 минутын нарийвчлалтай ирнэ. Цагийн бүс: ${esc(Intl.DateTimeFormat().resolvedOptions().timeZone||'')}</p></div>`}
const _vSysRem=V.system;
V.system=()=>{const h=_vSysRem(),k='<div class="pn studs"><h3><span class="g">⌘</span>Товчлол</h3>',i=h.indexOf(k);const r=remPanel();return i<0?h+r:h.slice(0,i)+r+h.slice(i)};
Object.assign(A,{
 aiOpen:q=>{const v=q||(($('#aiHome')||{}).value||'').trim();aiModal(v)},
 pushOn:()=>pushEnable(),pushOff:()=>pushDisable(),
 pushTest:async()=>{try{const {data,error}=await sb.functions.invoke('push',{body:{action:'test'}});if(error)throw error;toast(data&&data.sent?'Илгээлээ — хэдэн секундэд ирнэ':'Энэ төхөөрөмж бүртгэгдээгүй байна')}catch(e){toast('Илгээж чадсангүй')}},
 remT:(k,el)=>{S.rem={...remP(),[k]:el.checked};save();remSync()},
 remTm:(k,el)=>{if(!/^\d{2}:\d{2}$/.test(el.value))return;S.rem={...remP(),[k]:el.value};save();remSync()},
 remWd:i=>{const p=remP(),s=new Set(p.wd);s.has(+i)?s.delete(+i):s.add(+i);S.rem={...p,wd:[...s].sort()};save();remSync();route()},
});

/* ---------- PWA: service worker ---------- */
if('serviceWorker' in navigator&&location.protocol==='https:'){
 navigator.serviceWorker.register(new URL('../sw.js',document.baseURI).href,{scope:new URL('../',document.baseURI).href}).then(()=>pushStatus().then(()=>{if(cur()==='system'&&!typing()&&!modalOpen())route()})).catch(()=>{pushState='na'});
}else pushState='na';

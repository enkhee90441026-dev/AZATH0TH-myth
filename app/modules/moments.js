/* AZATH0TH · Миний Ертөнц — Дурсамжийн альбом («мөч»)
   Тэмдэглэл бүр (S.journal) одоо «мөч» болно: олон зураг, дуу бичлэг, богино видео, газар, цаг агаар, сэтгэл санаа,
   дуу (Spotify/YouTube), шошго, цуглуулга. Нууц үгээр түгжихэд бичвэр болон бүх мэдээлэл төхөөрөмж дээрээ
   AES-GCM-ээр шифрлэгдэнэ. Харагдац: Альбом · Хуанли · Timeline · Газрын зураг · Цуглуулга · Жагсаалт. */
Object.assign(ui,{jView:'album',moCol:'',moKeys:{},moSeal:{},moRec:null});
const MO_SECRET=['t','body','photos','audio','video','place','geo','weather','music','cols','people','pub','pubCover','pubCoverOf'];
const MO_VIEWS=[['album','▦ Альбом'],['cal','☷ Хуанли'],['time','⟟ Timeline'],['map','⌖ Газрын зураг'],['cols','❖ Цуглуулга'],['list','☰ Жагсаалт']];
const WMO=c=>c==null?null:c===0?['☀','Цэлмэг']:c<=2?['🌤','Багавтар үүлтэй']:c===3?['☁','Үүлэрхэг']:c<=48?['🌫','Манантай']:c<=57?['🌦','Шиврээ']:c<=67?['🌧','Бороотой']:c<=77?['🌨','Цастай']:c<=82?['🌧','Аадар']:c<=86?['🌨','Цасан шуурга']:['⛈','Аянгатай'];
const moOpen=J=>!J.locked||!!J.__open;
const moPhotos=J=>moOpen(J)&&Array.isArray(J.photos)?J.photos:[];
const moCols=J=>moOpen(J)&&Array.isArray(J.cols)?J.cols:[];
const moTitle=J=>J.locked&&!J.__open?'🔒 Түгжээтэй мөч':(J.t||fmtD(J.date));
const moAll=()=>[...S.journal].sort((a,b)=>b.date.localeCompare(a.date));
function moCur(){const J=jCur();if(J)jCommit();return J}
function moMedia(J){return [...moPhotos(J).flatMap(p=>[p.p,p.t]),J.audio&&J.audio.p,J.video&&J.video.p].filter(Boolean)}
function musicEmbed(u){u=String(u||'');let m=u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/|music\.youtube\.com\/watch\?(?:.*&)?v=)([\w-]{11})/);
 if(m)return {k:'yt',id:m[1],src:'https://www.youtube-nocookie.com/embed/'+m[1]};
 m=u.match(/open\.spotify\.com\/(?:intl-[\w-]+\/)?(track|album|playlist|episode)\/([A-Za-z0-9]+)/);if(m)return {k:'sp',id:m[2],src:`https://open.spotify.com/embed/${m[1]}/${m[2]}`};return null}

/* ---------- Түгжээ (шифрлэлт) ---------- */
function moSealed(J){return {id:J.id,date:J.date,mood:J.mood,pin:!!J.pin,locked:true,lock:J.lock,t:'🔒 Түгжээтэй мөч',body:''}}
function moPick(J){const o={};MO_SECRET.forEach(k=>{if(J[k]!==undefined)o[k]=J[k]});return o}
function moStrip(J){MO_SECRET.forEach(k=>delete J[k]);J.t='🔒 Түгжээтэй мөч';J.body=''}
function moMarkOpen(J){Object.defineProperty(J,'__open',{value:true,configurable:true,writable:true,enumerable:false});
 Object.defineProperty(J,'toJSON',{value:function(){return moSealed(this)},configurable:true,writable:true,enumerable:false})}
function moMarkClosed(J){delete J.__open;delete J.toJSON;delete ui.moKeys[J.id];delete ui.moSeal[J.id]}
let moSealT=null;
/* Нээлттэй түгжээтэй мөч засагдвал шифрлэгдсэн хуулбарыг шинэчилнэ (хадгалагдах нь үргэлж шифрлэгдсэн хувилбар) */
function moAfterSave(){clearTimeout(moSealT);moSealT=setTimeout(async()=>{let ch=false;
 for(const J of S.journal){if(!J.__open)continue;const k=ui.moKeys[J.id];if(!k)continue;const plain=moPick(J),h=JSON.stringify(plain);
  if(h!==ui.moSeal[J.id]){J.lock=await sealWith(k.key,k.salt,plain);ui.moSeal[J.id]=h;ch=true}}
 if(ch)save()},400)}
async function moLock(J,pw){const salt=crypto.getRandomValues(new Uint8Array(16)),key=await deriveKey(pw,salt);
 J.pub=false;const plain=moPick(J);J.lock=await sealWith(key,salt,plain);J.locked=true;moMarkClosed(J);moStrip(J)}
async function moUnlock(J,pw){const salt=b64d(J.lock.salt),key=await deriveKey(pw,salt);const plain=await openWith(key,J.lock);
 Object.assign(J,plain);moMarkOpen(J);ui.moKeys[J.id]={key,salt};ui.moSeal[J.id]=JSON.stringify(moPick(J))}
async function moRelock(J){const k=ui.moKeys[J.id];if(k){J.lock=await sealWith(k.key,k.salt,moPick(J))}moMarkClosed(J);moStrip(J)}

/* ---------- Мөчийн дэлгэрэнгүй (засварлагчийн доор) ---------- */
function waveHTML(a,id){const pk=a.peaks&&a.peaks.length?a.peaks:Array(48).fill(.35);const n=pk.length,w=4;
 return `<div class="wave" data-wid="${id}"><button class="ib" data-a="moPlay" data-id="${id}" title="Тоглуулах">▶</button>
  <svg viewBox="0 0 ${n*w} 40" preserveAspectRatio="none">${pk.map((v,i)=>`<rect x="${i*w+.6}" y="${20-Math.max(1.5,v*18)}" width="${w-1.2}" height="${Math.max(3,v*36)}" rx="1"/>`).join('')}</svg>
  <span class="lbl">${Math.round(a.dur||0)}с</span><audio data-mp="${esc(a.p)}" preload="metadata"></audio></div>`}
function moPanel(J){
 if(J.locked&&!J.__open)return '';
 const ph=moPhotos(J),wx=J.weather&&WMO(J.weather.c),emb=musicEmbed(J.music),cols=[...new Set(S.journal.flatMap(moCols))];const rec=ui.moRec&&ui.moRec.id===J.id;
 return `<div class="pn studs mo-ed"><h3><span class="g">✦</span>Мөчийн дэлгэрэнгүй</h3>
  <div class="lbl" style="margin-bottom:6px">📷 Зураг · ${ph.length}</div>
  <div class="mo-ph">${ph.map((p,i)=>`<div class="mo-th"><img data-mp="${esc(p.t||p.p)}" alt="" data-a="moView" data-id="${J.id}|${i}"><button class="ib" data-a="moPhDel" data-id="${i}" title="Устгах">✕</button></div>`).join('')}
   <label class="mo-add"><input type="file" id="moImg" accept="image/*" multiple hidden><span>＋</span><small>Зураг</small></label></div>
  <div class="mo-row">
   <div><div class="lbl" style="margin-bottom:6px">🎙 Дуу бичлэг</div>
    ${J.audio?`${waveHTML(J.audio,J.id)}<button class="btn sm ghost" data-a="moAudDel" style="margin-top:6px">Устгах</button>`
    :rec?`<div class="mo-rec"><i></i><b id="moRecT">0:00</b><button class="btn sm red" data-a="moRecStop">■ Зогсоох</button></div>`
    :`<button class="btn" data-a="moRec">🎙 Бичиж эхлэх</button>`}</div>
   <div><div class="lbl" style="margin-bottom:6px">🎬 Богино видео (30с хүртэл)</div>
    ${J.video?`<video data-mp="${esc(J.video.p)}" controls playsinline preload="metadata" class="mo-vid"></video><button class="btn sm ghost" data-a="moVidDel" style="margin-top:6px">Устгах</button>`
    :`<label class="btn"><input type="file" id="moVid" accept="video/*" hidden>🎬 Видео сонгох</label>`}</div>
  </div>
  <div class="mo-row">
   <div><div class="lbl" style="margin-bottom:6px">📍 Газар</div><div class="row" style="gap:6px"><input class="in" data-mf="place" value="${esc(J.place||'')}" placeholder="Жишээ: Сөүл, Анам"><button class="ib" data-a="moGps" title="GPS-ээр тодорхойлох">⌖</button></div>
    ${J.geo?`<small class="muted">${(+J.geo.lat).toFixed(3)}, ${(+J.geo.lon).toFixed(3)}</small>`:''}</div>
   <div><div class="lbl" style="margin-bottom:6px">☁ Цаг агаар</div>
    <div class="row" style="gap:6px">${wx?`<span class="tag hot" style="font-size:12px">${wx[0]} ${wx[1]}${J.weather.max!=null?` · ${Math.round(J.weather.min)}…${Math.round(J.weather.max)}°C`:''}</span>`:'<span class="muted" style="font-size:12px">Газар оруулсны дараа автоматаар</span>'}<button class="ib" data-a="moWx" title="Дахин татах">↻</button></div></div>
  </div>
  <div class="mo-row">
   <div><div class="lbl" style="margin-bottom:6px">🎵 Тэр үед сонсож байсан дуу</div><input class="in" data-mf="music" value="${esc(J.music||'')}" placeholder="Spotify эсвэл YouTube холбоос"></div>
   <div><div class="lbl" style="margin-bottom:6px">📚 Цуглуулга</div><input class="in" data-mf="cols" list="moColL" value="${esc(moCols(J).join(', '))}" placeholder="Жишээ: Солонгос дахь анхны жил, 2026 өвөл"><datalist id="moColL">${cols.map(c=>`<option value="${esc(c)}">`).join('')}</datalist></div>
  </div>
  <div class="mo-row"><div><div class="lbl" style="margin-bottom:6px">👥 Хүмүүс</div><input class="in" data-mf="people" list="moPplL" value="${esc((J.people||[]).map(id=>(typeof pFind==='function'&&pFind(id)||{}).name).filter(Boolean).join(', '))}" placeholder="Нэрсийг таслалаар"><datalist id="moPplL">${(S.people||[]).map(p=>`<option value="${esc(p.name)}">`).join('')}</datalist></div><div></div></div>
  ${emb?`<iframe class="mo-emb ${emb.k}" src="${emb.src}" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe>`:''}
  <p class="muted" style="font-size:11.5px;margin:10px 0 0">🏷 Шошгыг бичвэр дотроо <b>#шошго</b> гэж бичнэ.</p>
  <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px">
   ${J.__open?`<button class="btn" data-a="moRelock">🔒 Дахин түгжих</button><button class="btn ghost" data-a="moUnlockRm">Түгжээг авах</button>`:`<button class="btn" data-a="moLockAsk">🔒 Нууц үгээр түгжих</button>${typeof pubBtn==='function'&&!HOSTED?pubBtn('moment',J):''}`}
  </div></div>`;
}
function moLockedHTML(J){return `<div class="pn studs mo-lockv"><div class="mo-lk">🔒</div><h3>Түгжээтэй мөч</h3><p class="muted">${esc(fmtD(J.date))}</p>
 <div class="row" style="gap:6px;max-width:340px;margin:12px auto 0"><input class="in" id="moPw" type="password" placeholder="Нууц үг" autocomplete="off"><button class="btn red" data-a="moUnlockDo">Нээх</button></div>
 <p class="muted" style="font-size:11.5px;margin-top:12px">Нууц үг зөвхөн таны толгойд. Мартвал энэ мөчийг хэн ч (та ч) нээж чадахгүй.</p>
 <button class="btn sm" data-a="jBack" style="margin-top:8px">← Буцах</button></div>`}

/* ---------- Харагдацууд ---------- */
function moTile(J){const ph=moPhotos(J),mo=MOODS[J.mood]||MOODS.calm,lk=J.locked&&!J.__open;const [y,m,d]=J.date.split('-');
 return `<div class="mo-tile ${ph.length?'':'txt'} ${lk?'lk':''}" data-a="jOpen" data-id="${J.id}" style="--mc:${MOODC[J.mood]||'#888'}">
  ${ph.length?`<img data-mp="${esc(ph[0].t||ph[0].p)}" alt="" loading="lazy">`:lk?'<div class="mo-tbig">🔒</div>':`<p>${esc((J.body||'').replace(/[#*>\[\]=`-]/g,'').trim().slice(0,140))}</p>`}
  <div class="mo-cap"><b>${esc(moTitle(J))}</b><small>${+d}/${+m}/${y} · ${mo[0]}${!lk&&J.audio?' · 🎙':''}${!lk&&J.video?' · 🎬':''}${!lk&&J.place?' · 📍':''}</small></div>
  ${ph.length>1?`<span class="mo-n">▦ ${ph.length}</span>`:''}</div>`}
function vAlbum(){const c=ui.moCol;const L=moAll().filter(J=>!c||moCols(J).includes(c));
 return (c?`<div class="row" style="margin-bottom:12px;gap:8px"><span class="tag hot">❖ ${esc(c)}</span><button class="btn sm" data-a="moColF" data-id="">✕ Шүүлтүүр арилгах</button></div>`:'')+
 (L.length?`<div class="mo-grid">${L.map(moTile).join('')}</div>`:`<div class="empty">Одоогоор мөч алга. «+ Шинэ мөч» дарж эхлээрэй.</div>`)}
function vCal(){const base=ui.jCal?new Date(ui.jCal+'-01T12:00'):new Date();const y=base.getFullYear(),m=base.getMonth();
 const first=new Date(y,m,1),start=(first.getDay()+6)%7,days=new Date(y,m+1,0).getDate(),T=dkey();const byD={};S.journal.forEach(J=>(byD[J.date]=byD[J.date]||[]).push(J));
 let cells='';for(let i=0;i<start;i++)cells+='<span></span>';
 for(let d=1;d<=days;d++){const k=dkey(new Date(y,m,d)),L=byD[k]||[],ph=L.flatMap(moPhotos)[0];
  cells+=`<button class="mo-cd ${k===T?'t':''} ${L.length?'has':''}" data-a="jDay" data-id="${k}" style="${L[0]?`--mc:${MOODC[L[0].mood]||'#888'}`:''}">${ph?`<div class="mo-cbg" data-mp="${esc(ph.t||ph.p)}"></div>`:''}<b>${d}</b>${L.length>1?`<i>${L.length}</i>`:''}</button>`}
 return `<div class="pn"><div class="row" style="justify-content:space-between;margin-bottom:10px"><button class="ib" data-a="jCal" data-id="-1">‹</button><b style="font:700 20px var(--serif)">${y} оны ${m+1}-р сар</b><button class="ib" data-a="jCal" data-id="1">›</button></div>
  <div class="mo-cal">${['Да','Мя','Лх','Пү','Ба','Бя','Ня'].map(x=>`<small>${x}</small>`).join('')}${cells}</div>
  <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn sm" data-a="moCine" data-id="${y}-${String(m+1).padStart(2,'0')}">🎬 Энэ сарын кино</button></div></div>`}
function vTime(){const L=moAll();if(!L.length)return '<div class="empty">Одоогоор мөч алга.</div>';let out='',py='',pm='';
 for(const J of L){const [y,m]=J.date.split('-');if(y!==py){out+=`<div class="mo-yr">${y}</div>`;py=y;pm=''}if(m!==pm){out+=`<div class="mo-mo">${+m}-р сар</div>`;pm=m}
  const ph=moPhotos(J)[0],wx=moOpen(J)&&J.weather&&WMO(J.weather.c);
  out+=`<div class="mo-tl" data-a="jOpen" data-id="${J.id}" style="--mc:${MOODC[J.mood]||'#888'}">${ph?`<img data-mp="${esc(ph.t||ph.p)}" alt="">`:`<div class="mo-tl0">${J.locked&&!J.__open?'🔒':(MOODS[J.mood]||MOODS.calm)[0]}</div>`}
   <div><b>${esc(moTitle(J))}</b><small>${esc(fmtD(J.date))}${moOpen(J)&&J.place?' · 📍 '+esc(J.place):''}${wx?' · '+wx[0]:''}</small></div></div>`}
 return `<div class="pn mo-time">${out}</div>`}
function vMap(){const n=S.journal.filter(J=>moOpen(J)&&J.geo).length;
 return `<div class="pn"><div id="mmap"></div><p class="muted" style="font-size:12px;margin:8px 0 0">${n?n+' мөч газрын зураг дээр':'Газар нь тодорхой мөч алга. Мөч дээр 📍 газар эсвэл ⌖ GPS нэмээрэй.'} · © OpenStreetMap</p></div>`}
function vCols(){const m={};S.journal.forEach(J=>moCols(J).forEach(c=>(m[c]=m[c]||[]).push(J)));const E=Object.entries(m).sort((a,b)=>b[1].length-a[1].length);
 if(!E.length)return '<div class="empty">Цуглуулга алга. Мөч дээр «📚 Цуглуулга» талбарт нэр бичээд үүсгэнэ.</div>';
 return `<div class="mo-grid">${E.map(([c,L])=>{const ph=L.flatMap(moPhotos)[0];return `<div class="mo-tile ${ph?'':'txt'}" data-a="moColF" data-id="${esc(c)}">${ph?`<img data-mp="${esc(ph.t||ph.p)}" alt="">`:'<div class="mo-tbig">❖</div>'}<div class="mo-cap"><b>${esc(c)}</b><small>${L.length} мөч</small></div></div>`}).join('')}</div>`}

const _vJournalBase=V.journal;
V.journal=()=>{
 const J=jCur();
 if(J){if(J.locked&&!J.__open)return head('journal','Дурсамжийн өрөө','Дурсамж','')+moLockedHTML(J);
  const h=_vJournalBase();return h.replace(/<\/div><\/div>$/,moPanel(J)+'</div></div>')}
 const v=ui.jView||'album';if(v==='list'){const h=_vJournalBase(),i=h.indexOf('<div class="jgrid">');return i<0?moBar()+h:h.slice(0,i)+moBar()+h.slice(i)}
 const body=v==='cal'?vCal():v==='time'?vTime():v==='map'?vMap():v==='cols'?vCols():vAlbum();
 return head('journal','Дурсамжийн өрөө','Дурсамж','Зураг, дуу, видео, газар, цаг агаар, сэтгэл санаагаараа баялаг мөчүүд. Хэдэн жилийн дараа үнэ цэнтэй.',`<button class="btn red" data-a="newJournal">+ Шинэ мөч</button>`)+moBar()+body};
function moBar(){const v=ui.jView||'album';return `<div class="row mo-bar"><div class="chips">${MO_VIEWS.map(([k,l])=>`<button class="chip ${v===k?'on':''}" data-a="moView2" data-id="${k}">${l}</button>`).join('')}</div><span class="sp"></span><button class="btn sm" data-a="moRand">🎲 Санамсаргүй</button><button class="btn sm" data-a="moCine" data-id="">🎬 Кино горим</button></div>`}

/* ---------- Газрын зураг (Leaflet + OpenStreetMap, vendor/leaflet) ---------- */
let leafP=null;
function leafLoad(){if(window.L&&L.map)return Promise.resolve();if(leafP)return leafP;
 leafP=new Promise((res,rej)=>{const c=document.createElement('link');c.rel='stylesheet';c.href=new URL('../vendor/leaflet/leaflet.css',document.baseURI).href;document.head.appendChild(c);
  const s=document.createElement('script');s.src=new URL('../vendor/leaflet/leaflet.js',document.baseURI).href;s.onload=res;s.onerror=rej;document.head.appendChild(s)});return leafP}
async function moMapInit(el){try{await leafLoad()}catch(e){el.innerHTML='<div class="empty">Газрын зургийг ачаалж чадсангүй</div>';return}
 if(el._leaflet_id)return;const pts=S.journal.filter(J=>moOpen(J)&&J.geo);
 const map=L.map(el,{zoomControl:true,attributionControl:true});L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
 const icon=L.divIcon({className:'mo-pin',html:'<i></i>',iconSize:[18,18],iconAnchor:[9,9]});
 const ll=pts.map(J=>{const mk=L.marker([+J.geo.lat,+J.geo.lon],{icon}).addTo(map);const ph=moPhotos(J)[0];
  mk.bindPopup(`<div class="mo-pop" data-a="jOpen" data-id="${J.id}">${ph?`<img data-mp="${esc(ph.t||ph.p)}" alt="">`:''}<b>${esc(moTitle(J))}</b><small>${esc(fmtD(J.date))}${J.place?' · '+esc(J.place):''}</small></div>`);return [+J.geo.lat,+J.geo.lon]});
 if(ll.length)map.fitBounds(ll,{padding:[30,30],maxZoom:13});else map.setView([37.5665,126.978],4);
 map.on('popupopen',()=>hydrate());setTimeout(()=>map.invalidateSize(),60)}
new MutationObserver(()=>{const el=document.getElementById('mmap');if(el&&!el._leaflet_id&&!el.dataset.init){el.dataset.init='1';moMapInit(el)}}).observe(document.body,{childList:true,subtree:true});

/* ---------- Газар, цаг агаар (Open-Meteo, OpenStreetMap Nominatim) ---------- */
async function moGeocode(q){try{const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&format=json&language=en&name='+encodeURIComponent(q));const d=await r.json();const x=d.results&&d.results[0];return x?{lat:x.latitude,lon:x.longitude}:null}catch(e){return null}}
async function moReverse(lat,lon){try{const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=14&accept-language=mn,en&lat=${lat}&lon=${lon}`);const d=await r.json();const a=d.address||{};
 return [a.suburb||a.neighbourhood||a.village||a.town,a.city||a.county||a.state,a.country].filter(Boolean).filter((v,i,s)=>s.indexOf(v)===i).slice(0,3).join(', ')||d.display_name||''}catch(e){return ''}}
async function moWeather(J){if(!J.geo||!J.date)return;const T=dkey(),old=(new Date(T)-new Date(J.date))/864e5>80;
 if(J.date>T)return;const base=old?'https://archive-api.open-meteo.com/v1/archive':'https://api.open-meteo.com/v1/forecast';
 try{const r=await fetch(`${base}?latitude=${J.geo.lat}&longitude=${J.geo.lon}&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&start_date=${J.date}&end_date=${J.date}`);const d=await r.json();
  if(d.daily&&d.daily.weather_code&&d.daily.weather_code[0]!=null){J.weather={c:d.daily.weather_code[0],max:d.daily.temperature_2m_max[0],min:d.daily.temperature_2m_min[0]};return true}}catch(e){}return false}

/* ---------- Дуу бичлэг (MediaRecorder) ---------- */
async function moPeaks(blob,n=48){try{const ac=new (window.AudioContext||window.webkitAudioContext)();const buf=await ac.decodeAudioData(await blob.arrayBuffer());const ch=buf.getChannelData(0),step=Math.floor(ch.length/n)||1,out=[];
 for(let i=0;i<n;i++){let mx=0;for(let j=i*step;j<(i+1)*step&&j<ch.length;j+=16)mx=Math.max(mx,Math.abs(ch[j]));out.push(mx)}const top=Math.max(...out)||1;ac.close&&ac.close();return {peaks:out.map(v=>+(v/top).toFixed(2)),dur:buf.duration}}catch(e){return {peaks:[],dur:0}}}
async function moRecStart(J){if(!navigator.mediaDevices||!window.MediaRecorder){toast('Энэ хөтөч дуу бичихийг дэмжихгүй');return}
 let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){toast('Микрофоны зөвшөөрөл өгөөгүй байна');return}
 const mime=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
 const rec=new MediaRecorder(st,mime?{mimeType:mime}:{}),chunks=[],t0=Date.now();rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
 rec.onstop=async()=>{st.getTracks().forEach(t=>t.stop());clearInterval(ui.moRec&&ui.moRec.tick);ui.moRec=null;const type=rec.mimeType||mime||'audio/webm',blob=new Blob(chunks,{type});
  if(!blob.size){route();return}const ext=/mp4/.test(type)?'m4a':'webm',p=`m/${J.id}/${uid()}.${ext}`;await mediaPut(p,blob);const {peaks,dur}=await moPeaks(blob);
  J.audio={p,dur:dur||(Date.now()-t0)/1000,peaks,type};save();route();toast('Дуу бичлэг хадгалагдлаа')};
 rec.start(250);ui.moRec={id:J.id,rec,t0,tick:setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000),e=$('#moRecT');if(e)e.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(s>=600)rec.stop()},500)};route()}

/* ---------- Кино горим (сарын слайдшоу) ---------- */
function moCine(ym){const L=S.journal.filter(J=>moOpen(J)&&(!ym||J.date.slice(0,7)===ym)).sort((a,b)=>a.date.localeCompare(b.date));
 const slides=L.flatMap(J=>moPhotos(J).map(p=>({p:p.p,t:J.t||'',d:J.date,id:J.id})));
 if(!slides.length){toast(ym?'Энэ сард зураг алга':'Зураг алга');return}
 const mus=L.map(J=>musicEmbed(J.music)).find(Boolean);let i=0,run=true,tm=null;
 const el=document.createElement('div');el.id='cine';el.innerHTML=`<div class="cn-st"></div><div class="cn-cap"><b></b><small></small></div>
  <div class="cn-ctl"><button class="ib" data-c="prev">‹</button><button class="ib" data-c="pp">❚❚</button><button class="ib" data-c="next">›</button><button class="ib" data-c="x">✕</button></div>
  <div class="cn-ttl">${ym?esc(ym.slice(0,4))+' оны '+(+ym.slice(5))+'-р сар':'Бүх дурсамж'}</div>${mus?`<iframe class="cn-mus ${mus.k}" src="${mus.src}${mus.k==='yt'?`?autoplay=1&loop=1&playlist=${mus.id}`:''}" allow="autoplay; encrypted-media"></iframe>`:''}`;
 document.body.appendChild(el);document.body.classList.add('cine-on');
 const st=el.querySelector('.cn-st');
 async function show(){const s=slides[i];const map=await mediaURLs([s.p]);const im=document.createElement('div');im.className='cn-im';im.style.backgroundImage=`url("${map[s.p]||''}")`;
  st.appendChild(im);requestAnimationFrame(()=>im.classList.add('in'));[...st.children].slice(0,-2).forEach(x=>x.remove());
  el.querySelector('.cn-cap b').textContent=s.t;el.querySelector('.cn-cap small').textContent=fmtD(s.d)+' · '+(i+1)+'/'+slides.length;
  clearTimeout(tm);if(run)tm=setTimeout(()=>{i=(i+1)%slides.length;show()},4800)}
 const close=()=>{clearTimeout(tm);el.remove();document.body.classList.remove('cine-on');document.removeEventListener('keydown',kd,true)};
 const kd=e=>{if(e.key==='Escape'){e.stopImmediatePropagation();close()}else if(e.key==='ArrowRight'){i=(i+1)%slides.length;show()}else if(e.key==='ArrowLeft'){i=(i-1+slides.length)%slides.length;show()}};
 document.addEventListener('keydown',kd,true);
 el.addEventListener('click',e=>{const c=e.target.closest('[data-c]');if(!c)return;const k=c.dataset.c;
  if(k==='x')close();else if(k==='next'){i=(i+1)%slides.length;show()}else if(k==='prev'){i=(i-1+slides.length)%slides.length;show()}else{run=!run;c.textContent=run?'❚❚':'▶';if(run)show();else clearTimeout(tm)}});
 show();try{el.requestFullscreen&&el.requestFullscreen().catch(()=>{})}catch(e){}}

/* ---------- Нүүр хуудсанд «Энэ өдөр» ---------- */
function onThisDayHTML(){const T=dkey(),md_=T.slice(5),y=+T.slice(0,4);
 const L=S.journal.filter(J=>J.date.slice(5)===md_&&+J.date.slice(0,4)<y).sort((a,b)=>b.date.localeCompare(a.date));
 const d=new Date(),me=d.getDate()>=26||d.getDate()<=3,ym=d.getDate()<=3?dkey(new Date(d.getFullYear(),d.getMonth()-1,1)).slice(0,7):T.slice(0,7);
 return `<div class="pn studs full mo-otd"><h3><span class="g">⟲</span>Энэ өдөр<span class="sp"></span><button class="btn sm" data-a="moRand">🎲 Санамсаргүй дурсамж</button>${me?`<button class="btn sm red" data-a="moCine" data-id="${ym}">🎬 ${+ym.slice(5)}-р сарын кино</button>`:''}</h3>
  ${L.length?`<div class="mo-otdl">${L.map(J=>{const ph=moPhotos(J)[0],ago=y-+J.date.slice(0,4);return `<div class="mo-otdi" data-a="jOpen" data-id="${J.id}">${ph?`<img data-mp="${esc(ph.t||ph.p)}" alt="">`:`<div class="mo-tl0">${J.locked&&!J.__open?'🔒':(MOODS[J.mood]||MOODS.calm)[0]}</div>`}<div><span class="tag hot">${ago} жилийн өмнө</span><b>${esc(moTitle(J))}</b></div></div>`}).join('')}</div>`
  :`<p class="muted" style="margin:0;font-size:12.5px">Өмнөх жилүүдийн энэ өдөр мөч алга. Өнөөдрийн мөчөө үлдээвэл ирэх жил энд гарч ирнэ.</p>`}</div>`}
const _vHomeBase=V.home;
V.home=()=>{const h=_vHomeBase();const k='<div class="pn studs full">';const i=h.indexOf(k);return i<0?h+onThisDayHTML():h.slice(0,i)+onThisDayHTML()+h.slice(i)};

/* ---------- Үйлдлүүд ---------- */
function moPwForm(title,twice,cb){openForm(title,[{k:'pw',label:'Нууц үг',type:'password'},...(twice?[{k:'pw2',label:'Нууц үгээ давтах',type:'password'}]:[])],{},o=>{
 if(!o.pw){toast('Нууц үгээ бичнэ үү');return}if(twice&&o.pw!==o.pw2){toast('Нууц үгнүүд таарахгүй байна');return}cb(o.pw)})}
Object.assign(A,{
 moView2:k=>{ui.jView=k;ui.je='';route()},
 moColF:c=>{ui.moCol=c;ui.jView='album';ui.je='';route()},
 moRand:()=>{const L=S.journal;if(!L.length){toast('Одоогоор мөч алга');return}A.jOpen(L[Math.random()*L.length|0].id)},
 moCine:ym=>moCine(ym||''),
 moView:v=>{const [id,i]=v.split('|');const J=S.journal.find(x=>x.id===id);const p=J&&moPhotos(J)[+i];if(!p)return;
  mediaURLs([p.p]).then(m=>{$('#md').innerHTML=`<div class="mo-full"><img src="${m[p.p]||''}" alt=""><button class="btn sm" id="moFx">✕ Хаах</button></div>`;$('#ov').classList.add('show');$('#moFx').onclick=closeModal})},
 moPhDel:(i,b)=>confirmDel(b,()=>{const J=moCur();const p=J.photos.splice(+i,1)[0];if(p){mediaDel(p.p);mediaDel(p.t)}save();route()}),
 moAudDel:(_,b)=>confirmDel(b,()=>{const J=moCur();mediaDel(J.audio&&J.audio.p);delete J.audio;save();route()}),
 moVidDel:(_,b)=>confirmDel(b,()=>{const J=moCur();mediaDel(J.video&&J.video.p);delete J.video;save();route()}),
 moRec:()=>{const J=moCur();if(J)moRecStart(J)},
 moRecStop:()=>{ui.moRec&&ui.moRec.rec.state!=='inactive'&&ui.moRec.rec.stop()},
 moPlay:id=>{const w=document.querySelector(`.wave[data-wid="${id}"]`);const a=w&&w.querySelector('audio');if(!a)return;const b=w.querySelector('button'),R=[...w.querySelectorAll('rect')];
  if(!a.src){toast('Дуу ачаалагдаагүй байна');return}
  a.ontimeupdate=()=>{const p=a.duration?a.currentTime/a.duration:0;R.forEach((r,i)=>r.classList.toggle('on',i/R.length<=p))};a.onended=()=>{b.textContent='▶';R.forEach(r=>r.classList.remove('on'))};
  if(a.paused){a.play();b.textContent='❚❚'}else{a.pause();b.textContent='▶'}},
 moGps:()=>{const J=moCur();if(!navigator.geolocation){toast('GPS дэмжигдэхгүй');return}toast('Байршил тодорхойлж байна…');
  navigator.geolocation.getCurrentPosition(async pos=>{J.geo={lat:+pos.coords.latitude.toFixed(5),lon:+pos.coords.longitude.toFixed(5)};const nm=await moReverse(J.geo.lat,J.geo.lon);if(nm)J.place=nm;await moWeather(J);save();route();toast('Байршил нэмэгдлээ')},
   ()=>toast('Байршлын зөвшөөрөл өгөөгүй байна'),{enableHighAccuracy:true,timeout:15000})},
 moWx:async()=>{const J=moCur();if(!J.geo&&J.place)J.geo=await moGeocode(J.place);if(!J.geo){toast('Эхлээд газраа оруулна уу');return}const ok=await moWeather(J);save();route();toast(ok?'Цаг агаар нэмэгдлээ':'Цаг агаарын мэдээ олдсонгүй')},
 moLockAsk:()=>{const J=moCur();moPwForm('Мөчийг нууц үгээр түгжих',true,async pw=>{toast('Шифрлэж байна…');await moLock(J,pw);ui.je='';save();route();toast('🔒 Түгжигдлээ')})},
 moUnlockDo:async()=>{const J=jCur();const pw=($('#moPw')||{}).value||'';if(!pw)return;try{await moUnlock(J,pw);route()}catch(e){toast('Нууц үг буруу байна')}},
 moRelock:async()=>{const J=moCur();await moRelock(J);ui.je='';save();route();toast('🔒 Дахин түгжигдлээ')},
 moUnlockRm:(_,b)=>confirmDel(b,()=>{const J=moCur();moMarkClosed(J);delete J.lock;J.locked=false;save();route();toast('Түгжээ авагдлаа')}),
 jDel:(_,b)=>confirmDel(b,()=>{const J=jCur();if(J&&moOpen(J))moMedia(J).forEach(mediaDel);S.journal=S.journal.filter(j=>j.id!==ui.je);ui.je='';ui.jnew=null;save();route();toast('Устгагдлаа')}),
});
document.addEventListener('change',async e=>{const t=e.target;
 if(t.id==='moImg'){const J=moCur();const fs=[...t.files].filter(f=>/^image\//.test(f.type)||/\.(heic|heif|jpe?g|png|webp)$/i.test(f.name));if(!J||!fs.length)return;
  J.photos=J.photos||[];toast(fs.length+' зураг боловсруулж байна…');
  for(const f of fs.slice(0,30)){try{const big=await compressImg(f,1600,.82),th=await compressImg(f,480,.75),id=uid();const p=`m/${J.id}/${id}.${big.ext}`,tp=`m/${J.id}/${id}_t.${th.ext}`;
   await mediaPut(p,big.blob);await mediaPut(tp,th.blob);J.photos.push({p,t:tp,w:big.w,h:big.h})}catch(err){toast('Нэг зургийг уншиж чадсангүй')}}
  save();route();toast(sbUser?'Зураг нэмэгдлээ':'Зураг энэ төхөөрөмжид хадгалагдлаа (нэвтэрсэн үед үүлэнд илгээгдэнэ)')}
 else if(t.id==='moVid'){const J=moCur();const f=t.files[0];if(!J||!f)return;if(f.size>95*1024*1024){toast('Видео хэт том байна (95MB хүртэл)');return}
  const dur=await new Promise(res=>{const v=document.createElement('video');v.preload='metadata';v.onloadedmetadata=()=>res(v.duration);v.onerror=()=>res(0);v.src=URL.createObjectURL(f)});
  if(dur>30.5){toast(`Видео ${Math.round(dur)} секунд байна. 30 секунд хүртэл байх ёстой`);return}
  const ext=(f.name.split('.').pop()||'mp4').toLowerCase().replace(/[^a-z0-9]/g,'')||'mp4',p=`m/${J.id}/${uid()}.${ext}`;await mediaPut(p,f);J.video={p,dur,type:f.type};save();route();toast('Видео нэмэгдлээ')}
 else if(t.dataset&&t.dataset.mf){const J=moCur();if(!J)return;const k=t.dataset.mf,v=t.value.trim();
  if(k==='cols')J.cols=[...new Set(v.split(',').map(s=>s.trim()).filter(Boolean))];
  else if(k==='people'){S.people=S.people||[];J.people=[...new Set(v.split(',').map(s=>s.trim()).filter(Boolean).map(nm=>{let p=S.people.find(x=>(x.name||'').toLowerCase()===nm.toLowerCase());if(!p){p={id:uid(),name:nm,notes:[]};S.people.push(p)}return p.id}))]}
  else if(k==='place'){J.place=v;J.geo=v?await moGeocode(v):null;if(J.geo)await moWeather(J);else delete J.weather}
  else J[k]=v;save();route()}
});

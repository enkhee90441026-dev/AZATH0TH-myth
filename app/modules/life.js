/* AZATH0TH · Миний Ертөнц — Амьдралын timeline ба Жилийн тойм
   S.life: амьдралын гол үйл явдлууд {id,t,date,when,place,desc,status:'past'|'now'|'goal',photo:{p,t},pub}.
   «Портфолиод харуулах» гэж тэмдэглэсэн үйл явдлууд портфолиогийн «Тухай» хэсгийн замын зурагт гарна.
   Жилийн тойм: 12-р сарын 20-ноос нүүр хуудсанд санал болгоно, хүссэн үедээ «Амьдрал → Жилийн тойм»-оос үзнэ. */
Object.assign(ui,{lifeTab:'line',revY:0});
const LST={past:['✠','Өнгөрсөн'],now:['✦','Одоо'],goal:['☩','Зорилго']};
const lifeF=[{k:'t',label:'Үйл явдал',ph:'Сөүлд ирсэн өдөр'},{k:'status',label:'Төлөв',type:'select',opts:Object.entries(LST).map(([k,v])=>[k,v[1]])},
 {k:'date',label:'Огноо (заавал биш)',type:'date',opt:true},{k:'when',label:'Хугацааны тэмдэглэгээ (заавал биш)',ph:'2026 / ~2031 / Цаашид',opt:true},
 {k:'place',label:'Газар',ph:'Сөүл, Шинхан',opt:true},{k:'desc',label:'Тайлбар',type:'textarea',opt:true}];
function lifeSorted(){const o={past:0,now:1,goal:2};return [...(S.life||[])].map((x,i)=>({x,i})).sort((a,b)=>(o[a.x.status]??3)-(o[b.x.status]??3)||((a.x.date||'')&&(b.x.date||'')?a.x.date.localeCompare(b.x.date):0)||a.i-b.i).map(z=>z.x)}
/* Нүүр хуудасны «Миний зам» одоо Амьдралын timeline-аас зурагдана */
pathHTML=function(){const L=lifeSorted();if(!L.length)return `<div class="empty">Амьдралын timeline хоосон байна. <button class="btn sm" data-go="life">+ Нэмэх</button></div>`;
 return `<div class="path">${L.map((p,i)=>`<div class="stop ${p.status==='past'?'done':p.status==='now'?'now':'next'}" data-go="life"><div class="n"><span>${p.status==='past'?'✠':p.status==='now'?'✦':ROMAN[i]||i+1}</span></div><b>${esc(p.t)}</b><small>${esc(p.desc||p.place||'')}</small><div class="when">${esc(p.when||(p.date?p.date.slice(0,4):'')||LST[p.status][1])}</div></div>`).join('')}</div>`};
function lifeLine(){const L=lifeSorted();
 return L.length?`<div class="lf-line">${L.map((p,i)=>`<div class="lf-ev ${p.status}">
  <div class="lf-dot"><span>${LST[p.status][0]}</span></div>
  <div class="pn lf-card">${p.photo?`<div class="lf-ph" data-mp="${esc(p.photo.t||p.photo.p)}"></div>`:''}
   <div class="lf-b"><div class="row" style="gap:6px;flex-wrap:wrap"><span class="tag ${p.status==='now'?'hot':''}">${LST[p.status][1]}</span>${p.when||p.date?`<span class="lbl">${esc(p.when||fmtD(p.date))}</span>`:''}${p.pub?'<span class="tag">◈ Портфолиод</span>':''}</div>
   <h3>${esc(p.t)}</h3>${p.place?`<small class="muted">📍 ${esc(p.place)}</small>`:''}${p.desc?`<p>${esc(p.desc)}</p>`:''}
   <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn sm" data-a="lifeEd" data-id="${p.id}">✎ Засах</button>
    <label class="btn sm"><input type="file" accept="image/*" hidden data-lifeimg="${p.id}">📷 ${p.photo?'Зураг солих':'Зураг'}</label>
    ${!HOSTED?`<button class="btn sm ${p.pub?'red':''}" data-a="pubT" data-id="life:${p.id}">${p.pub?'◈ Портфолиод харагдаж байна':'◇ Портфолиод харуулах'}</button>`:''}
    <button class="ib" data-a="lifeMv" data-id="${p.id}|-1" title="Дээш">↑</button><button class="ib" data-a="lifeMv" data-id="${p.id}|1" title="Доош">↓</button></div></div></div></div>`).join('')}</div>`
 :'<div class="empty">Амьдралынхаа гол үйл явдлуудыг нэмээрэй: төрсөн газар, сургууль, нүүсэн хот, зорилгууд…</div>'}

/* ---------- Жилийн тойм ---------- */
function yearStats(Y){const y=String(Y),inY=d=>(d||'').slice(0,4)===y;
 const ww=Object.entries(S.wwlog||{}).filter(([k])=>inY(k)).reduce((s,[,v])=>s+(+v||0),0);
 const tx=((S.money||{}).tx||[]).filter(t=>inY(t.d)),inc=tx.filter(t=>t.type==='in').reduce((s,t)=>s+(+t.amt||0),0),out=tx.filter(t=>t.type!=='in').reduce((s,t)=>s+(+t.amt||0),0);
 const fl=((S.fit||{}).logs||[]).filter(l=>inY(l.d)),km=fl.reduce((s,l)=>s+(+l.km||0),0);
 const dreams=(S.dream||[]).filter(x=>x.type==='goal'&&x.done&&(x.doneAt?inY(x.doneAt):false)).length;
 const J=S.journal.filter(j=>inY(j.date)),open=J.filter(moOpen),photos=open.flatMap(j=>moPhotos(j).map(p=>({...p,j})));
 const byM={};photos.forEach(p=>{const m=p.j.date.slice(5,7);byM[m]=(byM[m]||0)+1});const topM=Object.entries(byM).sort((a,b)=>b[1]-a[1])[0];
 const moods={};J.forEach(j=>moods[j.mood]=(moods[j.mood]||0)+1);
 const top9=open.filter(j=>moPhotos(j).length).sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||moPhotos(b).length-moPhotos(a).length).slice(0,9).map(j=>({...moPhotos(j)[0],id:j.id}));
 return {Y,ww,inc,out,saved:inc-out,km,workouts:fl.length,dreams,moments:J.length,photos:photos.length,topM,moods,top9,places:new Set(open.map(j=>j.place).filter(Boolean)).size}}
function reviewHTML(){const now=new Date(),Y=ui.revY||now.getFullYear(),st=yearStats(Y),tot=Object.values(st.moods).reduce((a,b)=>a+b,0)||1;
 const card=(l,v,s)=>`<div class="rv-k"><small>${l}</small><b>${v}</b>${s?`<i>${s}</i>`:''}</div>`;
 return `<div class="rv">
  <div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><div class="row" style="gap:6px"><button class="ib" data-a="revY" data-id="${Y-1}">‹</button><b class="rv-y">${Y}</b><button class="ib" data-a="revY" data-id="${Y+1}" ${Y>=now.getFullYear()?'disabled':''}>›</button></div>
   <button class="btn red" data-a="revShare">📤 Зураг болгож хуваалцах</button></div>
  <h2 class="rv-h">Миний ${Y} он</h2>
  <div class="rv-grid">${card('Бичсэн үг',st.ww.toLocaleString(),'Зохиолын бүртгэлээс')}${card('Хуримтлуулсан',WON(st.saved),'Орлого '+WON(st.inc)+' · Зарлага '+WON(st.out))}
   ${card('Дасгал',(+st.km.toFixed(1)).toLocaleString()+' км',st.workouts+' удаагийн дасгал')}${card('Биелсэн мөрөөдөл',st.dreams,'')}
   ${card('Мөч',st.moments,st.photos+' зураг · '+st.places+' газар')}${card('Хамгийн их зураг авсан сар',st.topM?(+st.topM[0])+'-р сар':'—',st.topM?st.topM[1]+' зураг':'')}</div>
  <div class="lbl" style="margin:18px 0 8px">Сэтгэл санааны хуваарилалт</div>
  <div class="mbar" style="height:12px">${Object.keys(MOODS).map(k=>`<i style="width:${(st.moods[k]||0)/tot*100}%;background:${MOODC[k]}" title="${MOODS[k][1]}"></i>`).join('')}</div>
  <div class="legend">${Object.keys(MOODS).filter(k=>st.moods[k]).map(k=>`<span><i style="background:${MOODC[k]}"></i>${MOODS[k][0]} ${MOODS[k][1]} <b>${Math.round(st.moods[k]/tot*100)}%</b></span>`).join('')||'<span class="muted">Мэдээлэл алга</span>'}</div>
  <div class="lbl" style="margin:18px 0 8px">Шилдэг 9 зураг</div>
  ${st.top9.length?`<div class="rv-9">${st.top9.map(p=>`<div class="rv-ph" data-mp="${esc(p.t||p.p)}" data-a="jOpen" data-id="${p.id}"></div>`).join('')}</div>`:'<div class="empty">Энэ онд зурагтай мөч алга</div>'}
  <p class="muted" style="font-size:11.5px;margin-top:14px">Цээжилсэн үгийн тоо AZATH0TH Lingua руу шилжсэн тул энд ороогүй.</p></div>`}
async function revShare(){const st=yearStats(ui.revY||new Date().getFullYear());const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 const acc=getComputedStyle(document.body).getPropertyValue('--acc').trim()||'#e0122f';
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#14070b');g.addColorStop(1,'#020102');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.strokeStyle=acc;x.lineWidth=3;x.strokeRect(40,40,W-80,H-80);x.strokeStyle='#ffffff22';x.lineWidth=1;x.strokeRect(56,56,W-112,H-112);
 try{const im=new Image();im.src=IMG+'sigil.webp';await im.decode();x.globalAlpha=.18;x.drawImage(im,W/2-260,170,520,520);x.globalAlpha=1}catch(e){}
 x.textAlign='center';x.fillStyle=acc;x.font='600 26px monospace';x.fillText('AZATH0TH · ЖИЛИЙН ТОЙМ',W/2,130);
 x.fillStyle='#f4ece4';x.font='700 150px Georgia,serif';x.fillText(String(st.Y),W/2,330);
 const rows=[['Бичсэн үг',st.ww.toLocaleString()],['Хуримтлуулсан',WON(st.saved)],['Дасгал',(+st.km.toFixed(1))+' км · '+st.workouts+' удаа'],['Биелсэн мөрөөдөл',String(st.dreams)],['Мөч',st.moments+' · '+st.photos+' зураг'],['Их зураг авсан сар',st.topM?(+st.topM[0])+'-р сар':'—']];
 rows.forEach(([l,v],i)=>{const y=470+i*120;x.textAlign='left';x.fillStyle='#bcaeb4';x.font='500 30px sans-serif';x.fillText(l,120,y);x.textAlign='right';x.fillStyle='#f4ece4';x.font='700 46px sans-serif';x.fillText(v,W-120,y);
  x.strokeStyle='#ffffff18';x.beginPath();x.moveTo(120,y+30);x.lineTo(W-120,y+30);x.stroke()});
 const tot=Object.values(st.moods).reduce((a,b)=>a+b,0);let px=120;Object.keys(MOODS).forEach(k=>{const w=tot?(st.moods[k]||0)/tot*(W-240):0;x.fillStyle=MOODC[k];x.fillRect(px,1210,w,18);px+=w});
 x.textAlign='center';x.fillStyle='#85757b';x.font='500 24px monospace';x.fillText('Өөрийн замаар ✠',W/2,1275);
 const blob=await new Promise(r=>c.toBlob(r,'image/png'));const f=new File([blob],`azath0th-${st.Y}.png`,{type:'image/png'});
 if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'Миний '+st.Y+' он'});return}catch(e){if(e&&e.name==='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=f.name;document.body.appendChild(a);a.click();a.remove();toast('Зураг татагдлаа')}

V.life=()=>{const t=ui.lifeTab||'line';
 return head('life','Миний зам','Амьдрал','Амьдралын гол үйл явдлууд — өнгөрсөн, одоо, зорилго. Жилийн тойм энд.',`<button class="btn red" data-a="lifeNew">+ Үйл явдал</button>`)+
 `<div class="chips" style="margin-bottom:14px"><button class="chip ${t==='line'?'on':''}" data-a="lifeTab" data-id="line">✟ Timeline</button><button class="chip ${t==='rev'?'on':''}" data-a="lifeTab" data-id="rev">✦ Жилийн тойм</button></div>`+
 (t==='rev'?reviewHTML():lifeLine())};
Object.assign(A,{
 lifeTab:k=>{ui.lifeTab=k;route()},
 lifeNew:()=>openForm('Шинэ үйл явдал',lifeF,{status:'past'},o=>{S.life=S.life||[];S.life.push({id:uid(),...o,pub:false})}),
 lifeEd:id=>{const p=(S.life||[]).find(x=>x.id===id);if(!p)return;openForm('Үйл явдал засах',lifeF,p,o=>Object.assign(p,o),()=>{if(p.photo){mediaDel(p.photo.p);mediaDel(p.photo.t)}S.life=S.life.filter(x=>x.id!==id)})},
 lifeMv:v=>{const [id,d]=v.split('|');const L=S.life,i=L.findIndex(x=>x.id===id),j=i+(+d);if(i<0||j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];save();route()},
 revY:y=>{ui.revY=+y;route()},
 revShare:()=>revShare(),
});
const _dDone=A.dDone;A.dDone=id=>{_dDone(id);const x=(S.dream||[]).find(y=>y.id===id);if(x){if(x.done&&!x.doneAt)x.doneAt=TODAY();if(!x.done)delete x.doneAt;save()}};
document.addEventListener('change',async e=>{const id=e.target.dataset&&e.target.dataset.lifeimg;if(!id)return;const p=(S.life||[]).find(x=>x.id===id),f=e.target.files[0];if(!p||!f)return;
 try{const big=await compressImg(f,1600,.82),th=await compressImg(f,480,.75),k=uid();const pp=`m/life/${id}/${k}.${big.ext}`,tp=`m/life/${id}/${k}_t.${th.ext}`;
  await mediaPut(pp,big.blob);await mediaPut(tp,th.blob);if(p.photo){mediaDel(p.photo.p);mediaDel(p.photo.t)}p.photo={p:pp,t:tp};save();route();toast('Зураг нэмэгдлээ')}catch(err){toast('Зургийг уншиж чадсангүй')}});

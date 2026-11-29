/* AZATH0TH · Миний Ертөнц — Бие бялдар
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
/* ---------- БИЕ БЯЛДАР ---------- */
const FK={str:['⚔','Хүч'],bike:['⚙','Дугуй'],run:['➶','Гүйлт'],stretch:['☽','Сунгалт · шпагат'],dance:['♪','Бүжиг'],other:['✦','Бусад']};
const BM=[['w','Жин','кг'],['waist','Бүсэлхий','см'],['chest','Цээж','см'],['arm','Гар','см'],['thigh','Гуя','см'],['split','Шпагат газраас','см']];
const wkStart=(d=new Date())=>{const x=new Date(d);const k=(x.getDay()+6)%7;x.setDate(x.getDate()-k);return dkey(x)};
V.fit=()=>{ensX();const F=S.fit,logs=[...F.logs].sort((a,b)=>b.d<a.d?-1:b.d>a.d?1:0);
 const ws=wkStart(),wk=[...Array(7)].map((_,i)=>{const d=new Date(ws+'T00:00');d.setDate(d.getDate()+i);return dkey(d)});
 const trained=new Set(F.logs.map(l=>l.d)),wkN=wk.filter(d=>trained.has(d)).length;
 const ym=TODAY().slice(0,7),km=F.logs.filter(l=>(l.d||'').slice(0,7)===ym).reduce((s,l)=>s+(+l.km||0),0),mins=F.logs.filter(l=>(l.d||'').slice(0,7)===ym).reduce((s,l)=>s+(+l.min||0),0);
 const body=[...F.body].sort((a,b)=>a.d<b.d?-1:1),met=ui.fMet||'w',mm=BM.find(b=>b[0]===met);
 const pts=body.filter(b=>b[met]!==''&&b[met]!=null&&!isNaN(+b[met])).map(b=>({x:fmtD(b.d),y:+b[met]}));
 const lastW=[...body].reverse().find(b=>+b.w),firstW=body.find(b=>+b.w);
 let st=0;{const wkset=new Set(F.logs.map(l=>wkStart(new Date(l.d+'T00:00'))));let d=new Date(ws+'T00:00');if(wkN<1)d.setDate(d.getDate()-7);while(wkset.has(dkey(d))){st++;d.setDate(d.getDate()-7)}}
 const pr={};F.logs.filter(l=>l.kind==='str'&&l.name&&+l.kg).forEach(l=>{const k=l.name.trim().toLowerCase();if(!pr[k]||+l.kg>pr[k].kg)pr[k]={n:l.name,kg:+l.kg,d:l.d}});
 const splits=body.filter(b=>b.split!==''&&b.split!=null&&!isNaN(+b.split));
 return head('fit','Махан бие бол зэвсэг','Бие бялдар','Дасгал, дугуй, сунгалт бүрээ бүртгэ. Бие чинь хийсэн бүхнийг чинь санадаг.',`<button class="btn" data-a="fBody">+ Хэмжээ</button><button class="btn red" data-a="fLog">+ Дасгал</button>`)+
 `<div class="mz-kp">${kpi('Энэ долоо хоног',wkN+' / '+F.wk,wkN>=F.wk?'✠ Зорилго биелсэн':'Дахиад '+(F.wk-wkN)+' өдөр',wkN>=F.wk)}${kpi('Дугуй, гүйлт · энэ сар',(+km.toFixed(1))+' км',mins?mins+' минут хөдөлсөн':'')}${kpi('Жин',lastW?(+lastW.w)+' кг':'—',lastW&&firstW&&lastW!==firstW?((lastW.w-firstW.w>0?'+':'')+(+(lastW.w-firstW.w).toFixed(1))+' кг эхнээс'):'')}${kpi('Цуваа',st+' долоо хоног','Тасралтгүй дасгал хийсэн')}</div>
 <div class="pn studs" style="margin-top:14px"><h3><span class="g">▦</span>Энэ долоо хоног</h3>
  <div class="mz-wk">${wk.map(d=>{const L=F.logs.filter(l=>l.d===d);return `<button class="mz-wd ${L.length?'on':''} ${d===TODAY()?'today':''}" data-a="fLog" data-id="${d}"><small>${WDS[new Date(d+'T00:00').getDay()]}</small><b>${+d.slice(8)}</b><span>${L.map(l=>FK[l.kind]?FK[l.kind][0]:'✦').join('')||'+'}</span></button>`}).join('')}</div>
  <div class="sw" style="margin-top:10px"><div>Долоо хоногийн зорилт<small>Хэдэн өдөр дасгал хийх вэ</small></div><div class="chips">${[2,3,4,5,6].map(n=>`<button class="chip ${F.wk==n?'on':''}" data-a="fWk" data-id="${n}">${n}</button>`).join('')}</div></div></div>
 <div class="grid g2" style="margin-top:14px">
 <div class="pn studs"><h3><span class="g">⚔</span>Сүүлийн дасгалууд</h3>
  ${logs.slice(0,ui.fAll?999:12).map(l=>{const k=FK[l.kind]||FK.other;const bits=[l.sets&&l.reps?l.sets+'×'+l.reps:l.reps?l.reps+' удаа':'',+l.kg?l.kg+' кг':'',+l.km?l.km+' км':'',+l.min?l.min+' мин':''].filter(Boolean).join(' · ');
   return `<div class="mz-tx" data-a="fLogEd" data-id="${l.id}" style="cursor:pointer"><span class="mz-ci">${k[0]}</span><div style="flex:1;min-width:0"><b>${esc(l.name||k[1])}</b><small>${fmtD(l.d)} · ${bits||k[1]}${l.note?' · '+esc(l.note):''}</small></div></div>`}).join('')||'<div class="empty">Эхний дасгалаа бүртгээрэй</div>'}
  ${logs.length>12&&!ui.fAll?`<button class="btn ghost" data-a="fAll" style="width:100%;margin-top:8px">Бүгдийг харах · ${logs.length}</button>`:''}</div>
 <div class="pn studs"><h3><span class="g">♛</span>Хувийн рекорд</h3>
  ${Object.values(pr).sort((a,b)=>b.kg-a.kg).slice(0,8).map(p=>`<div class="mz-cr"><span class="mz-ci">⚔</span><div style="flex:1">${esc(p.n)}<small style="display:block;color:var(--ash);font:10px var(--mono)">${fmtD(p.d)}</small></div><b>${p.kg} кг</b></div>`).join('')||'<div class="empty">Жинтэй дасгал бүртгэхэд энд рекорд чинь гарна</div>'}
  ${splits.length?`<div class="lbl" style="margin:16px 0 6px">Шпагатын явц</div><div class="mz-split"><div><small>Эхэнд</small><b>${+splits[0].split} см</b></div><span>→</span><div><small>Одоо</small><b>${+splits[splits.length-1].split} см</b></div><div><small>Газарт хүртэл</small><b>${Math.max(0,+splits[splits.length-1].split)} см</b></div></div>`:''}</div>
 </div>
 <div class="pn studs" style="margin-top:14px"><h3><span class="g">◈</span>Биеийн хэмжээ</h3>
  <div class="chips" style="margin-bottom:10px">${BM.map(([k,l])=>`<button class="chip ${met===k?'on':''}" data-a="fMet" data-id="${k}">${l}</button>`).join('')}</div>
  ${pts.length?lineSVG(pts):`<div class="empty">${mm[1]} бүртгээгүй байна. Сард нэг удаа “+ Хэмжээ” дарж тэмдэглээрэй.</div>`}
  ${body.length?`<div style="overflow-x:auto;margin-top:12px"><table class="mz-tb"><tr><th>Огноо</th>${BM.map(b=>`<th>${b[1]}</th>`).join('')}<th></th></tr>${[...body].reverse().map(b=>`<tr><td>${fmtD(b.d)}</td>${BM.map(([k])=>`<td>${b[k]!==''&&b[k]!=null?esc(b[k]):'·'}</td>`).join('')}<td><button class="ib" data-a="fBodyEd" data-id="${b.id}">✎</button></td></tr>`).join('')}</table></div>`:''}
 </div>`;
};


function fForm(l){const isNew=!l.id;
 openForm(isNew?'Шинэ дасгал':'Дасгал засах',[
  {k:'kind',label:'Төрөл',type:'select',opts:Object.entries(FK).map(([k,v])=>[k,v[0]+' '+v[1]])},
  {k:'name',label:'Дасгалын нэр',ph:'Түлхэлт, суулт, дугуй…',opt:true},
  {k:'sets',label:'Сет',type:'number',opt:true},{k:'reps',label:'Давталт',type:'number',opt:true},
  {k:'kg',label:'Жин (кг)',type:'number',opt:true},{k:'km',label:'Зай (км)',type:'number',opt:true},
  {k:'min',label:'Хугацаа (мин)',type:'number',opt:true},{k:'d',label:'Огноо',type:'date'},
  {k:'note',label:'Тэмдэглэл',opt:true}],l,
  o=>{ensX();ui.fLastK=o.kind;if(isNew)S.fit.logs.push({id:uid(),...o,d:o.d||TODAY()});else Object.assign(l,o);toast('Дасгал бүртгэгдлээ ⚔')},
  isNew?null:()=>{S.fit.logs=S.fit.logs.filter(x=>x.id!==l.id)});
 $('#fm').classList.add('mz-f2')}
function bForm(b){const isNew=!b.id;
 openForm(isNew?'Биеийн хэмжээ':'Хэмжээ засах',[{k:'d',label:'Огноо',type:'date'},...BM.map(([k,l,u])=>({k,label:l+' ('+u+')',type:'number',opt:true}))],b,
  o=>{ensX();const r={...o};BM.forEach(([k])=>{r[k]=r[k]===''?'':+r[k]});if(isNew)S.fit.body.push({id:uid(),...r,d:r.d||TODAY()});else Object.assign(b,r)},
  isNew?null:()=>{S.fit.body=S.fit.body.filter(x=>x.id!==b.id)});
 $('#fm').classList.add('mz-f2')}

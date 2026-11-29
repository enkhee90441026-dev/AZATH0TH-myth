/* AZATH0TH · Миний Ертөнц — Тэмдэглэл (өдрийн)
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
V.journal=()=>{
 const q=(ui.jq||'').toLowerCase();
 const L=[...S.journal].sort((a,b)=>b.date.localeCompare(a.date)).filter(j=>!q||(j.t+' '+j.body).toLowerCase().includes(q));
 const pr=PROMPTS[(dayNo()+ui.pi)%PROMPTS.length];
 return head('journal','Дурсамжийн өрөө','Тэмдэглэл','Өдөр тутмын бодол, мөч, асуултаа энд үлдээ. Хэдэн жилийн дараа уншихад үнэ цэнтэй байх болно.',`<button class="btn red" data-a="newJournal">+ Бичих</button>`)+
 `<div class="prompt"><span class="lbl" style="color:var(--acc)">Өнөөдрийн асуулт</span><span class="q">${esc(pr)}</span><button class="ib" data-a="nextPrompt" title="Өөр асуулт">↻</button><button class="btn sm red" data-a="newJournal" data-id="prompt">Хариулах</button></div>
 <input class="in" id="jq" placeholder="Тэмдэглэлээс хайх…" value="${esc(ui.jq||'')}" style="margin-bottom:14px">`+
 (L.map(j=>{const [y,m,d]=j.date.split('-');const mo=MOODS[j.mood]||MOODS.calm;return `<div class="jr" data-a="editJournal" data-id="${j.id}"><div class="d"><b>${d}</b><small>${+m}-Р САР<br>${y}</small><div class="m" title="${mo[1]}">${mo[0]}</div></div><div><h4>${esc(j.t)}</h4><p>${esc(j.body)}</p></div></div>`}).join('')||'<div class="empty">Тэмдэглэл олдсонгүй</div>');
};


/* ================= ТЭМДЭГЛЭЛ (өдрийн) ================= */
const MOODC={calm:'#4dc3ff',fire:'#ffb02e',joy:'#ff5fa2',dark:'#b98cff',tired:'#8a7b82',rage:'#e0122f'};
const JTPL={day:['Өдрийн тойм','## Өнөөдрийн 3 гол зүйл\n1. \n2. \n3. \n\n## Юу сурсан бэ\n- \n\n## Маргааш\n- [ ] '],grat:['Талархал','## Талархаж буй 3 зүйл\n1. \n2. \n3. \n'],ko:['Солонгос хэл','## 오늘의 한국어\n- Шинэ үг: \n- Шинэ дүрэм: \n- Өнөөдөр солонгосоор хэлсэн өгүүлбэр: \n'],idea:['Бүтээлийн санаа','## Санаа\n\n## Аль төсөлд хамаарах вэ\n- \n'],body:['Бие, дасгал','## Дасгал\n- Төрөл: \n- Хугацаа / зай: \n\n## Биеийн мэдрэмж\n']};
const jCur=()=>ui.je?(S.journal.find(j=>j.id===ui.je)||(ui.jnew&&ui.jnew.id===ui.je?ui.jnew:null)):null;
function jStreak(){const ds=new Set(S.journal.filter(j=>(j.body||'').trim()||j.t).map(j=>j.date));let n=0,d=new Date();if(!ds.has(dkey(d)))d.setDate(d.getDate()-1);while(ds.has(dkey(d))){n++;d.setDate(d.getDate()-1)}return n}
function calHTML(){
 const base=ui.jCal?new Date(ui.jCal+'-01T12:00'):new Date();const y=base.getFullYear(),m=base.getMonth();
 const first=new Date(y,m,1),start=(first.getDay()+6)%7,days=new Date(y,m+1,0).getDate(),T=dkey();
 const byD={};S.journal.forEach(j=>(byD[j.date]=byD[j.date]||[]).push(j));
 let cells='';for(let i=0;i<start;i++)cells+='<span></span>';
 for(let d=1;d<=days;d++){const k=dkey(new Date(y,m,d)),L=byD[k]||[],mo=L[0]&&MOODC[L[0].mood];
  cells+=`<button class="cd ${k===T?'t':''} ${L.length?'has':''}" style="${mo?`--mc:${mo}`:''}" data-a="jDay" data-id="${k}" title="${L.length?L.length+' тэмдэглэл':''}">${d}${L.length>1?`<i>${L.length}</i>`:''}</button>`}
 return `<div class="cal"><div class="row" style="justify-content:space-between;margin-bottom:8px"><button class="ib" data-a="jCal" data-id="-1">‹</button><b style="font:700 18px var(--serif)">${y} оны ${m+1}-р сар</b><button class="ib" data-a="jCal" data-id="1">›</button></div>
 <div class="cgrid">${['Да','Мя','Лх','Пү','Ба','Бя','Ня'].map(x=>`<small>${x}</small>`).join('')}${cells}</div></div>`;
}
V.journal=()=>{
 const J=jCur();
 const T=dkey(),last30=S.journal.filter(j=>j.date>dkey(new Date(Date.now()-30*864e5)));
 const md30={};last30.forEach(j=>md30[j.mood]=(md30[j.mood]||0)+1);
 const left=`<div class="pn studs">${calHTML()}
  <div class="trio" style="margin-top:12px"><div><b>${jStreak()}</b><small>Цуваа</small></div><div><b>${S.journal.filter(j=>j.date.slice(0,7)===T.slice(0,7)).length}</b><small>Энэ сар</small></div><div><b>${S.journal.length}</b><small>Нийт</small></div></div>
  <div class="lbl" style="margin:12px 0 6px">Сүүлийн 30 хоногийн сэтгэл санаа</div>
  <div class="mbar">${Object.keys(MOODS).map(k=>`<i style="width:${last30.length?(md30[k]||0)/last30.length*100:0}%;background:${MOODC[k]}" title="${MOODS[k][1]}: ${md30[k]||0}"></i>`).join('')}</div>
  <div class="legend">${Object.keys(MOODS).filter(k=>md30[k]).map(k=>`<span><i style="background:${MOODC[k]}"></i>${MOODS[k][1]} <b>${md30[k]}</b></span>`).join('')||'<span class="muted">Мэдээлэл алга</span>'}</div>
 </div>`;
 let right='';
 if(J){const ms=Object.entries(MOODS);const n=wc(J.body);
  right=`<div class="pn studs jed"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><button class="btn sm" data-a="jBack">← Бүх тэмдэглэл</button><div class="row" style="gap:6px"><button class="ib ${J.pin?'danger':''}" data-a="jPin" title="Онцлох">★</button><button class="btn sm ghost" data-a="jDel">Устгах</button></div></div>
   <div class="row" style="margin:14px 0 8px;gap:8px;flex-wrap:wrap"><input type="date" class="in" data-jf="date" value="${J.date}" style="width:auto"><div class="moods">${ms.map(([k,v])=>`<button class="${J.mood===k?'on':''}" style="--mc:${MOODC[k]}" data-a="jMoodSet" data-id="${k}" title="${v[1]}">${v[0]}<small>${v[1]}</small></button>`).join('')}</div></div>
   <input class="ed-title" data-jf="t" value="${esc(J.t||'')}" placeholder="Гарчиг (заавал биш)">
   <div class="ed-bar"><div class="tb">${[['b','<b>B</b>'],['i','<i>I</i>'],['h','H'],['ul','•'],['q','❝'],['link','[[ ]]']].map(([k,l])=>`<button data-a="fmt" data-id="${k}">${l}</button>`).join('')}</div><div class="seg"><button class="${!ui.jPrev?'on':''}" data-a="jPrev" data-id="0">Бичих</button><button class="${ui.jPrev?'on':''}" data-a="jPrev" data-id="1">Унших</button></div></div>
   <div class="chips" style="margin:8px 0">${Object.entries(JTPL).map(([k,[l]])=>`<button class="chip" data-a="jTpl" data-id="${k}">+ ${l}</button>`).join('')}</div>
   ${ui.jPrev?`<div class="md-view ed-read" style="min-height:300px">${md(J.body||'',null)}</div>`:`<textarea id="jBody" class="ed-ta" style="min-height:360px" placeholder="Өнөөдөр юу болов, юу мэдэрсэн бэ… #шошго гэж бичвэл ангилагдана">${esc(J.body||'')}</textarea>`}
   <div class="ed-foot"><span id="jWc">${n} үг</span><span class="sp"></span><span>${tagsOf(J.body).map(t=>'#'+esc(t)).join(' ')}</span><span id="jSaved" class="muted">Хадгалагдсан</span></div>
  </div>`;
 }else{
  const q=(ui.jq||'').toLowerCase(),fm=ui.jMood,ft=ui.jTag;
  const L=[...S.journal].filter(j=>(!q||((j.t||'')+' '+(j.body||'')).toLowerCase().includes(q))&&(!fm||j.mood===fm)&&(!ft||tagsOf(j.body).includes(ft))).sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||b.date.localeCompare(a.date));
  const md_=T.slice(5),ago=S.journal.filter(j=>j.date.slice(5)===md_&&j.date<T.slice(0,4)+'-00');
  const tags=[...new Set(S.journal.flatMap(j=>tagsOf(j.body)))];
  const pr=PROMPTS[(dayNo()+ui.pi)%PROMPTS.length];
  right=`<div class="prompt"><span class="lbl" style="color:var(--acc)">Өнөөдрийн асуулт</span><span class="q">${esc(pr)}</span><button class="ib" data-a="nextPrompt" title="Өөр асуулт">↻</button><button class="btn sm red" data-a="newJournal" data-id="prompt">Хариулах</button></div>
  ${ago.length?`<div class="pn" style="margin-bottom:12px"><div class="lbl" style="color:var(--acc);margin-bottom:6px">⟲ Энэ өдөр, өмнөх жилүүдэд</div>${ago.map(j=>`<div class="li" style="cursor:pointer" data-a="jOpen" data-id="${j.id}"><b>${j.date.slice(0,4)}</b><div class="t">${esc(j.t||(j.body||'').slice(0,60))}</div></div>`).join('')}</div>`:''}
  <div class="row" style="margin-bottom:10px;flex-wrap:wrap"><input class="in" id="jq" placeholder="Тэмдэглэлээс хайх…" value="${esc(ui.jq||'')}" style="min-width:180px"></div>
  <div class="chips" style="margin-bottom:8px"><button class="chip ${!fm?'on':''}" data-a="jMoodF" data-id="">Бүх сэтгэл</button>${Object.entries(MOODS).map(([k,v])=>`<button class="chip ${fm===k?'on':''}" data-a="jMoodF" data-id="${k}">${v[0]} ${v[1]}</button>`).join('')}</div>
  ${tags.length?`<div class="chips" style="margin-bottom:12px"><button class="chip ${!ft?'on':''}" data-a="jTagF" data-id="">Бүх шошго</button>${tags.map(t=>`<button class="chip ${ft===t?'on':''}" data-a="jTagF" data-id="${esc(t)}">#${esc(t)}</button>`).join('')}</div>`:''}
  ${L.map(j=>{const [y,m,d]=j.date.split('-');const mo=MOODS[j.mood]||MOODS.calm;const txt=(j.body||'').replace(/[#*>\[\]=`-]/g,'').trim();return `<div class="jr" data-a="jOpen" data-id="${j.id}" style="--mc:${MOODC[j.mood]||'#888'}"><div class="d"><b>${d}</b><small>${+m}-Р САР<br>${y}</small><div class="m" title="${mo[1]}">${mo[0]}</div></div><div><h4>${j.pin?'★ ':''}${esc(j.t||WD[new Date(j.date+'T12:00').getDay()]+' гараг')}</h4><p>${esc(txt.slice(0,220))}</p><div class="row" style="gap:4px;margin-top:6px;flex-wrap:wrap">${tagsOf(j.body).map(t=>`<span class="tag">#${esc(t)}</span>`).join('')}${linksOf(j.body).map(t=>`<span class="tag hot">↗ ${esc(t)}</span>`).join('')}<span class="lbl" style="margin-left:auto">${wc(j.body)} үг</span></div></div></div>`}).join('')||'<div class="empty">Тэмдэглэл олдсонгүй</div>'}`;
 }
 return head('journal','Дурсамжийн өрөө','Тэмдэглэл','Өдөр бүрийн бодол, мөч, сэтгэл санаагаа үлдээ. Хуанли дээрх өдөр бүр сэтгэлийн өнгөөрөө будагдана.',`<button class="btn red" data-a="newJournal">+ Өнөөдрийн тэмдэглэл</button>`)+
 `<div class="jgrid">${left}<div>${right}</div></div>`;
};
function jMake(date,title){const j={id:uid(),date:date||dkey(),mood:'calm',t:title||'',body:'',pin:false};ui.jnew=j;ui.je=j.id;ui.jPrev=false;return j}
function jCommit(){const J=jCur();if(J&&ui.jnew&&J===ui.jnew&&!S.journal.includes(J)){S.journal.push(J);ui.jnew=null}}
Object.assign(A,{
 newJournal:id=>{jMake(dkey(),id==='prompt'?PROMPTS[(dayNo()+ui.pi)%PROMPTS.length]:'');if(cur()!=='journal')go('journal');else route();setTimeout(()=>{const t=$('#jBody');t&&t.focus()},60)},
 editJournal:id=>A.jOpen(id),
 jOpen:id=>{ui.je=id;ui.jnew=null;ui.jPrev=false;if(cur()!=='journal')go('journal');else route();scrollTo({top:0})},
 jBack:()=>{ui.je='';ui.jnew=null;route()},
 jDay:k=>{const L=S.journal.filter(j=>j.date===k);if(L.length)A.jOpen(L[0].id);else{jMake(k);route()}},
 jCal:d=>{const b=ui.jCal?new Date(ui.jCal+'-01T12:00'):new Date();b.setMonth(b.getMonth()+(+d));ui.jCal=dkey(b).slice(0,7);route()},
 jMoodSet:k=>{const J=jCur();J.mood=k;jCommit();save();route()},
 jMoodF:k=>{ui.jMood=k;route()},jTagF:k=>{ui.jTag=k;route()},
 jPin:()=>{const J=jCur();J.pin=!J.pin;jCommit();save();route()},
 jPrev:id=>{ui.jPrev=id==='1';route()},
 jDel:(_,b)=>confirmDel(b,()=>{S.journal=S.journal.filter(j=>j.id!==ui.je);ui.je='';ui.jnew=null;save();route();toast('Устгагдлаа')}),
 jTpl:k=>{const J=jCur();const ta=$('#jBody');const t=JTPL[k][1];if(ta){const s=ta.selectionStart;const pre=ta.value.slice(0,s);ta.setRangeText((pre&&!pre.endsWith('\n')?'\n\n':'')+t,s,ta.selectionEnd,'end');ta.focus();ta.dispatchEvent(new Event('input',{bubbles:true}))}else{J.body=(J.body?J.body+'\n\n':'')+t;jCommit();save();route()}},
});

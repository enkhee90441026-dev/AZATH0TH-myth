/* AZATH0TH · Миний Ертөнц — Зохиол: Obsidian маягийн workspace, редактор, Муза, бичлэгийн явц
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
V.projects=()=>head('projects','Бүтээлийн цех','Бүтээл','Санааг бодит бүтээл болгох газар — зохиол, видео, ертөнцийн бүтээн байгуулалт.',`<button class="btn red" data-a="newProj">+ Төсөл</button>`)+
 `<div class="grid g2">${S.projects.map(p=>`<div class="pn studs tilt"><div class="row" style="justify-content:space-between"><span class="tag ${p.status==='active'?'hot':''}">${PSTAT[p.status]||p.status}</span><span class="row" style="gap:4px"><button class="ib" data-a="editProj" data-id="${p.id}" title="Засах">✎</button><button class="ib" data-a="delProj" data-id="${p.id}" title="Устгах">✕</button></span></div>
  <h3 style="font-size:30px;margin:14px 0 6px">${esc(p.t)}</h3><p class="muted" style="font-size:12.5px;margin:0 0 14px">${esc(p.desc)}</p>
  <div class="row" style="margin-bottom:12px"><div class="bar" style="flex:1"><i style="width:${+p.p||0}%"></i></div><b class="lbl" style="color:var(--acc)">${+p.p||0}%</b></div>
  ${p.next?`<div class="lbl" style="margin-bottom:4px">Дараагийн алхам</div><div style="font-weight:600">→ ${esc(p.next)}</div>`:''}</div>`).join('')||'<div class="empty">Анхны төслөө эхлүүлээрэй</div>'}</div>`;


/* ================= ЗОХИОЛЫН WORKSPACE (Obsidian маягийн) ================= */
const DT={
 chapter:['☩','Бүлэг','Бүлгүүд','#e0122f'],
 char:['♟','Дүр','Дүрүүд','#ffb02e'],
 place:['⌂','Газар','Газрууд','#4dc3ff'],
 event:['⧗','Үйл явдал','Он цагийн шугам','#b98cff'],
 lore:['✠','Дүрэм, домог','Ертөнцийн дүрэм','#4dff88'],
 note:['❖','Тэмдэглэл','Тэмдэглэлүүд','#bcaeb4']
};
const DTORD=['chapter','char','place','event','lore','note'];
const PROPS={
 chapter:[['pov','Хэний өнцгөөс (POV)'],['target','Зорилтот үгийн тоо','number']],
 char:[['role','Үүрэг'],['age','Нас'],['look','Төрх'],['trait','Зан чанар'],['goal','Зорилго'],['secret','Нууц']],
 place:[['where','Байршил'],['mood','Уур амьсгал']],
 event:[['era','Он / Үе'],['ord','Дараалал (тоо)','number'],['who','Оролцогчид']],
 lore:[['cat','Ангилал']],
 note:[]
};
const CSTAT={draft:'Ноорог',rev:'Засварлаж буй',done:'Дууссан'};
const TPL={
 char:'## Төрх\n\n## Зан чанар\n\n## Өнгөрсөн түүх\n\n## Харилцаа\n- [[ ]]\n',
 place:'## Тодорхойлолт\n\n## Түүх\n\n## Энд болсон үйл явдлууд\n- [[ ]]\n',
 event:'## Юу болсон бэ\n\n## Оролцогчид\n- [[ ]]\n\n## Үр дагавар\n',
 lore:'## Дүрэм\n\n## Хязгаарлалт\n\n## Жишээ\n',
 chapter:'',note:''
};
Object.assign(ui,{vault:'',doc:'',wv:'edit',edMode:'edit',sideTab:'links',mp:'edit',wsq:'',focus:false,gLocal:false,museOut:'',museBusy:false,museCtl:null,museQ:'',je:'',jnew:null,jPrev:false,jMood:'',jTag:'',jCal:'',ac:null});
const wc=t=>(String(t||'').trim().match(/\S+/g)||[]).length;
const vdocs=v=>S.docs.filter(d=>d.v===v);
const curDoc=()=>S.docs.find(d=>d.id===ui.doc&&d.v===ui.vault);
const findDoc=(t,v)=>{t=String(t).trim().toLowerCase();return S.docs.find(d=>(v==null||d.v===v)&&d.t.trim().toLowerCase()===t)};
const linksOf=b=>[...String(b||'').matchAll(/\[\[([^\]|\n]+)(?:\|[^\]\n]+)?\]\]/g)].map(m=>m[1].trim()).filter(Boolean);
const backlinks=d=>S.docs.filter(x=>x.v===d.v&&x.id!==d.id&&linksOf(x.body).some(t=>t.toLowerCase()===d.t.toLowerCase()));
const jBacklinks=d=>S.journal.filter(j=>linksOf(j.body).some(t=>t.toLowerCase()===d.t.toLowerCase()));
const tagsOf=b=>[...new Set([...String(b||'').matchAll(/(?:^|\s)#([\p{L}\p{N}_\-]+)/gu)].map(m=>m[1]))];
function unlinked(d){const t=d.t.trim();if(t.length<2)return[];const re=new RegExp('(^|[^\\p{L}\\[])'+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}\\]])','iu');
 return S.docs.filter(x=>x.v===d.v&&x.id!==d.id&&re.test(x.body.replace(/\[\[[^\]]*\]\]/g,'')))}
function propsTxt(d){return (PROPS[d.type]||[]).map(([k,l])=>d.props&&d.props[k]?`${l}: ${d.props[k]}`:'').filter(Boolean).join('; ')}
let saveT2;const saveSoon=()=>{clearTimeout(saveT2);saveT2=setTimeout(save,450)};
function wwAdd(n){if(n<=0)return;S.wwlog=S.wwlog||{};const d=dkey();S.wwlog[d]=(S.wwlog[d]||0)+n;const ks=Object.keys(S.wwlog).sort();while(ks.length>120)delete S.wwlog[ks.shift()]}
function wwStreak(){let n=0,d=new Date();const L=S.wwlog||{};if(!L[dkey(d)])d.setDate(d.getDate()-1);while(L[dkey(d)]){n++;d.setDate(d.getDate()-1)}return n}

/* ---------- Markdown ---------- */
function mdInline(s,vid){
 return s.replace(/`([^`]+)`/g,'<code>$1</code>')
  .replace(/\[\[([^\]|\n]+)(?:\|([^\]\n]+))?\]\]/g,(_,t,al)=>{const d=findDoc(t,vid);return `<a class="wlk ${d?'':'miss'}" data-a="openLink" data-t="${t.trim()}" title="${d?DT[d.type][1]:'Хараахан үүсээгүй — дарж үүсгэнэ'}">${al||t}</a>`})
  .replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>').replace(/(^|[^*\w])\*([^*\n]+)\*/g,'$1<i>$2</i>').replace(/~~([^~\n]+)~~/g,'<s>$1</s>')
  .replace(/==([^=\n]+)==/g,'<mark>$1</mark>')
  .replace(/(^|\s)#([\p{L}\p{N}_\-]+)/gu,'$1<span class="mtag">#$2</span>');
}
function md(src,vid){
 const lines=esc(src).split('\n'),out=[];let list=null,para=[];
 const fp=()=>{if(para.length){out.push('<p>'+mdInline(para.join('<br>'),vid)+'</p>');para=[]}},cl=()=>{if(list){out.push(`</${list}>`);list=null}};
 for(const l of lines){let m;
  if(/^\s*$/.test(l)){fp();cl();continue}
  if(m=l.match(/^(#{1,4})\s+(.*)/)){fp();cl();const n=m[1].length+1;out.push(`<h${n} class="mdh">${mdInline(m[2],vid)}</h${n}>`);continue}
  if(/^\s*(-{3,}|\*{3,})\s*$/.test(l)){fp();cl();out.push('<hr>');continue}
  if(m=l.match(/^&gt;\s?(.*)/)){fp();cl();out.push(`<blockquote>${mdInline(m[1],vid)}</blockquote>`);continue}
  if(m=l.match(/^\s*[-*]\s+(?:\[( |x)\]\s+)?(.*)/)){fp();if(list!=='ul'){cl();out.push('<ul>');list='ul'}out.push(`<li>${m[1]!=null?`<span class="cbx ${m[1]==='x'?'on':''}"></span>`:''}${mdInline(m[2],vid)}</li>`);continue}
  if(m=l.match(/^\s*\d+[.)]\s+(.*)/)){fp();if(list!=='ol'){cl();out.push('<ol>');list='ol'}out.push(`<li>${mdInline(m[1],vid)}</li>`);continue}
  cl();para.push(l)}
 fp();cl();return out.join('')||'<p class="muted">Хоосон байна.</p>';
}

/* ---------- Ертөнцүүдийн жагсаалт ---------- */
V.projects=()=>{
 if(ui.vault&&find('projects',ui.vault))return wsHTML();
 ui.vault='';
 const recent=[...S.docs].sort((a,b)=>(b.u||0)-(a.u||0)).slice(0,6);
 const ww=(S.wwlog||{})[dkey()]||0,goal=+S.wGoalW||500;
 return head('projects','Зохиолын workspace','Зохиол','Ертөнц бүр тусдаа сан. Бүлэг, дүр, газар, үйл явдлуудаа [[холбоос]]-оор хооронд нь холбож, бүхэл ертөнцөө нэг ой санамж болгон бүтээ.',`<button class="btn red" data-a="newProj">+ Шинэ ертөнц / төсөл</button>`)+
 `<div class="grid g4" style="margin-bottom:14px">
  <div class="pn stat tilt"><div class="lbl">Өнөөдөр бичсэн</div><b>${ww}<i>✒</i></b><div class="bar" style="margin-top:10px"><i style="width:${Math.min(100,ww/goal*100)}%"></i></div><small>Зорилт: ${goal} үг</small></div>
  <div class="pn stat tilt"><div class="lbl">Бичлэгийн цуваа</div><b>${wwStreak()}<i>🔥</i></b><small>Тасралтгүй өдөр</small></div>
  <div class="pn stat tilt"><div class="lbl">Нийт тэмдэглэл</div><b>${S.docs.length}<i>❖</i></b><small>${S.projects.length} ертөнц / төсөлд</small></div>
  <div class="pn stat tilt"><div class="lbl">Нийт үг</div><b>${S.docs.reduce((s,d)=>s+wc(d.body),0).toLocaleString()}<i>✠</i></b><small>Бүх зохиолд</small></div>
 </div>
 <div class="grid g2">${S.projects.map(p=>{const D=vdocs(p.id),cnt=t=>D.filter(d=>d.type===t).length,w=D.filter(d=>d.type==='chapter').reduce((s,d)=>s+wc(d.body),0);
  return `<div class="pn studs tilt vcard"><div class="row" style="justify-content:space-between"><span class="tag ${p.status==='active'?'hot':''}">${PSTAT[p.status]||p.status}</span><span class="row" style="gap:4px"><button class="ib" data-a="editProj" data-id="${p.id}" title="Засах">✎</button><button class="ib" data-a="delProj" data-id="${p.id}" title="Устгах">✕</button></span></div>
  <h3 style="font-size:30px;margin:14px 0 6px;cursor:pointer" data-a="openVault" data-id="${p.id}">${esc(p.t)}</h3><p class="muted" style="font-size:12.5px;margin:0 0 12px">${esc(p.desc||'')}</p>
  <div class="vstats">${DTORD.map(t=>`<span title="${DT[t][2]}"><i style="color:${DT[t][3]}">${DT[t][0]}</i>${cnt(t)}</span>`).join('')}<span class="muted">· ${w.toLocaleString()} үг</span></div>
  <div class="row" style="margin:12px 0"><div class="bar" style="flex:1"><i style="width:${+p.p||0}%"></i></div><b class="lbl" style="color:var(--acc)">${+p.p||0}%</b></div>
  ${p.next?`<div class="lbl" style="margin-bottom:4px">Дараагийн алхам</div><div style="font-weight:600;margin-bottom:12px">→ ${esc(p.next)}</div>`:''}
  <button class="btn red" style="width:100%" data-a="openVault" data-id="${p.id}">Workspace нээх →</button></div>`}).join('')||'<div class="empty">Анхны ертөнцөө үүсгээрэй</div>'}</div>
 ${recent.length?`<div class="pn" style="margin-top:14px"><h3><span class="g">⟲</span>Сүүлд засварласан</h3>${recent.map(d=>{const p=find('projects',d.v);return `<div class="li" style="cursor:pointer" data-a="openDoc" data-id="${d.id}"><i style="color:${DT[d.type][3]};font-style:normal;width:18px">${DT[d.type][0]}</i><div class="t"><b>${esc(d.t)}</b> <span class="muted" style="font-size:11.5px">· ${esc(p?p.t:'')}</span></div><span class="lbl">${wc(d.body)} үг</span></div>`}).join('')}</div>`:''}`;
};

/* ---------- Workspace ---------- */
function treeHTML(){
 const q=(ui.wsq||'').toLowerCase(),D=vdocs(ui.vault).filter(d=>!q||(d.t+' '+d.body).toLowerCase().includes(q));
 return `<div class="ws-new"><button class="btn sm red" data-a="newDocMenu">+ Шинэ</button><input class="in" id="wsq" placeholder="Хайх…" value="${esc(ui.wsq||'')}"></div>
 ${ui.newMenu?`<div class="newmenu">${DTORD.map(t=>`<button data-a="newDoc" data-id="${t}"><i style="color:${DT[t][3]}">${DT[t][0]}</i>${DT[t][1]}</button>`).join('')}</div>`:''}
 ${DTORD.map(t=>{let L=D.filter(d=>d.type===t);if(!L.length&&q)return'';L=t==='chapter'?L.sort((a,b)=>(a.ord||0)-(b.ord||0)):t==='event'?L.sort((a,b)=>(+(a.props||{}).ord||0)-(+(b.props||{}).ord||0)):L.sort((a,b)=>a.t.localeCompare(b.t));
  return `<details class="fold" ${ui['fo_'+t]===false?'':'open'} data-fold="${t}"><summary><i style="color:${DT[t][3]}">${DT[t][0]}</i>${DT[t][2]}<span>${L.length}</span><button class="fadd" data-a="newDoc" data-id="${t}" title="${DT[t][1]} нэмэх">+</button></summary>
  ${L.map(d=>`<div class="fi ${d.id===ui.doc?'on':''}" data-a="openDoc" data-id="${d.id}" draggable="true" title="Чирээд бичих талбарт оруулбал холбоос болно">${t==='chapter'?`<span class="cst ${d.st||'draft'}"></span>`:''}${esc(d.t)}</div>`).join('')||'<div class="fi muted" style="cursor:default">хоосон</div>'}</details>`}).join('')}
 ${!vdocs(ui.vault).length?`<div class="empty" style="margin-top:10px">Хоосон ертөнц.<br><br><button class="btn sm red" data-a="seedVault">Жишээ бүтэц үүсгэх</button></div>`:''}`;
}
function sideHTML(d){
 if(!d)return '<div class="empty">Тэмдэглэл сонгоно уу</div>';
 const tabs=[['links','Холбоос'],['props','Шинж'],['muse','✦ Муза']];
 let body='';
 if(ui.sideTab==='links'){
  const out=[...new Set(linksOf(d.body))],bl=backlinks(d),jb=jBacklinks(d),un=unlinked(d);
  body=`<div class="sl">Энд холбогдсон <b>${bl.length+jb.length}</b></div>${bl.map(x=>`<div class="lnk" data-a="openDoc" data-id="${x.id}"><i style="color:${DT[x.type][3]}">${DT[x.type][0]}</i><div><b>${esc(x.t)}</b><small>${esc(ctxSnip(x.body,d.t))}</small></div></div>`).join('')}${jb.map(j=>`<div class="lnk" data-a="jOpen" data-id="${j.id}"><i>☾</i><div><b>${esc(j.t||j.date)}</b><small>Өдрийн тэмдэглэл · ${esc(j.date)}</small></div></div>`).join('')||(!bl.length?'<div class="muted sm-note">Одоохондоо өөр тэмдэглэл энэ рүү холбогдоогүй.</div>':'')}
  <div class="sl">Эндээс гарсан <b>${out.length}</b></div>${out.map(t=>{const x=findDoc(t,d.v);return x?`<div class="lnk" data-a="openDoc" data-id="${x.id}"><i style="color:${DT[x.type][3]}">${DT[x.type][0]}</i><div><b>${esc(x.t)}</b></div></div>`:`<div class="lnk miss" data-a="openLink" data-t="${esc(t)}"><i>+</i><div><b>${esc(t)}</b><small>Үүсээгүй · дарж үүсгэнэ</small></div></div>`}).join('')||'<div class="muted sm-note">Текстэд [[Нэр]] гэж бичээд холбоос үүсгэнэ.</div>'}
  ${un.length?`<div class="sl">Холбоогүй дурдагдсан <b>${un.length}</b></div>${un.map(x=>`<div class="lnk"><i style="color:${DT[x.type][3]}">${DT[x.type][0]}</i><div style="flex:1"><b>${esc(x.t)}</b><small>Энэ нэр дурдагдсан ч холбоогүй</small></div><button class="btn sm" data-a="linkMention" data-id="${x.id}">Холбох</button></div>`).join('')}`:''}
  ${tagsOf(d.body).length?`<div class="sl">Шошго</div><div class="chips">${tagsOf(d.body).map(t=>`<button class="chip" data-a="tagSearch" data-id="${esc(t)}">#${esc(t)}</button>`).join('')}</div>`:''}`;
 }else if(ui.sideTab==='props'){
  body=`<div class="fld"><label class="lbl">Төрөл</label><select class="sel" data-ch="docType">${DTORD.map(t=>`<option value="${t}" ${d.type===t?'selected':''}>${DT[t][0]} ${DT[t][1]}</option>`).join('')}</select></div>
  ${d.type==='chapter'?`<div class="fld"><label class="lbl">Төлөв</label><div class="chips">${Object.entries(CSTAT).map(([k,l])=>`<button class="chip ${(d.st||'draft')===k?'on':''}" data-a="docSt" data-id="${k}">${l}</button>`).join('')}</div></div>`:''}
  ${(PROPS[d.type]||[]).map(([k,l,ty])=>`<div class="fld"><label class="lbl">${l}</label><input class="in" ${ty==='number'?'type="number"':''} data-pk="${k}" value="${esc((d.props||{})[k]||'')}"></div>`).join('')}
  <div class="sl">Мэдээлэл</div><div class="muted sm-note">${wc(d.body).toLocaleString()} үг · ${d.body.length.toLocaleString()} тэмдэгт · ~${Math.max(1,Math.round(wc(d.body)/200))} мин унших<br>Үүсгэсэн: ${d.c?new Date(d.c).toLocaleDateString():'—'} · Засварласан: ${d.u?new Date(d.u).toLocaleString():'—'}</div>
  <button class="btn" style="width:100%;margin-top:14px" data-a="delDoc">Тэмдэглэл устгах</button>`;
 }else{
  body=`<p class="muted sm-note" style="margin-top:0">Муза энэ ертөнцийн бүх тэмдэглэлийн нэрс, одоогийн тэмдэглэл, түүнтэй холбогдсон тэмдэглэлүүдийг ой санамж болгон уншиж хариулна.</p>
  ${!SMP?(HOSTED?'<div class="empty">Муза claude.ai дээр нээгдсэн үед ажиллана.</div>':'<div class="empty">Муза ажиллуулахын тулд <button class="btn sm" data-go="system">Тохиргоо → Синк ба AI</button> хэсэгт Anthropic API түлхүүрээ оруулна уу.</div>'):`
  <div class="mgrid"><button class="btn sm" data-a="muse" data-id="check">⚖ Зөрчил шалгах</button><button class="btn sm" data-a="muse" data-id="next">➜ Дараагийн үзэгдэл</button><button class="btn sm" data-a="muse" data-id="style">✒ Найруулга сайжруулах</button><button class="btn sm" data-a="muse" data-id="deepen">◈ Гүнзгийрүүлэх</button></div>
  <div class="row" style="margin-top:8px"><input class="in" id="museQ" placeholder="Музагаас асуух… (Enter)" value="${esc(ui.museQ||'')}"></div>
  ${ui.museBusy?`<div class="scanning"><i></i>Ертөнцийн ой санамжийг уншиж байна…<button class="btn sm" data-a="museStop" style="margin-left:auto">Зогсоох</button></div>`:''}
  <div class="museout md-view" id="museOut">${ui.museOut?md(ui.museOut,d.v):''}</div>
  ${ui.museOut&&!ui.museBusy?`<div class="row" style="flex-wrap:wrap;gap:6px;margin-top:8px"><button class="btn sm" data-a="museIns">Тэмдэглэлд нэмэх</button><button class="btn sm" data-a="museNew">Шинэ тэмдэглэл болгох</button><button class="btn sm" data-a="museCopy">Хуулах</button></div>`:''}`}`;
 }
 return `<div class="stabs">${tabs.map(([k,l])=>`<button class="${ui.sideTab===k?'on':''}" data-a="sideTab" data-id="${k}">${l}</button>`).join('')}</div><div class="sbody">${body}</div>`;
}
function ctxSnip(b,t){const i=b.toLowerCase().indexOf(('[['+t).toLowerCase());if(i<0)return b.slice(0,80);return (i>40?'…':'')+b.slice(Math.max(0,i-40),i+t.length+44).replace(/\n/g,' ')+'…'}
function timeHTML(){
 const E=vdocs(ui.vault).filter(d=>d.type==='event').sort((a,b)=>(+(a.props||{}).ord||0)-(+(b.props||{}).ord||0)||a.t.localeCompare(b.t));
 return `<div class="pn studs"><h3><span class="g">⧗</span>Он цагийн шугам<button class="btn sm red r" data-a="newDoc" data-id="event">+ Үйл явдал</button></h3>
 ${E.length?`<div class="tline">${E.map((e,i)=>`<div class="tev ${i%2?'r':'l'}"><div class="tdot"></div><div class="tcard" data-a="openDoc" data-id="${e.id}"><div class="lbl" style="color:var(--acc)">${esc((e.props||{}).era||'Он тодорхойгүй')}</div><b>${esc(e.t)}</b>${(e.props||{}).who?`<small>Оролцогчид: ${esc(e.props.who)}</small>`:''}<p>${esc(e.body.replace(/[#*>\[\]]/g,'').slice(0,140))}</p></div></div>`).join('')}</div>`:'<div class="empty">Үйл явдал алга. Үйл явдал бүрт “Дараалал” тоо өгвөл энд эрэмбэлэгдэнэ.</div>'}</div>`;
}
function manuHTML(){
 const C=vdocs(ui.vault).filter(d=>d.type==='chapter').sort((a,b)=>(a.ord||0)-(b.ord||0));
 const tot=C.reduce((s,d)=>s+wc(d.body),0);
 if(ui.readAll)return `<div class="pn reader"><div class="row" style="justify-content:space-between;margin-bottom:14px"><button class="btn sm" data-a="readAll" data-id="0">← Буцах</button><span class="lbl">${tot.toLocaleString()} үг · ~${Math.max(1,Math.round(tot/200))} мин</span></div>${C.map((d,i)=>`<h2 class="rch">${i+1}. ${esc(d.t)}</h2><div class="md-view">${md(d.body,d.v)}</div>`).join('<div class="orn">✠</div>')}</div>`;
 return `<div class="pn studs"><h3><span class="g">☩</span>Гар бичмэл<span class="lbl r">${C.length} бүлэг · ${tot.toLocaleString()} үг</span></h3>
 <div class="row" style="gap:8px;margin-bottom:12px;flex-wrap:wrap"><button class="btn sm red" data-a="newDoc" data-id="chapter">+ Бүлэг</button>${C.length?`<button class="btn sm" data-a="readAll" data-id="1">Бүтнээр унших</button>`:''}</div>
 ${C.map((d,i)=>{const n=wc(d.body),tg=+(d.props||{}).target||0;return `<div class="mrow"><span class="mno">${i+1}</span><div class="mt" data-a="openDoc" data-id="${d.id}"><b>${esc(d.t)}</b><small>${CSTAT[d.st||'draft']}${(d.props||{}).pov?' · '+esc(d.props.pov):''}</small></div><div class="mw">${n.toLocaleString()}${tg?` / ${tg.toLocaleString()}`:''} үг${tg?`<div class="bar"><i style="width:${Math.min(100,n/tg*100)}%"></i></div>`:''}</div><span class="cst ${d.st||'draft'}"></span><button class="ib" data-a="chMove" data-id="${d.id}|-1" ${i?'':'disabled'}>↑</button><button class="ib" data-a="chMove" data-id="${d.id}|1" ${i<C.length-1?'':'disabled'}>↓</button></div>`}).join('')||'<div class="empty">Бүлэг алга</div>'}</div>`;
}

/* ---------- Граф ---------- */
const GP={};let gAnim=0;
function drawGraph(){
 const cv=$('#gcv');if(!cv)return;cancelAnimationFrame(gAnim);
 const dpr=devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;const x=cv.getContext('2d');
 let D=vdocs(ui.vault);const E=[];D.forEach(a=>linksOf(a.body).forEach(t=>{const b=findDoc(t,ui.vault);if(b&&b.id!==a.id)E.push([a.id,b.id])}));
 if(ui.gLocal&&ui.doc){const keep=new Set([ui.doc]);E.forEach(([a,b])=>{if(a===ui.doc)keep.add(b);if(b===ui.doc)keep.add(a)});const k2=new Set(keep);E.forEach(([a,b])=>{if(keep.has(a))k2.add(b);if(keep.has(b))k2.add(a)});D=D.filter(d=>k2.has(d.id))}
 const ids=new Set(D.map(d=>d.id)),EE=E.filter(([a,b])=>ids.has(a)&&ids.has(b));
 const deg={};EE.forEach(([a,b])=>{deg[a]=(deg[a]||0)+1;deg[b]=(deg[b]||0)+1});
 const N=D.map((d,i)=>{const p=GP[d.id]||(GP[d.id]={x:(Math.random()-.5)*300,y:(Math.random()-.5)*300,vx:0,vy:0});return {d,p,r:5+Math.min(10,(deg[d.id]||0)*1.6)}});
 const byId={};N.forEach(n=>byId[n.d.id]=n);
 let view=GP.__v||(GP.__v={s:1,ox:0,oy:0}),alpha=1,drag=null,pan=null,hover=null,moved=false;
 const toW=(sx,sy)=>[(sx-W/2-view.ox)/view.s,(sy-H/2-view.oy)/view.s];
 function tick(){
  for(let i=0;i<N.length;i++){const a=N[i].p;for(let j=i+1;j<N.length;j++){const b=N[j].p;let dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy+.01;const f=2600/d2;const d=Math.sqrt(d2);dx/=d;dy/=d;a.vx+=dx*f;a.vy+=dy*f;b.vx-=dx*f;b.vy-=dy*f}}
  EE.forEach(([ai,bi])=>{const a=byId[ai].p,b=byId[bi].p;const dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy)||1,f=(d-110)*.012;a.vx+=dx/d*f*d*.05;a.vy+=dy/d*f*d*.05;b.vx-=dx/d*f*d*.05;b.vy-=dy/d*f*d*.05});
  N.forEach(n=>{const p=n.p;p.vx-=p.x*.004;p.vy-=p.y*.004;if(drag&&drag.n===n)return;p.x+=p.vx*alpha*.5;p.y+=p.vy*alpha*.5;p.vx*=.55;p.vy*=.55});
 }
 function paint(){
  x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);x.save();x.translate(W/2+view.ox,H/2+view.oy);x.scale(view.s,view.s);
  const hl=hover?new Set([hover.d.id,...EE.filter(e=>e.includes(hover.d.id)).flat()]):null;
  EE.forEach(([a,b])=>{const A=byId[a].p,B=byId[b].p;x.strokeStyle=hl&&hl.has(a)&&hl.has(b)?'rgba(255,60,90,.9)':'rgba(220,200,210,.22)';x.lineWidth=(hl&&hl.has(a)&&hl.has(b)?1.8:1)/view.s;x.beginPath();x.moveTo(A.x,A.y);x.lineTo(B.x,B.y);x.stroke()});
  N.forEach(n=>{const c=DT[n.d.type][3],dim=hl&&!hl.has(n.d.id);x.globalAlpha=dim?.25:1;x.shadowColor=c;x.shadowBlur=n.d.id===ui.doc||n===hover?18:8;x.fillStyle=c;x.beginPath();x.arc(n.p.x,n.p.y,n.r,0,7);x.fill();
   if(n.d.id===ui.doc){x.shadowBlur=0;x.strokeStyle='#fff';x.lineWidth=2/view.s;x.beginPath();x.arc(n.p.x,n.p.y,n.r+4,0,7);x.stroke()}
   x.shadowBlur=0;if(view.s>.55||n===hover||n.r>9){x.fillStyle=dim?'rgba(240,230,235,.3)':'#efe6ea';x.font=`${12/Math.max(.8,view.s)}px Manrope,sans-serif`;x.textAlign='center';x.fillText(n.d.t.slice(0,26),n.p.x,n.p.y+n.r+14/Math.max(.8,view.s))}x.globalAlpha=1});
  x.restore();
  if(!N.length){x.fillStyle='#bcaeb4';x.font='14px Manrope';x.textAlign='center';x.fillText('Тэмдэглэл алга',W/2,H/2)}
 }
 function fit(){if(!N.length)return;let a=1e9,b=1e9,c=-1e9,d=-1e9;N.forEach(n=>{a=Math.min(a,n.p.x-n.r);b=Math.min(b,n.p.y-n.r);c=Math.max(c,n.p.x+n.r);d=Math.max(d,n.p.y+n.r+16)});
  const s=Math.min(2.2,(W-90)/Math.max(1,c-a),(H-90)/Math.max(1,d-b));view.s=Math.max(.3,s);view.ox=-(a+c)/2*view.s;view.oy=-(b+d)/2*view.s}
 function loop(){if(alpha>.02||drag){tick();alpha*=.985}if(!view.fitted&&alpha<.09){fit();view.fitted=true}paint();gAnim=requestAnimationFrame(loop)}
 const hit=(sx,sy)=>{const [wx,wy]=toW(sx,sy);return N.find(n=>(n.p.x-wx)**2+(n.p.y-wy)**2<(n.r+6)**2)};
 const pos=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 cv.onpointerdown=e=>{const [sx,sy]=pos(e);const n=hit(sx,sy);moved=false;try{cv.setPointerCapture(e.pointerId)}catch(_){}if(n){drag={n};alpha=Math.max(alpha,.4)}else pan={sx,sy,ox:view.ox,oy:view.oy}};
 cv.onpointermove=e=>{const [sx,sy]=pos(e);if(drag){const [wx,wy]=toW(sx,sy);drag.n.p.x=wx;drag.n.p.y=wy;moved=true;alpha=Math.max(alpha,.3)}else if(pan){view.ox=pan.ox+sx-pan.sx;view.oy=pan.oy+sy-pan.sy;if(Math.abs(sx-pan.sx)+Math.abs(sy-pan.sy)>4)moved=true}else{const h=hit(sx,sy);if(h!==hover){hover=h;cv.style.cursor=h?'pointer':'grab'}}};
 cv.onpointerup=e=>{if(drag&&!moved){ui.doc=drag.n.d.id;ui.wv='edit';ui.mp='edit';route()}drag=null;pan=null};
 cv.onwheel=e=>{e.preventDefault();view.fitted=true;const k=e.deltaY<0?1.12:.89;view.s=Math.min(3,Math.max(.25,view.s*k))};
 loop();
}

/* ---------- Редактор: оролт, autocomplete ---------- */
function wsAfter(){
 if(ui.wv==='graph'){setTimeout(drawGraph,20);return}
 wireSplit();const _ta=$('#edBody');if(_ta){autoH(_ta);edStatus(_ta);const et=$('.etl .et.on');et&&et.scrollIntoView({block:'nearest',inline:'nearest'})}
 const ta=$('#edBody');if(ta&&ui.caret!=null){try{ta.focus();ta.setSelectionRange(ui.caret,ui.caret)}catch(e){}ui.caret=null}
 document.querySelectorAll('details.fold').forEach(el=>el.ontoggle=()=>{ui['fo_'+el.dataset.fold]=el.open});
}
function updPrev(){const d=curDoc();const pv=$('#edPrev');if(d&&pv)pv.innerHTML=md(d.body,d.v)}
let sideT;
function onEdInput(ta){
 const d=curDoc();if(!d)return;const old=wc(d.body);d.body=ta.value;d.u=Date.now();const n=wc(d.body);if(d.type==='chapter'||d.type==='note'||true)wwAdd(n-old);
 const w=$('#edWc');if(w)w.textContent=n.toLocaleString()+' үг';const tg=$('#edTg');if(tg)tg.style.width=Math.min(100,n/(+(d.props||{}).target||1)*100)+'%';
 const sv=$('#edSaved');if(sv)sv.textContent='Хадгалж байна…';saveSoon();setTimeout(()=>{const s=$('#edSaved');if(s)s.textContent='Хадгалагдсан'},900);
 clearTimeout(sideT);sideT=setTimeout(()=>{updPrev();const r=$('.ws-r');if(r&&ui.sideTab==='links')r.innerHTML=sideHTML(d)},500);
 acCheck(ta);autoH(ta);edStatus(ta);
}
function acCheck(ta){
 const pop=$('#acPop');if(!pop)return;const pre=ta.value.slice(0,ta.selectionStart),m=pre.match(/\[\[([^\]\n|]*)$/);
 if(!m){pop.classList.remove('on');ui.ac=null;return}
 const q=m[1].toLowerCase(),L=vdocs(ui.vault).filter(d=>d.id!==ui.doc&&d.t.toLowerCase().includes(q)).slice(0,8);
 ui.ac={q:m[1],L,i:0,start:pre.length-m[1].length};
 pop.innerHTML=L.map((d,i)=>`<div class="aci ${i===0?'on':''}" data-a="acPick" data-id="${d.id}"><i style="color:${DT[d.type][3]}">${DT[d.type][0]}</i>${esc(d.t)}</div>`).join('')+(m[1].trim()?`<div class="aci new ${L.length?'':'on'}" data-a="acPick" data-id="__new">＋ Шинэ: “${esc(m[1].trim())}”</div>`:'');
 if(!L.length&&!m[1].trim()){pop.classList.remove('on');return}
 pop.classList.add('on');placeAC(ta);
}
function acInsert(title){
 const ta=$('#edBody');if(!ta||!ui.ac)return;const s=ui.ac.start,e=ta.selectionStart;let after=ta.value.slice(e);if(after.startsWith(']]'))after=after.slice(2);
 ta.value=ta.value.slice(0,s)+title+']]'+after;const c=s+title.length+2;ta.setSelectionRange(c,c);ta.focus();$('#acPop').classList.remove('on');ui.ac=null;onEdInput(ta);
}
function fmtTA(ta,k){
 const s=ta.selectionStart,e=ta.selectionEnd,v=ta.value,sel=v.slice(s,e);let ins,cs,ce;
 const wrap=(a,b,ph)=>{const t=sel||ph;ins=a+t+b;cs=s+a.length;ce=cs+t.length};
 const line=(p)=>{const ls=v.lastIndexOf('\n',s-1)+1;ta.setRangeText(p,ls,ls,'end');return true};
 if(k==='b')wrap('**','**','тод');else if(k==='i')wrap('*','*','налуу');else if(k==='hl')wrap('==','==','тодруулга');else if(k==='link')wrap('[[',']]','Нэр');
 else if(k==='h'){line('## ');}else if(k==='ul'){line('- ');}else if(k==='q'){line('> ');}else if(k==='hr'){ins='\n\n---\n\n';cs=ce=s+ins.length}
 if(ins!=null){ta.setRangeText(ins,s,e,'end');ta.setSelectionRange(cs,ce)}ta.focus();ta.dispatchEvent(new Event('input',{bubbles:true}));
}

/* ---------- Муза (AI, ертөнцийн ой санамжтай) ---------- */
async function muse(kind){
 const d=curDoc();if(!d||!SMP||ui.museBusy)return;const p=find('projects',d.v);const all=vdocs(d.v);
 const linked=[...new Set([...linksOf(d.body).map(t=>findDoc(t,d.v)),...backlinks(d)])].filter(Boolean).slice(0,8);
 const sel=(()=>{const ta=$('#edBody');return ta&&ta.selectionEnd>ta.selectionStart?ta.value.slice(ta.selectionStart,ta.selectionEnd):''})();
 const T={check:'Check the CURRENT NOTE for contradictions or continuity errors against the LINKED NOTES and the notes index (names, ages, places, timeline order, rules of the world). List each problem with where it is and a fix. If none, say so briefly.',
  next:'Based on everything known, suggest 3 distinct possible next scenes or developments for the CURRENT NOTE. For each: a short title, 2–3 sentences, and which existing notes it involves.',
  style:`Improve the Mongolian prose style of ${sel?'this SELECTED PASSAGE':'the last paragraph of the CURRENT NOTE'} while keeping meaning, voice and facts. Return the rewritten passage first, then 2–3 short bullet notes on what changed.${sel?'\nSELECTED PASSAGE:\n'+sel.slice(0,4000):''}`,
  deepen:'Suggest how to deepen the CURRENT NOTE: missing details, sensory elements, motivations, conflicts and connections to other notes (name them as [[Title]]). Use short bullet points grouped by heading.',
  ask:'Answer the author\'s QUESTION using the world memory below: '+(ui.museQ||'')}[kind];
 const prompt=`You are "Муза", a writing partner for a Mongolian author building a fictional world and novel called "${p.t}".
Treat the notes below as the world's shared memory. Stay consistent with them; never invent facts that contradict them; if something is not in the notes, say it is not yet defined and offer options.
Reply in natural, literary Mongolian (Cyrillic). Use concise markdown (## headings, - bullets). When you mention an existing note, write it as [[Exact Title]].

TASK: ${T}

WORLD DESCRIPTION: ${p.desc||'-'}
NOTES INDEX (${all.length}):
${all.map(x=>`- [${DT[x.type][1]}] ${x.t}${propsTxt(x)?' — '+propsTxt(x):''}`).join('\n').slice(0,7000)}

CURRENT NOTE — [${DT[d.type][1]}] ${d.t}${propsTxt(d)?' ('+propsTxt(d)+')':''}:
${d.body.length>12000?'…'+d.body.slice(-12000):d.body||'(empty)'}

LINKED NOTES:
${linked.map(x=>`### [${DT[x.type][1]}] ${x.t}${propsTxt(x)?' ('+propsTxt(x)+')':''}\n${x.body.slice(0,2500)}`).join('\n\n')||'(none)'}`;
 ui.museBusy=true;ui.museOut='';ui.museCtl=new AbortController();ui.sideTab='muse';rerSide();
 try{const r=await SMP(prompt,{signal:ui.museCtl.signal,cache:false,onText:({text})=>{ui.museOut=text;const o=$('#museOut');if(o)o.innerHTML=md(text,d.v)}});ui.museOut=r.text}
 catch(e){if(e&&e.text)ui.museOut=e.text;if(e&&e.code!=='cancelled')toast(aiErr(e&&e.code)||'Муза хариулж чадсангүй')}
 ui.museBusy=false;ui.museCtl=null;rerSide();
}
function rerSide(){const r=$('.ws-r');const d=curDoc();if(r)r.innerHTML=sideHTML(d);else route()}

/* ---------- Үйлдлүүд ---------- */
function newDoc(type,title,vid){
 vid=vid||ui.vault;const base=title||(type==='chapter'?`${vdocs(vid).filter(d=>d.type==='chapter').length+1}-р бүлэг`:'Шинэ '+DT[type][1].toLowerCase());
 let t=base,i=2;while(findDoc(t,vid))t=base+' '+(i++);
 const ord=Math.max(0,...vdocs(vid).filter(d=>d.type==='chapter').map(d=>d.ord||0))+1;
 const d={id:uid(),v:vid,type,t,body:TPL[type]||'',props:{},ord:type==='chapter'?ord:0,st:'draft',c:Date.now(),u:Date.now()};
 S.docs.push(d);save();return d;
}
Object.assign(A,{
 openVault:id=>{for(const k in GP)delete GP[k];ui.vault=id;ui.doc='';ui.wv='edit';ui.mp=innerWidth<=860?'files':'edit';ui.museOut='';const D=vdocs(id).sort((a,b)=>(b.u||0)-(a.u||0));if(D[0]&&innerWidth>860)ui.doc=D[0].id;route();scrollTo({top:0})},
 closeVault:()=>{ui.vault='';ui.doc='';ui.focus=false;save();route()},
 openDoc:id=>{const d=S.docs.find(x=>x.id===id);if(!d)return;ui.vault=d.v;ui.doc=id;ui.wv='edit';ui.mp='edit';ui.museOut='';if(cur()!=='projects')go('projects');else route();if(innerWidth<=860)scrollTo({top:0})},
 openLink:(_,el)=>{const t=el.dataset.t;const vid=cur()==='projects'&&ui.vault?ui.vault:null;let d=findDoc(t,vid);
  if(!d&&vid){d=newDoc('note',t,vid);toast('“'+t+'” шинээр үүслээ')}
  if(!d){toast('“'+t+'” нэртэй тэмдэглэл олдсонгүй');return}A.openDoc(d.id)},
 newDocMenu:()=>{ui.newMenu=!ui.newMenu;const l=$('.ws-l');if(l)l.innerHTML=treeHTML()},
 newDoc:(t,b,e)=>{e&&e.preventDefault&&e.preventDefault();e&&e.stopPropagation&&e.stopPropagation();ui.newMenu=false;const d=newDoc(t);ui.doc=d.id;ui.wv='edit';ui.mp='edit';route();setTimeout(()=>{const ti=$('#edTitle');ti&&(ti.focus(),ti.select())},40)},
 seedVault:()=>{const p=find('projects',ui.vault),v=ui.vault;
  const mk=(type,t,body,props)=>{const d=newDoc(type,t,v);d.body=body;d.props=props||{};return d};
  mk('note',p.t+' — Нүүр',`# ${p.t}\n\nЭнэ бол ертөнцийн төв тэмдэглэл. Бүх гол хэсгүүд эндээс салбарлана.\n\n## Гол баатрууд\n- [[Гол баатар]]\n\n## Газрууд\n- [[Эхлэлийн газар]]\n\n## Түүх\n- [[Эхлэл]]\n- [[1-р бүлэг]]\n\n## Дүрэм\n- [[Ертөнцийн үндсэн дүрэм]]\n`);
  mk('char','Гол баатар',TPL.char,{role:'Гол дүр'});mk('place','Эхлэлийн газар',TPL.place);mk('event','Эхлэл',TPL.event,{era:'Эхэн үе',ord:'1'});mk('lore','Ертөнцийн үндсэн дүрэм',TPL.lore);
  const c=mk('chapter','1-р бүлэг','[[Гол баатар]] [[Эхлэлийн газар]]-т…\n');ui.doc=c.id;save();route();toast('Жишээ бүтэц үүслээ. Нэр, агуулгыг өөрийнхөөрөө солиорой')},
 sideTab:id=>{ui.sideTab=id;rerSide()},
 edMode:id=>{ui.edMode=id;route()},
 focusMode:()=>{ui.focus=!ui.focus;route()},
 mPane:id=>{ui.mp=id;route();scrollTo({top:0})},
 wsView:id=>{ui.wv=id;ui.readAll=false;route()},
 gLocal:id=>{ui.gLocal=id==='1';GP.__v=null;route()},
 readAll:id=>{ui.readAll=id==='1';route();scrollTo({top:0})},
 chMove:id=>{const [i,dir]=id.split('|');const C=vdocs(ui.vault).filter(d=>d.type==='chapter').sort((a,b)=>(a.ord||0)-(b.ord||0));C.forEach((d,k)=>d.ord=k+1);const k=C.findIndex(d=>d.id===i),j=k+(+dir);if(C[j]){[C[k].ord,C[j].ord]=[C[j].ord,C[k].ord];save();route()}},
 docSt:id=>{const d=curDoc();d.st=id;d.u=Date.now();save();route()},
 docType:(_,el)=>{const d=curDoc();d.type=el.value;d.u=Date.now();save();route()},
 delDoc:(_,b)=>confirmDel(b,()=>{const d=curDoc();S.docs=S.docs.filter(x=>x!==d);ui.doc='';save();route();toast('Устгагдлаа')}),
 fmt:id=>{const ta=$('#edBody')||$('#jBody');if(ta)fmtTA(ta,id)},
 acPick:id=>{if(id==='__new'){const t=ui.ac.q.trim();if(!findDoc(t,ui.vault))newDoc('note',t);acInsert(t)}else{const d=S.docs.find(x=>x.id===id);d&&acInsert(d.t)}},
 linkMention:id=>{const d=curDoc(),x=S.docs.find(y=>y.id===id);const re=new RegExp('(^|[^\\p{L}\\[])('+d.t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?![\\p{L}\\]])','iu');x.body=x.body.replace(re,'$1[[$2]]');x.u=Date.now();save();rerSide();toast('“'+x.t+'”-д холбоос нэмэгдлээ')},
 tagSearch:id=>{ui.wsq='#'+id;ui.mp='files';route()},
 muse:id=>muse(id),
 museStop:()=>ui.museCtl&&ui.museCtl.abort(),
 museCopy:async()=>{try{await navigator.clipboard.writeText(ui.museOut);toast('Хуулагдлаа')}catch(e){toast('Хуулж чадсангүй')}},
 museIns:()=>{const d=curDoc();d.body=d.body.replace(/\s*$/,'')+'\n\n> ✦ Муза\n'+ui.museOut.split('\n').map(l=>'> '+l).join('\n')+'\n';d.u=Date.now();save();route();toast('Тэмдэглэлийн төгсгөлд нэмэгдлээ')},
 museNew:()=>{const d=curDoc();const n=newDoc('note','Муза — '+d.t);n.body=`Эх сурвалж: [[${d.t}]]\n\n`+ui.museOut;save();ui.doc=n.id;route()},
 newProj:()=>openForm('Шинэ ертөнц / төсөл',pF,{status:'idea',p:0},o=>{const p={id:uid(),...o,p:+o.p};S.projects.push(p);setTimeout(()=>A.openVault(p.id),50)}),
 delProj:(id,b)=>confirmDel(b,()=>{const n=vdocs(id).length;S.docs=S.docs.filter(d=>d.v!==id);del('projects',id);if(n)toast(n+' тэмдэглэлийн хамт устгагдлаа')}),
});


/* ---- input listeners ---- */
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='edBody'){onEdInput(el);return}
 if(el.id==='edTitle'){const d=curDoc();if(!d)return;const old=d.t,nt=el.value.trim();if(!nt)return;
  if(findDoc(nt,d.v)&&findDoc(nt,d.v)!==d)return;
  clearTimeout(el._t);el._t=setTimeout(()=>{ /* хуучин нэрээр холбогдсон холбоосуудыг шинэчилнэ */
   const re=new RegExp('\\[\\[\\s*'+old.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*(\\|[^\\]]*)?\\]\\]','gi');let n=0;
   S.docs.forEach(x=>{if(x.v===d.v&&x!==d&&re.test(x.body)){x.body=x.body.replace(re,(m,al)=>'[['+nt+(al||'')+']]');n++}});
   d.t=nt;d.u=Date.now();save();const l=$('.ws-l');if(l)l.innerHTML=treeHTML();if(n)toast(n+' тэмдэглэл дэх холбоос шинэчлэгдлээ')},700);return}
 if(el.dataset.pk){const d=curDoc();if(!d)return;d.props=d.props||{};d.props[el.dataset.pk]=el.value;d.u=Date.now();saveSoon();return}
 if(el.id==='wsq'){ui.wsq=el.value;const l=$('.ws-l');if(l){const pos=el.selectionStart;l.innerHTML=treeHTML();const n=$('#wsq');n.focus();n.setSelectionRange(pos,pos)}return}
 if(el.id==='museQ'){ui.museQ=el.value;return}
 if(el.id==='jBody'||el.dataset.jf){const J=jCur();if(!J)return;if(el.id==='jBody')J.body=el.value;else J[el.dataset.jf]=el.value;jCommit();saveSoon();
  const w=$('#jWc');if(w)w.textContent=wc(J.body)+' үг';const s=$('#jSaved');if(s){s.textContent='Хадгалж байна…';setTimeout(()=>{s.textContent='Хадгалагдсан'},900)}return}
},true);
document.addEventListener('keydown',e=>{
 const el=e.target;
 if(el.id==='edBody'||el.id==='jBody'){
  if(el.id==='edBody'&&ui.ac&&$('#acPop.on')){const items=[...document.querySelectorAll('#acPop .aci')];
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();ui.ac.i=(ui.ac.i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;items.forEach((x,i)=>x.classList.toggle('on',i===ui.ac.i));return}
   if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();e.stopImmediatePropagation();const it=items[ui.ac.i];it&&A.acPick(it.dataset.id);return}
   if(e.key==='Escape'){e.stopImmediatePropagation();$('#acPop').classList.remove('on');ui.ac=null;return}}
  if((e.ctrlKey||e.metaKey)&&(e.key==='b'||e.key==='i')){e.preventDefault();fmtTA(el,e.key);return}
 }
 if(el.id==='museQ'&&e.key==='Enter'&&el.value.trim()){e.preventDefault();muse('ask');return}
},true);
document.addEventListener('click',e=>{if(!e.target.closest('#acPop')&&!e.target.closest('#edBody')){const p=$('#acPop');p&&p.classList.remove('on')}},true);

function editorHTML(d){
 if(!d){const D=vdocs(ui.vault);return `${tabsHTML()}<div class="ed-empty">${D.length?'Зүүн талаас тэмдэглэл сонгох, эсвэл <b>Ctrl + O</b> дарж нэрээр нь хайж нээнэ үү.':'Энэ ертөнц хоосон байна. Эхний бүлэг, дүр, газраа үүсгээрэй.'}<div class="row" style="justify-content:center;margin-top:16px;flex-wrap:wrap;gap:8px">${DTORD.slice(0,4).map(t=>`<button class="btn sm" data-a="newDoc" data-id="${t}">${DT[t][0]} ${DT[t][1]}</button>`).join('')}</div></div>`}
 const target=+(d.props||{}).target||0,n=wc(d.body);
 const desk=innerWidth>860,modes=[['edit','Засах'],['read','Унших']];if(innerWidth>1100)modes.push(['split','Хуваах']);
 const mode=ui.edMode==='split'&&innerWidth<=1100?'edit':ui.edMode;
 const fs=+S.edFs||18;
 return `${tabsHTML()}<div class="ed-scroll"><div class="ed-inner ${S.edWide?'wide':''}" style="--efs:${fs}px">
 <div class="ed-head"><span class="dtype" style="--c:${DT[d.type][3]}">${DT[d.type][0]} ${DT[d.type][1]}</span><input class="ed-title" id="edTitle" value="${esc(d.t)}" placeholder="Гарчиг"></div>
 <div class="ed-bar"><div class="tb">${[['b','<b>B</b>','Тод · Ctrl+B'],['i','<i>I</i>','Налуу · Ctrl+I'],['h','H','Гарчиг'],['ul','•','Жагсаалт'],['q','❝','Ишлэл'],['link','[[ ]]','Холбоос · [[ бичихэд ч гарна'],['hl','▮','Тодруулах'],['hr','—','Хэсэг заагч']].map(([k,l,t])=>`<button data-a="fmt" data-id="${k}" title="${t}">${l}</button>`).join('')}</div>
  <div class="seg">${modes.map(([k,l])=>`<button class="${mode===k?'on':''}" data-a="edMode" data-id="${k}" title="${k==='edit'||k==='read'?'Ctrl+E':'Ctrl+\\'}">${l}</button>`).join('')}</div>
  ${desk?`<div class="tb"><button data-a="edFs" data-id="-1" title="Үсэг жижигрүүлэх">A−</button><button data-a="edFs" data-id="1" title="Үсэг томруулах">A+</button><button data-a="edWide" title="Мөрийн өргөн">${S.edWide?'⇥⇤':'⇤⇥'}</button></div>`:''}
  <button class="ib" data-a="focusMode" title="Төвлөрлийн горим · Ctrl+.">${ui.focus?'⤡':'⤢'}</button></div>
 <div class="ed-main ${mode}">
  ${mode!=='read'?`<div class="ta-wrap"><textarea id="edBody" class="ed-ta" spellcheck="false" placeholder="${d.type==='chapter'?'Энд бүлгээ бич… [[ гэж бичихэд холбоос санал болгоно':'Энд бич… [[Нэр]] гэж холбоно, #шошго гэж ангилна'}">${esc(d.body)}</textarea><div id="acPop" class="acpop"></div></div>`:''}
  ${mode!=='edit'?`<div class="md-view ed-read" id="edPrev">${md(d.body,d.v)}</div>`:''}
 </div></div></div>
 <div class="ed-foot"><span id="edWc">${n.toLocaleString()} үг</span><span id="edSel" class="muted"></span><span id="edPos" class="muted"></span>${target?`<div class="bar" style="flex:1;max-width:200px"><i id="edTg" style="width:${Math.min(100,n/target*100)}%"></i></div><span>${target.toLocaleString()} зорилт</span>`:''}<span class="sp"></span><span class="muted">~${Math.max(1,Math.round(n/200))} мин</span><span id="edSaved" class="muted">Хадгалагдсан</span></div>`;
}
function tabsHTML(){
 ui.tabs=(ui.tabs||[]).filter(id=>S.docs.some(d=>d.id===id&&d.v===ui.vault));
 if(innerWidth<=860)return '';
 return `<div class="etabs"><button class="ib" data-a="histGo" data-id="-1" title="Буцах · Ctrl+Alt+←" ${ui.hi>0?'':'disabled'}>‹</button><button class="ib" data-a="histGo" data-id="1" title="Урагшлах · Ctrl+Alt+→" ${ui.hi<ui.hist.length-1?'':'disabled'}>›</button>
 <div class="etl">${ui.tabs.map(id=>{const d=S.docs.find(x=>x.id===id);return `<div class="et ${id===ui.doc?'on':''}" data-a="openDoc" data-id="${id}" title="${esc(d.t)}"><i style="color:${DT[d.type][3]}">${DT[d.type][0]}</i><span>${esc(d.t)}</span><button data-a="tabClose" data-id="${id}" title="Хаах">×</button></div>`}).join('')}</div>
 <button class="ib" data-a="qsOpen" title="Хурдан нээх · Ctrl+O">⌕</button><button class="ib" data-a="keysHelp" title="Товчлолууд">⌨</button></div>`;
}
function wsHTML(){
 const p=find('projects',ui.vault),d=curDoc();
 const D=vdocs(ui.vault),words=D.filter(x=>x.type==='chapter').reduce((s,x)=>s+wc(x.body),0);
 const views=[['edit','✎ Бичих'],['graph','◎ Граф'],['time','⧗ Он цаг'],['manu','☩ Гар бичмэл']];
 let main='';
 if(ui.wv==='graph')main=`<div class="pn gpanel"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px"><div class="legend">${DTORD.map(t=>`<span><i style="background:${DT[t][3]}"></i>${DT[t][2]}</span>`).join('')}</div><div class="chips"><button class="chip ${!ui.gLocal?'on':''}" data-a="gLocal" data-id="0">Бүхэл ертөнц</button><button class="chip ${ui.gLocal?'on':''}" data-a="gLocal" data-id="1" ${d?'':'disabled'}>Зөвхөн ${d?esc(d.t):'сонгосон'}</button></div></div><canvas id="gcv"></canvas><div class="lbl" style="text-align:center;margin-top:6px">Цэг дээр дарж нээнэ · чирж байрлуулна · хоосон хэсгийг чирж гүйлгэнэ · хулганы дугуйгаар томруулна</div></div>`;
 else if(ui.wv==='time')main=timeHTML();
 else if(ui.wv==='manu')main=manuHTML();
 else main=`<div class="ws ${ui.focus?'focus':''} ${ui.hideL?'nol':''} ${ui.hideR?'nor':''} mp-${ui.mp}" style="--wl:${+S.wsL||260}px;--wr:${+S.wsR||330}px">
  <div class="ws-l pn">${treeHTML()}</div><div class="splt" data-s="l" title="Чирж өргөнийг тохируулна · давхар дарж нуух"></div>
  <section class="ws-c pn">${editorHTML(d)}</section><div class="splt" data-s="r" title="Чирж өргөнийг тохируулна · давхар дарж нуух"></div>
  <div class="ws-r pn">${sideHTML(d)}</div></div>`;
 return `<div class="ws-top"><button class="btn sm" data-a="closeVault">← Бүх ертөнц</button><div class="ws-name"><small>Зохиолын workspace</small><b>${esc(p.t)}</b></div>
 <div class="seg wsv">${views.map(([k,l])=>`<button class="${ui.wv===k?'on':''}" data-a="wsView" data-id="${k}">${l}</button>`).join('')}</div>
 ${ui.wv==='edit'&&innerWidth>860?`<div class="tb"><button data-a="paneT" data-id="l" class="${ui.hideL?'':'on'}" title="Файлын самбар · Ctrl+[">◧</button><button data-a="paneT" data-id="r" class="${ui.hideR?'':'on'}" title="Холбоосын самбар · Ctrl+]">◨</button></div>`:''}
 <div class="ws-meta">${D.length} тэмдэглэл · ${words.toLocaleString()} үг · өнөөдөр <b style="color:var(--acc)">${(S.wwlog||{})[dkey()]||0}</b> / ${+S.wGoalW||500}</div></div>
 ${ui.wv==='edit'?`<div class="mseg"><button class="${ui.mp==='files'?'on':''}" data-a="mPane" data-id="files">☰ Файлууд</button><button class="${ui.mp==='edit'?'on':''}" data-a="mPane" data-id="edit">✎ Бичих</button><button class="${ui.mp==='side'?'on':''}" data-a="mPane" data-id="side">⟷ Холбоос · Муза</button></div>`:''}
 ${main}`;
}
/* ---- outline ---- */
function outlineHTML(d){
 const H=[];let pos=0;d.body.split('\n').forEach((l,i)=>{const m=l.match(/^(#{1,4})\s+(.*)/);if(m)H.push({lv:m[1].length,t:m[2],pos,i});pos+=l.length+1});
 return H.length?H.map(h=>`<div class="oln" style="padding-left:${(h.lv-1)*14+8}px" data-a="olGo" data-id="${h.pos}|${h.i}">${esc(h.t.replace(/[*=\[\]]/g,''))}</div>`).join(''):'<div class="muted sm-note">Гарчиг алга. “## Гарчиг” гэж бичвэл энд бүтэц үүснэ.</div>';
}
/* ---- caret coords for autocomplete ---- */
function caretXY(ta){
 const cs=getComputedStyle(ta),m=document.createElement('div');
 ['boxSizing','width','paddingTop','paddingRight','paddingBottom','paddingLeft','borderTopWidth','borderLeftWidth','fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','wordSpacing','whiteSpace','overflowWrap'].forEach(k=>m.style[k]=cs[k]);
 m.style.position='absolute';m.style.visibility='hidden';m.style.whiteSpace='pre-wrap';m.style.overflowWrap='break-word';m.style.top='0';m.style.left='-9999px';
 m.textContent=ta.value.slice(0,ta.selectionStart);const sp=document.createElement('span');sp.textContent='​';m.appendChild(sp);document.body.appendChild(m);
 const x=sp.offsetLeft,y=sp.offsetTop+parseFloat(cs.lineHeight||'28');m.remove();return {x,y:y-ta.scrollTop}
}
function placeAC(ta){const pop=$('#acPop');if(!pop||innerWidth<=860)return;const {x,y}=caretXY(ta);pop.style.left=Math.min(Math.max(8,x),ta.clientWidth-300)+'px';pop.style.right='auto';pop.style.width='300px';pop.style.top=Math.min(y+6,ta.clientHeight-40)+'px'}
/* ---- status bar ---- */
function edStatus(ta){const s=ta.selectionStart,e=ta.selectionEnd,pre=ta.value.slice(0,s),ln=pre.split('\n').length,col=s-pre.lastIndexOf('\n');
 const a=$('#edPos');if(a)a.textContent=`Мөр ${ln}, ${col}`;const b=$('#edSel');if(b)b.textContent=e>s?`· сонгосон ${wc(ta.value.slice(s,e))} үг`:''}
/* ---- history & tabs ---- */
function pushHist(id){if(ui.navHist){ui.navHist=false;return}ui.hist=ui.hist.slice(0,ui.hi+1);if(ui.hist[ui.hi]!==id){ui.hist.push(id);ui.hi=ui.hist.length-1}}
function addTab(id){if(!ui.tabs.includes(id)){const i=ui.tabs.indexOf(ui.doc);ui.tabs.splice(i<0?ui.tabs.length:i+1,0,id);if(ui.tabs.length>12)ui.tabs.shift()}S.wsTabs=S.wsTabs||{};S.wsTabs[ui.vault]=ui.tabs.slice();}
/* ---- splitters ---- */
function wireSplit(){
 document.querySelectorAll('.splt').forEach(sp=>{
  sp.ondblclick=()=>{const k=sp.dataset.s;ui[k==='l'?'hideL':'hideR']=!ui[k==='l'?'hideL':'hideR'];route()};
  sp.onpointerdown=e=>{e.preventDefault();const ws=sp.closest('.ws'),k=sp.dataset.s,x0=e.clientX,w0=k==='l'?(+S.wsL||260):(+S.wsR||330);sp.classList.add('drag');document.body.classList.add('resizing');
   const mv=ev=>{const w=Math.max(180,Math.min(560,w0+(k==='l'?ev.clientX-x0:x0-ev.clientX)));ws.style.setProperty(k==='l'?'--wl':'--wr',w+'px');S[k==='l'?'wsL':'wsR']=w};
   const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);sp.classList.remove('drag');document.body.classList.remove('resizing');save()};
   addEventListener('pointermove',mv);addEventListener('pointerup',up)}});
}
/* ---- hover preview ---- */
let hovT;
document.addEventListener('mouseover',e=>{
 const a=e.target.closest&&e.target.closest('.md-view .wlk');const hv=$('#hov');
 if(!a){if(hv&&!e.target.closest('#hov')){clearTimeout(hovT);hovT=setTimeout(()=>hv.classList.remove('on'),180)}return}
 if(!matchMedia('(pointer:fine)').matches)return;clearTimeout(hovT);
 hovT=setTimeout(()=>{const d=findDoc(a.dataset.t,cur()==='projects'&&ui.vault?ui.vault:null);let h=$('#hov');if(!h){h=document.createElement('div');h.id='hov';document.body.appendChild(h)}
  h.innerHTML=d?`<div class="hv-h"><i style="color:${DT[d.type][3]}">${DT[d.type][0]}</i><b>${esc(d.t)}</b><span class="lbl">${DT[d.type][1]}</span></div>${propsTxt(d)?`<div class="hv-p">${esc(propsTxt(d))}</div>`:''}<div class="md-view hv-b">${md(d.body.slice(0,1400)+(d.body.length>1400?'\n\n…':''),d.v)}</div>`:`<div class="hv-h"><b>${esc(a.dataset.t)}</b></div><div class="muted sm-note">Хараахан үүсээгүй. Дарвал шинээр үүснэ.</div>`;
  const r=a.getBoundingClientRect();h.style.left=Math.min(innerWidth-430,Math.max(10,r.left))+'px';h.style.top=(r.bottom+8+300>innerHeight?Math.max(10,r.top-310):r.bottom+8)+'px';h.classList.add('on')},350);
});
/* ---- quick switcher (Ctrl+O) ---- */
let palMode='cmd';
const _openPal=openPal;
openPal=function(mode){palMode=mode||'cmd';_openPal();$('#palIn').placeholder=palMode==='docs'?'Тэмдэглэлийн нэрээр хайх… (Enter — нээх эсвэл шинээр үүсгэх)':'Хаашаа очих вэ, юу хийх вэ?'};
const _drawPal=drawPal;
drawPal=function(){
 if(palMode!=='docs')return _drawPal();
 const q=$('#palIn').value.trim().toLowerCase(),D=vdocs(ui.vault);
 const sc=d=>{const t=d.t.toLowerCase();if(!q)return 1;if(t.startsWith(q))return 3;if(t.includes(q))return 2;let i=0;for(const ch of t)if(ch===q[i])i++;return i===q.length?1:0};
 palItems=D.map(d=>({d,s:sc(d)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s||(b.d.u||0)-(a.d.u||0)).slice(0,12).map(({d})=>({g:DT[d.type][0],l:d.t,sub:DT[d.type][1],f:()=>A.openDoc(d.id)}));
 if(q&&!D.some(d=>d.t.toLowerCase()===q))palItems.push({g:'＋',l:'Шинэ тэмдэглэл: “'+$('#palIn').value.trim()+'”',f:()=>{const n=newDoc('note',$('#palIn').value.trim());A.openDoc(n.id)}});
 palIx=Math.min(palIx,Math.max(0,palItems.length-1));
 $('#palList').innerHTML=palItems.map((c,i)=>`<li class="${i===palIx?'on':''}" data-i="${i}"><span class="g">${c.g}</span>${esc(c.l)}${c.sub?`<span class="lbl" style="margin-left:auto">${c.sub}</span>`:''}</li>`).join('')||'<li class="muted">Тэмдэглэл алга</li>';
};
function ensureHelp(){openForm('Товчлолууд',[],{},()=>{});$('#md').innerHTML=`<h3>Гарын товчлол</h3><div class="keys">${[
 ['Ctrl + O','Тэмдэглэл нэрээр нь хайж нээх / үүсгэх'],['Alt + N','Шинэ тэмдэглэл'],['Ctrl + E','Засах ⇄ Унших'],['Ctrl + \\','Хуваасан харагдац'],['Ctrl + .','Төвлөрлийн горим'],
 ['Ctrl + [  /  Ctrl + ]','Зүүн / баруун самбар нуух'],['Ctrl + Alt + ← / →','Өмнөх / дараагийн тэмдэглэл'],['Ctrl + B / I','Тод / налуу'],['[[','Холбоос санал болгох'],['Ctrl + товшилт','Бичих талбар дахь [[холбоос]]-ыг нээх'],
 ['Файлыг чирэх','Тэмдэглэлийг бичих талбар руу чирвэл холбоос болно'],['Самбарын зааг','Чирж өргөнийг тохируулна, давхар дарж нууна'],['Ctrl + K','Ерөнхий командын цонх']].map(([k,v])=>`<div class="sw"><span>${v}</span><span class="tag hot">${k}</span></div>`).join('')}</div><div class="acts"><button class="btn red" id="fmX">Ойлголоо</button></div>`;$('#fmX').onclick=closeModal}
Object.assign(A,{
 openDoc:id=>{const d=S.docs.find(x=>x.id===id);if(!d)return;if(ui.vault!==d.v){ui.tabs=((S.wsTabs||{})[d.v]||[]).slice();ui.hist=[];ui.hi=-1}ui.vault=d.v;addTab(id);ui.doc=id;pushHist(id);ui.wv='edit';ui.mp='edit';ui.museOut='';if(cur()!=='projects')go('projects');else route();if(innerWidth<=860)scrollTo({top:0})},
 openVault:id=>{for(const k in GP)delete GP[k];ui.vault=id;ui.tabs=((S.wsTabs||{})[id]||[]).filter(x=>S.docs.some(d=>d.id===x));ui.hist=[];ui.hi=-1;ui.doc='';ui.wv='edit';ui.mp=innerWidth<=860?'files':'edit';ui.museOut='';
  const D=vdocs(id).sort((a,b)=>(b.u||0)-(a.u||0));const first=ui.tabs[ui.tabs.length-1]||(D[0]&&D[0].id);if(first&&innerWidth>860){A.openDoc(first);return}route();scrollTo({top:0})},
 tabClose:(id,b,e)=>{e&&e.stopPropagation();const i=ui.tabs.indexOf(id);ui.tabs.splice(i,1);S.wsTabs=S.wsTabs||{};S.wsTabs[ui.vault]=ui.tabs.slice();if(ui.doc===id){ui.doc=ui.tabs[Math.min(i,ui.tabs.length-1)]||''}save();route()},
 histGo:dir=>{const j=ui.hi+(+dir);if(j<0||j>=ui.hist.length)return;ui.hi=j;ui.navHist=true;A.openDoc(ui.hist[j])},
 paneT:k=>{ui[k==='l'?'hideL':'hideR']=!ui[k==='l'?'hideL':'hideR'];route()},
 edFs:d=>{S.edFs=Math.max(14,Math.min(26,(+S.edFs||18)+(+d)));save();const i=$('.ed-inner');if(i)i.style.setProperty('--efs',S.edFs+'px')},
 edWide:()=>{S.edWide=!S.edWide;save();route()},
 qsOpen:()=>openPal('docs'),
 keysHelp:()=>ensureHelp(),
 olGo:id=>{const [pos,line]=id.split('|').map(Number);let ta=$('#edBody');if(!ta){ui.edMode='edit';route();ta=$('#edBody')}if(!ta)return;ta.focus();ta.setSelectionRange(pos,pos);const lh=parseFloat(getComputedStyle(ta).lineHeight)||30;const sc=ta.closest('.ed-scroll');const tgt=Math.max(0,line*lh-80);if(sc&&ta.scrollHeight<=ta.clientHeight+2)sc.scrollTop=ta.offsetTop+tgt;else ta.scrollTop=tgt},
});
const _sideHTML=sideHTML;
sideHTML=function(d){const h=_sideHTML(d);if(!d)return h;return h.replace(`<button class="${ui.sideTab==='props'?'on':''}" data-a="sideTab" data-id="props">Шинж</button>`,`<button class="${ui.sideTab==='props'?'on':''}" data-a="sideTab" data-id="props">Шинж</button><button class="${ui.sideTab==='outline'?'on':''}" data-a="sideTab" data-id="outline">Бүтэц</button>`).replace(/<div class="sbody">[\s\S]*$/,m=>ui.sideTab==='outline'?`<div class="sbody"><div class="sl">Гарчгууд</div>${outlineHTML(d)}</div>`:m)};
Object.assign(ui,{tabs:[],hist:[],hi:-1,hideL:false,hideR:false});
/* textarea auto-height on desktop so whole pane scrolls like a page */
function autoH(ta){if(innerWidth<=860||!ta)return;const sc=ta.closest('.ed-scroll');const st=sc?sc.scrollTop:0;ta.style.height='auto';ta.style.height=Math.max(ta.scrollHeight+4,sc?sc.clientHeight-140:400)+'px';if(sc)sc.scrollTop=st}

$('#palBtn').onclick=()=>openPal();
document.addEventListener('keydown',e=>{
 if(true)return;
 const mod=e.ctrlKey||e.metaKey,k=e.key;
 if(mod&&!e.shiftKey&&!e.altKey&&(k==='o'||k==='O'||k==='p'||k==='P')){e.preventDefault();e.stopImmediatePropagation();openPal('docs');return}
 if(e.altKey&&!mod&&(k==='n'||k==='N'||e.code==='KeyN')){e.preventDefault();A.newDoc('note');return}
 if(modalOpen())return;
 if(mod&&(k==='e'||k==='E')){e.preventDefault();ui.edMode=ui.edMode==='read'?'edit':'read';route();return}
 if(mod&&k==='\\'){e.preventDefault();ui.edMode=ui.edMode==='split'?'edit':'split';route();return}
 if(mod&&k==='.'){e.preventDefault();A.focusMode();return}
 if(mod&&k==='['){e.preventDefault();A.paneT('l');return}
 if(mod&&k===']'){e.preventDefault();A.paneT('r');return}
 if(mod&&e.altKey&&(k==='ArrowLeft'||k==='ArrowRight')){e.preventDefault();A.histGo(k==='ArrowLeft'?'-1':'1');return}
 const el=e.target;
 if(el.id==='edBody'&&k===']'&&!mod&&el.selectionStart===el.selectionEnd&&el.value[el.selectionStart]===']'){e.preventDefault();const s=el.selectionStart+1;el.setSelectionRange(s,s);acCheck(el);return}
 if(el.id==='edBody'&&k==='['&&!mod){const s=el.selectionStart,v=el.value;if(v[s-1]==='['&&v[s]!==']'&&s===el.selectionEnd){e.preventDefault();el.setRangeText('[]]',s,s,'start');el.setSelectionRange(s+1,s+1);el.dispatchEvent(new Event('input',{bubbles:true}))}}
},true);
document.addEventListener('click',e=>{
 const ta=e.target;if(ta.id!=='edBody'||!(e.ctrlKey||e.metaKey))return;
 const v=ta.value,p=ta.selectionStart,a=v.lastIndexOf('[[',p),b=v.indexOf(']]',a);
 if(a>=0&&b>=p-2&&!v.slice(a,p).includes('\n')){const t=v.slice(a+2,b).split('|')[0].trim();if(t){e.preventDefault();A.openLink(null,{dataset:{t}})}}
});
document.addEventListener('keyup',e=>{if(e.target.id==='edBody')edStatus(e.target)});
document.addEventListener('mouseup',e=>{if(e.target.id==='edBody')edStatus(e.target)});
document.addEventListener('dragstart',e=>{const fi=e.target.closest&&e.target.closest('.fi[data-id]');if(!fi)return;const d=S.docs.find(x=>x.id===fi.dataset.id);if(d){e.dataTransfer.setData('text/plain','[['+d.t+']]');e.dataTransfer.effectAllowed='copy'}});


/* ================= ЗОХИОЛ: бичлэгийн явц ба төслүүд ================= */
const PKIND={novel:'Роман',web:'Вэб роман',story:'Өгүүллэг',poem:'Шүлэг',essay:'Эссэ',script:'Скрипт',world:'Ертөнцийн бүтээл',other:'Бусад'};
const PST2={idea:'Санаа',active:'Бичиж буй',rev:'Засварлаж буй',paused:'Түр зогссон',done:'Дууссан'};
Object.assign(PSTAT,{active:'Бичиж буй',rev:'Засварлаж буй'});
const pF2=[{k:'t',label:'Төслийн нэр'},{k:'kind',label:'Төрөл',type:'select',opts:Object.entries(PKIND)},{k:'status',label:'Төлөв',type:'select',opts:Object.entries(PST2)},
 {k:'words',label:'Одоо бичсэн үг',type:'number'},{k:'target',label:'Зорилтот үгийн тоо (заавал биш)',type:'number',ph:'80000'},{k:'due',label:'Дуусгах хугацаа (заавал биш)',type:'date'},
 {k:'next',label:'Дараагийн алхам'},{k:'url',label:'Бичиж буй сайтын холбоос (заавал биш)',ph:'https://'},{k:'desc',label:'Товч тайлбар',type:'textarea'}];
const pProg=p=>+p.target?Math.min(100,Math.round((+p.words||0)/(+p.target)*100)):(+p.p||0);
function wLogAdd(n,pid){n=Math.round(+n);if(!n)return;const d=dkey();S.wwlog=S.wwlog||{};S.wwlog[d]=Math.max(0,(S.wwlog[d]||0)+n);
 S.wlogE=(S.wlogE||[]).concat([{id:uid(),d,n,p:pid||'',at:Date.now()}]).slice(-500);
 if(pid){const p=find('projects',pid);if(p){p.words=Math.max(0,(+p.words||0)+n);if(p.status==='idea')p.status='active'}}
 save();route();const g=+S.wGoalW||500,t=S.wwlog[d];toast(t>=g&&t-n<g?'Өдрийн зорилтоо биелүүллээ ✠':`+${n} үг · өнөөдөр ${t}`)}
V.projects=()=>{
 const T=dkey(),L=S.wwlog||{},goal=+S.wGoalW||500,today=L[T]||0;
 const days=[...Array(30)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-29+i);const k=dkey(d);return {k,n:L[k]||0,d}});
 const w7=days.slice(-7).reduce((s,x)=>s+x.n,0),mon=Object.entries(L).filter(([k])=>k.slice(0,7)===T.slice(0,7)).reduce((s,[,v])=>s+v,0);
 const mx=Math.max(goal,...days.map(x=>x.n)),hit=days.filter(x=>x.n>=goal).length;
 const todayE=(S.wlogE||[]).filter(e=>e.d===T).reverse();
 const P=[...S.projects].sort((a,b)=>({active:0,rev:1,idea:2,paused:3,done:4}[a.status]??5)-({active:0,rev:1,idea:2,paused:3,done:4}[b.status]??5));
 const active=P.filter(p=>p.status!=='done');
 return head('projects','Бичлэгийн явц','Зохиол','Зохиолоо өөрийн сайт дээрээ бичээд, энд өдөр бүрийн бичлэг, төслүүдийнхээ явцыг хян.',`<button class="btn red" data-a="newProj">+ Шинэ төсөл</button>`)+
 `<div class="grid g4" style="margin-bottom:14px">
  <div class="pn stat tilt"><div class="lbl">Өнөөдөр бичсэн</div><b>${today.toLocaleString()}<i>✒</i></b><div class="bar" style="margin-top:10px"><i style="width:${Math.min(100,today/goal*100)}%"></i></div><small>Зорилт: ${goal.toLocaleString()} үг</small></div>
  <div class="pn stat tilt"><div class="lbl">Бичлэгийн цуваа</div><b>${wwStreak()}<i>🔥</i></b><small>Тасралтгүй бичсэн өдөр</small></div>
  <div class="pn stat tilt"><div class="lbl">Сүүлийн 7 хоног</div><b>${w7.toLocaleString()}<i>✠</i></b><small>Өдөрт дунджаар ${Math.round(w7/7).toLocaleString()} үг</small></div>
  <div class="pn stat tilt"><div class="lbl">Энэ сар</div><b>${mon.toLocaleString()}<i>☩</i></b><small>30 хоногт ${hit} удаа зорилт биелсэн</small></div>
 </div>
 <div class="grid g2">
  <div class="pn studs"><h3><span class="g">✒</span>Өнөөдрийн бичлэг</h3>
   <p class="muted" style="font-size:12.5px;margin-top:0">Бичиж дуусаад хэдэн үг бичсэнээ энд оруул. Төслөө сонговол тухайн төслийн үгийн тоо ч нэмэгдэнэ.</p>
   <div class="row" style="flex-wrap:wrap"><input class="in" id="wlN" type="number" min="1" placeholder="Үгийн тоо" style="max-width:150px;font:700 18px var(--mono)"><select class="sel" id="wlP" style="flex:1;min-width:150px"><option value="">Төсөлгүй</option>${active.map(p=>`<option value="${p.id}" ${ui.wlP===p.id?'selected':''}>${esc(p.t)}</option>`).join('')}</select><button class="btn red" data-a="wlAdd">Нэмэх</button></div>
   <div class="chips" style="margin-top:10px">${[100,250,500,1000,2000].map(n=>`<button class="chip" data-a="wlQuick" data-id="${n}">+${n}</button>`).join('')}</div>
   ${todayE.length?`<div class="orn">✦</div><div class="lbl" style="margin-bottom:6px">Өнөөдрийн бүртгэл</div>${todayE.map(e=>{const p=e.p&&find('projects',e.p);return `<div class="li"><b style="font:800 14px var(--mono);color:var(--acc);min-width:64px">+${e.n}</b><div class="t muted" style="font-size:12.5px">${p?esc(p.t):'Төсөлгүй'} · ${new Date(e.at).toLocaleTimeString('mn-MN',{hour:'2-digit',minute:'2-digit'})}</div><button class="ib" data-a="wlDel" data-id="${e.id}" title="Буцаах">✕</button></div>`}).join('')}`:''}
  </div>
  <div class="pn"><h3><span class="g">▦</span>Сүүлийн 30 хоног<span class="lbl r">Зорилт ${goal.toLocaleString()}</span></h3>
   <div class="wbars">${days.map(x=>`<div class="wb ${x.k===T?'t':''} ${x.n>=goal?'ok':''}" title="${x.k}: ${x.n} үг"><i style="height:${x.n/mx*100}%"></i></div>`).join('')}<div class="gline" style="bottom:${goal/mx*100}%"></div></div>
   <div class="row" style="justify-content:space-between;margin-top:6px"><span class="lbl">${days[0].d.getMonth()+1}/${days[0].d.getDate()}</span><span class="lbl">Өнөөдөр</span></div>
   <div class="legend" style="margin-top:10px"><span><i style="background:var(--acc)"></i>Зорилт биелсэн</span><span><i style="background:#8a7b82"></i>Бичсэн</span><span><i style="background:#ffb02e;height:2px"></i>Өдрийн зорилт</span></div>
  </div>
 </div>
 <div class="sh" style="margin-top:20px"><div><div class="k">Төслүүд</div><h2 style="font-size:30px">Ойрын төслүүд</h2></div><div class="r"><span class="lbl">${active.length} идэвхтэй · ${P.length-active.length} дууссан</span></div></div>
 <div class="grid g2">${P.map(p=>{const pr=pProg(p),dl=p.due?Math.ceil((new Date(p.due+'T23:59')-new Date())/864e5):null;const url=p.url&&(/^https?:\/\//.test(p.url)?p.url:'https://'+p.url);
  const need=dl>0&&+p.target?Math.max(0,Math.ceil(((+p.target)-(+p.words||0))/dl)):null;
  return `<div class="pn studs tilt ${p.status==='done'?'pdone':''}"><div class="row" style="justify-content:space-between;gap:6px"><span class="row" style="gap:4px;flex-wrap:wrap"><span class="tag ${p.status==='active'?'hot':''}">${PST2[p.status]||p.status}</span>${p.kind?`<span class="tag">${PKIND[p.kind]||''}</span>`:''}</span><span class="row" style="gap:4px"><button class="ib" data-a="editProj" data-id="${p.id}" title="Засах">✎</button><button class="ib" data-a="delProj" data-id="${p.id}" title="Устгах">✕</button></span></div>
  <h3 style="font-size:28px;margin:12px 0 4px">${esc(p.t)}</h3>${p.desc?`<p class="muted" style="font-size:12.5px;margin:0 0 10px">${esc(p.desc)}</p>`:''}
  <div class="row" style="margin:10px 0 4px"><div class="bar" style="flex:1"><i style="width:${pr}%"></i></div><b class="lbl" style="color:var(--acc)">${pr}%</b></div>
  <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px;font:600 11px var(--mono);color:var(--ash)"><span>${(+p.words||0).toLocaleString()}${+p.target?` / ${(+p.target).toLocaleString()}`:''} үг</span>${dl!=null?`<span style="color:${dl<0?'var(--acc)':dl<=7?'#ffb02e':'var(--ash)'}">${dl<0?`${-dl} хоног хэтэрсэн`:dl===0?'Өнөөдөр дуусна':`${dl} хоног үлдсэн`}${need?` · өдөрт ${need.toLocaleString()} үг`:''}</span>`:''}</div>
  ${p.next?`<div class="lbl" style="margin:12px 0 4px">Дараагийн алхам</div><div style="font-weight:600">→ ${esc(p.next)}</div>`:''}
  <div class="row" style="gap:6px;margin-top:14px;flex-wrap:wrap">${pubBtn('proj',p)}${p.status!=='done'?`<button class="btn sm red" data-a="projWords" data-id="${p.id}">+ Үг нэмэх</button>`:''}${url?`<a class="btn sm" href="${esc(url)}" target="_blank" rel="noopener">↗ Бичих сайт</a>`:''}${p.status!=='done'?`<button class="btn sm ghost" data-a="projDone" data-id="${p.id}">Дууссан ✓</button>`:''}</div></div>`}).join('')||'<div class="empty">Анхны төслөө нэмээрэй</div>'}</div>
 ${S.docs.length?`<div class="pn" style="margin-top:14px"><h3><span class="g">⟲</span>Өмнөх workspace-ийн тэмдэглэлүүд</h3><p class="muted" style="font-size:12.5px;margin-top:0">Өмнөх зохиолын workspace-д бичсэн ${S.docs.length} тэмдэглэл хадгалагдсан хэвээр байна. Шинэ сайт руугаа шилжүүлэхээр Markdown болгон хуулж авах эсвэл устгаж болно.</p><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" data-a="docsExport">Markdown болгон хуулах</button><button class="btn ghost" data-a="docsWipe">Устгах</button></div><textarea class="ta" id="docsOut" style="display:none;margin-top:10px;min-height:200px"></textarea></div>`:''}`;
};
Object.assign(A,{
 wlAdd:()=>{const n=+($('#wlN')||{}).value,p=($('#wlP')||{}).value||'';if(!n||n<0){toast('Үгийн тоогоо оруулна уу');return}ui.wlP=p;wLogAdd(n,p)},
 wlQuick:n=>{const p=($('#wlP')||{}).value||'';ui.wlP=p;wLogAdd(+n,p)},
 wlDel:(id,b)=>confirmDel(b,()=>{const e=(S.wlogE||[]).find(x=>x.id===id);if(!e)return;S.wwlog[e.d]=Math.max(0,(S.wwlog[e.d]||0)-e.n);if(e.p){const p=find('projects',e.p);if(p)p.words=Math.max(0,(+p.words||0)-e.n)}S.wlogE=S.wlogE.filter(x=>x!==e);save();route()}),
 newProj:()=>openForm('Шинэ төсөл',pF2,{status:'active',kind:'story'},o=>S.projects.push({id:uid(),...o,words:+o.words||0,target:+o.target||0,p:0})),
 editProj:id=>{const p=find('projects',id);openForm('Төсөл засах',pF2,{kind:'other',...p,words:+p.words||0,target:+p.target||''},o=>Object.assign(p,o,{words:+o.words||0,target:+o.target||0}),()=>{S.projects=S.projects.filter(x=>x.id!==id)})},
 delProj:(id,b)=>confirmDel(b,()=>del('projects',id)),
 projWords:id=>{const p=find('projects',id);openForm('“'+p.t+'” — бичсэн үг нэмэх',[{k:'n',label:'Өнөөдөр бичсэн үгийн тоо',type:'number',ph:'500'}],{},o=>{setTimeout(()=>wLogAdd(+o.n,id),10)})},
 projDone:id=>{const p=find('projects',id);p.status='done';if(+p.target&&(+p.words||0)<+p.target)p.words=+p.words||0;save();route();toast('Төсөл дууслаа ✠ Баяр хүргэе!')},
 docsExport:async()=>{const out=S.projects.filter(p=>S.docs.some(d=>d.v===p.id)).map(p=>`# ${p.t}\n\n`+S.docs.filter(d=>d.v===p.id).map(d=>`## ${d.t}\n\n${d.body}`).join('\n\n---\n\n')).join('\n\n\n');
  try{await navigator.clipboard.writeText(out);toast('Бүх тэмдэглэл хуулагдлаа')}catch(e){const t=$('#docsOut');t.style.display='block';t.value=out;t.select();toast('Доорх текстийг гараар хуулна уу')}},
 docsWipe:(_,b)=>confirmDel(b,()=>{S.docs=[];save();route();toast('Устгагдлаа')}),
});

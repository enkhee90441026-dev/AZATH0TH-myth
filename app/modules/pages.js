/* AZATH0TH · Миний Ертөнц — Хуудас: Notion маягийн мэдлэг, Markdown блокууд
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
V.notes=()=>{
 const tags=[...new Set(S.notes.flatMap(n=>(n.tags||'').split(',').map(s=>s.trim()).filter(Boolean)))];
 const f=ui.ntag,q=(ui.nq||'').toLowerCase();
 const L=S.notes.filter(n=>(!f||(n.tags||'').split(',').map(s=>s.trim()).includes(f))&&(!q||(n.t+n.body+n.tags).toLowerCase().includes(q)));
 return head('notes','Мэдлэгийн цэцэрлэг','Мэдлэг','Сониуч зангаа дагаж сурсан зүйлсээ цуглуулж, шошгоор нь хооронд холбо.',`<button class="btn red" data-a="newNote">+ Тэмдэглэл</button>`)+
 `<input class="in" id="nq" placeholder="Мэдлэгээс хайх…" value="${esc(ui.nq||'')}" style="margin-bottom:12px">`+
 (tags.length?`<div class="chips" style="margin-bottom:14px"><button class="chip ${!f?'on':''}" data-a="ntagF" data-id="">Бүгд</button>${tags.map(t=>`<button class="chip ${f===t?'on':''}" data-a="ntagF" data-id="${esc(t)}">#${esc(t)}</button>`).join('')}</div>`:'')+
 `<div class="grid g3">${L.map(n=>`<div class="pn tilt" style="cursor:pointer" data-a="editNote" data-id="${n.id}"><h3><span class="g">❖</span>${esc(n.t)}</h3><p class="muted" style="font-size:12.5px;white-space:pre-wrap;margin:0 0 12px;max-height:120px;overflow:hidden">${esc(n.body)}</p>${(n.tags||'').split(',').map(s=>s.trim()).filter(Boolean).map(t=>`<span class="tag">#${esc(t)}</span>`).join('')}</div>`).join('')||'<div class="empty">Тэмдэглэл олдсонгүй</div>'}</div>`;
};


/* ================= v15: Markdown блокууд (Notion маягийн) ================= */
mdInline=function(s,vid){
 return s.replace(/`([^`]+)`/g,'<code>$1</code>')
  .replace(/\[\[([^\]|\n]+)(?:\|([^\]\n]+))?\]\]/g,(_,t,al)=>{
   if(vid==='pg'){const p=pgFind(t);return `<a class="wlk ${p?'':'miss'}" data-a="pgLink" data-t="${t.trim()}">${p?esc(p.icon||'📄')+' ':''}${al||t}</a>`}
   const d=findDoc(t,vid);return `<a class="wlk ${d?'':'miss'}" data-a="openLink" data-t="${t.trim()}">${al||t}</a>`})
  .replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>').replace(/(^|[^*\w])\*([^*\n]+)\*/g,'$1<i>$2</i>').replace(/~~([^~\n]+)~~/g,'<s>$1</s>')
  .replace(/==([^=\n]+)==/g,'<mark>$1</mark>')
  .replace(/(^|\s)#([\p{L}\p{N}_\-]+)/gu,'$1<span class="mtag">#$2</span>');
};
const CALL={note:['💡','Тэмдэглэл'],tip:['✦','Зөвлөгөө'],warn:['⚠','Анхаар'],info:['ℹ','Мэдээлэл'],danger:['🩸','Аюул'],quote:['❝','Ишлэл'],todo:['☐','Хийх']};
md=function(src,vid,o){
 o=o||{};const base=o.base||0;const raw=String(src||'').split('\n'),L=raw.map(x=>esc(x)),out=[];let list=null,para=[];
 const fp=()=>{if(para.length){out.push('<p>'+mdInline(para.join('<br>'),vid)+'</p>');para=[]}},cl=()=>{if(list){out.push(`</${list}>`);list=null}};
 for(let i=0;i<L.length;i++){const l=L[i];let m;
  if(/^\s*$/.test(l)){fp();cl();continue}
  if(m=l.match(/^(#{1,4})\s+(.*)/)){fp();cl();const n=m[1].length+1;out.push(`<h${n} class="mdh">${mdInline(m[2],vid)}</h${n}>`);continue}
  if(/^\s*(-{3,}|\*{3,})\s*$/.test(l)){fp();cl();out.push('<hr>');continue}
  if(/^&gt;/.test(l)){fp();cl();let j=i;const blk=[];while(j<L.length&&/^&gt;/.test(L[j])){blk.push(raw[j].replace(/^>\s?/,''));j++}
   const h=blk[0].match(/^\[!(\w+)\]\s*(.*)/);
   if(h){const ty=h[1].toLowerCase(),title=esc(h[2]),inner=md(blk.slice(1).join('\n'),vid,{...o,base:base+i+1,empty:''});
    if(ty==='toggle')out.push(`<details class="tgl"><summary>${mdInline(title||'Дэлгэх',vid)}</summary><div class="tgb">${blk.length>1?inner:''}</div></details>`);
    else{const c=CALL[ty]||CALL.note;out.push(`<div class="callout c-${ty}"><span class="ci">${c[0]}</span><div class="cb">${title?`<b>${mdInline(title,vid)}</b>`:''}${blk.length>1?inner:''}</div></div>`)}}
   else out.push(`<blockquote>${blk.map(x=>mdInline(esc(x),vid)).join('<br>')}</blockquote>`);
   i=j-1;continue}
  if(/^\s*\|.*\|\s*$/.test(l)&&i+1<L.length&&/^\s*\|?\s*:?-{2,}/.test(L[i+1])){fp();cl();
   const cells=r=>r.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
   let h=`<div class="tblw"><table class="mdt"><thead><tr>${cells(l).map(c=>`<th>${mdInline(c,vid)}</th>`).join('')}</tr></thead><tbody>`;let j=i+2;
   while(j<L.length&&/^\s*\|/.test(L[j])){h+=`<tr>${cells(L[j]).map(c=>`<td>${mdInline(c,vid)}</td>`).join('')}</tr>`;j++}
   out.push(h+'</tbody></table></div>');i=j-1;continue}
  if(m=l.match(/^\s*[-*]\s+(?:\[( |x|X)\]\s+)?(.*)/)){fp();if(list!=='ul'){cl();out.push('<ul>');list='ul'}
   if(m[1]!=null){const on=m[1].toLowerCase()==='x';out.push(`<li class="chli ${on?'on':''}"><span class="cbx ${on?'on':''}" ${o.chk?`data-a="mdChk" data-id="${base+i}"`:''}></span><span>${mdInline(m[2],vid)}</span></li>`)}
   else out.push(`<li>${mdInline(m[2],vid)}</li>`);continue}
  if(m=l.match(/^\s*\d+[.)]\s+(.*)/)){fp();if(list!=='ol'){cl();out.push('<ol>');list='ol'}out.push(`<li>${mdInline(m[1],vid)}</li>`);continue}
  cl();para.push(l)}
 fp();cl();return out.join('')||(o.empty??'<p class="muted">Хоосон байна.</p>');
};

/* ================= ХУУДАС (Notion маягийн Мэдлэг) ================= */
const PG_ICONS=['📄','📘','📝','💡','⭐','🔥','🎯','📚','🧠','🗺️','🎬','🎵','💰','🏋️','🌙','🦇','🕯️','⚔️','🩸','🖤','📅','✅','🇰🇷','🇯🇵','🎮','☕','🏠','✈️','✠','☾','❖','✒','☩','🗝️','💀','🌹'];
const COVERS={none:['Байхгүй',''],blood:['Цус','linear-gradient(120deg,#3a0610,#8a0f22 45%,#120306)'],night:['Шөнө','linear-gradient(120deg,#0b0f2a,#2a1550 50%,#05030a)'],ash:['Үнс','linear-gradient(120deg,#1a1a1f,#4a4a55 50%,#0c0c10)'],venom:['Хор','linear-gradient(120deg,#0a1a05,#2f5a0a 50%,#050a03)'],ember:['Гал','linear-gradient(120deg,#2a0a00,#a8430a 50%,#1a0500)'],moon:['Сар','url('+IMG+'bg-desktop.webp) 70% 35%/cover']};
const PG_TPL=[
 ['blank','📄','Хоосон хуудас','',''],
 ['week','📅','Долоо хоногийн төлөвлөгөө','blood',`> [!note] Энэ долоо хоногийн гол зорилго\n> \n\n## Даваа\n- [ ] \n\n## Мягмар\n- [ ] \n\n## Лхагва\n- [ ] \n\n## Пүрэв\n- [ ] \n\n## Баасан\n- [ ] \n\n## Амралтын өдөр\n- [ ] \n\n---\n\n> [!toggle] Долоо хоногийн дүгнэлт\n> **Юу сайн болсон бэ?** \n> **Юуг сайжруулах вэ?** `],
 ['lecture','🧠','Хичээлийн тэмдэглэл','night',`**Сэдэв:** \n**Огноо:** \n\n## Гол ойлголтууд\n- \n\n## Дэлгэрэнгүй\n\n\n> [!tip] Товч дүгнэлт\n> \n\n## Асуултууд\n- [ ] `],
 ['korean','🇰🇷','Солонгос хэлний дүрэм','night',`## Дүрэм: \n\n> [!note] Утга\n> \n\n## Бүтэц\n\`Нэр үг + 이에요/예요\`\n\n## Жишээ\n| Солонгос | Монгол |\n| --- | --- |\n|  |  |\n\n> [!toggle] Дасгал\n> - [ ] `],
 ['idea','💡','Санаа бодох','ember',`> [!note] Гол асуулт\n> \n\n## Санаанууд\n- \n- \n- \n\n## Хамгийн сайн 3\n1. \n2. \n3. \n\n## Дараагийн алхам\n- [ ] `],
 ['reading','📚','Унших жагсаалт','ash',`| Ном | Зохиолч | Төлөв | Үнэлгээ |\n| --- | --- | --- | --- |\n|  |  | Унших |  |\n\n## Дуртай ишлэлүүд\n> `],
 ['media','🎬','Кино, цуврал','blood',`| Нэр | Төрөл | Үнэлгээ | Тэмдэглэл |\n| --- | --- | --- | --- |\n|  |  | ★★★★☆ |  |`],
 ['budget','💰','Сарын төсөв','venom',`| Ангилал | Төлөвлөсөн (₩) | Зарцуулсан (₩) |\n| --- | --- | --- |\n| Түрээс |  |  |\n| Хоол |  |  |\n| Унаа |  |  |\n| Сурлага |  |  |\n| Бусад |  |  |\n\n> [!warn] Анхаарах зүйл\n> `],
 ['travel','🗺️','Аяллын төлөвлөгөө','moon',`| Өдөр | Хаана | Юу хийх |\n| --- | --- | --- |\n| 1 |  |  |\n| 2 |  |  |\n\n## Авч явах зүйлс\n- [ ] Паспорт\n- [ ] Цэнэглэгч\n\n## Төсөв\n- Унаа: \n- Байр: \n- Хоол: `],
 ['workout','🏋️','Дасгалын төлөвлөгөө','ember',`| Өдөр | Дасгал | Давталт | ✓ |\n| --- | --- | --- | --- |\n| Даваа |  |  |  |\n| Лхагва |  |  |  |\n| Баасан |  |  |  |\n\n> [!tip] Сунгалт, шпагат\n> - [ ] 10 минут сунгалт`]
];
const SLASH=[
 ['h1','H1','Том гарчиг','# '],['h2','H2','Дунд гарчиг','## '],['h3','H3','Жижиг гарчиг','### '],
 ['ul','•','Жагсаалт','- '],['ol','1.','Дугаартай жагсаалт','1. '],['todo','☐','Хийх жагсаалт','- [ ] '],
 ['toggle','▸','Дэлгэдэг хэсэг (toggle)','> [!toggle] Гарчиг\n> '],['callout','💡','Онцлох хайрцаг (callout)','> [!note] '],
 ['warn','⚠','Анхааруулга','> [!warn] '],['quote','❝','Ишлэл','> '],['table','▦','Хүснэгт','| Багана 1 | Багана 2 |\n| --- | --- |\n|  |  |'],
 ['hr','—','Хуваагч зураас','---\n'],['code','‹›','Код','`код`'],['link','↗','Хуудасны холбоос','[['],['sub','📄','Дэд хуудас үүсгэх','__SUB__']
];
Object.assign(ui,{pg:'',pgEdit:false,pgq:'',pgTrash:false,pgIcon:false,pgCover:false,pgMenu:false,sl:null});
const pgs=()=>S.notes.filter(n=>!n.trashed);
const pgFind=t=>{t=String(t).trim().toLowerCase();return pgs().find(n=>n.t.trim().toLowerCase()===t)};
const pgCur=()=>S.notes.find(n=>n.id===ui.pg);
const pgKids=id=>pgs().filter(n=>(n.parent||'')===id).sort((a,b)=>(a.c||0)-(b.c||0));
function pgCrumb(p){const c=[];let x=p,g=0;while(x&&x.parent&&g++<8){x=S.notes.find(n=>n.id===x.parent);if(x)c.unshift(x)}return c}
function pgNew(o){const p={id:uid(),t:o.t||'Нэргүй хуудас',icon:o.icon||'📄',cover:o.cover||'',body:o.body||'',tags:o.tags||'',parent:o.parent||'',fav:false,c:Date.now(),u:Date.now()};S.notes.unshift(p);save();return p}
function pgTreeHTML(parent,depth){return pgKids(parent).map(p=>{const k=pgKids(p.id);const open=ui['pgo_'+p.id]!==false;
 return `<div class="pgti ${p.id===ui.pg?'on':''}" style="padding-left:${8+depth*14}px" data-a="pgOpen" data-id="${p.id}">${k.length?`<button class="pgtg" data-a="pgTog" data-id="${p.id}">${open?'▾':'▸'}</button>`:'<span class="pgtg"></span>'}<span class="pgic">${esc(p.icon||'📄')}</span><span class="pgtt">${esc(p.t)}</span></div>${k.length&&open?pgTreeHTML(p.id,depth+1):''}`}).join('')}
function pgSideHTML(){
 const q=(ui.pgq||'').toLowerCase(),fav=pgs().filter(p=>p.fav),tr=S.notes.filter(n=>n.trashed).length;
 const res=q?pgs().filter(p=>(p.t+' '+p.body+' '+(p.tags||'')).toLowerCase().includes(q)):null;
 return `<div class="row" style="gap:6px;margin-bottom:10px"><input class="in" id="pgq" placeholder="Хуудас хайх…" value="${esc(ui.pgq||'')}" style="padding:8px 10px;font-size:12.5px"><button class="btn sm red" data-a="pgNewMenu" title="Шинэ хуудас">+</button></div>
 ${res?`<div class="pgsec">Хайлтын илэрц · ${res.length}</div>${res.map(p=>`<div class="pgti ${p.id===ui.pg?'on':''}" data-a="pgOpen" data-id="${p.id}"><span class="pgic">${esc(p.icon||'📄')}</span><span class="pgtt">${esc(p.t)}</span></div>`).join('')||'<div class="muted sm-note">Олдсонгүй</div>'}`:`
 ${fav.length?`<div class="pgsec">★ Онцолсон</div>${fav.map(p=>`<div class="pgti ${p.id===ui.pg?'on':''}" data-a="pgOpen" data-id="${p.id}"><span class="pgtg"></span><span class="pgic">${esc(p.icon||'📄')}</span><span class="pgtt">${esc(p.t)}</span></div>`).join('')}`:''}
 <div class="pgsec">Хуудсууд</div>${pgTreeHTML('',0)||'<div class="muted sm-note">Хуудас алга</div>'}`}
 <div class="pgsec" style="margin-top:14px"></div>
 <div class="pgti ${!ui.pg&&!ui.pgTrash?'on':''}" data-a="pgHome"><span class="pgtg"></span><span class="pgic">⌂</span><span class="pgtt">Бүх хуудас · загварууд</span></div>
 <div class="pgti ${ui.pgTrash?'on':''}" data-a="pgTrashV"><span class="pgtg"></span><span class="pgic">🗑</span><span class="pgtt">Хогийн сав${tr?` · ${tr}`:''}</span></div>`;
}
function pgHomeHTML(){
 const R=[...pgs()].sort((a,b)=>(b.u||0)-(a.u||0));
 return `<div class="pgh"><div class="lbl" style="color:var(--acc);margin-bottom:8px">Загвараас эхлэх</div>
 <div class="tplg">${PG_TPL.map(([k,ic,t,cv])=>`<button class="tplc" data-a="pgTpl" data-id="${k}"><span class="tplcv" style="background:${(COVERS[cv]||COVERS.none)[1]||'#ffffff08'}"></span><span class="tplic">${ic}</span><b>${t}</b></button>`).join('')}</div>
 <div class="lbl" style="color:var(--acc);margin:22px 0 8px">Сүүлд засварласан</div>
 <div class="pgcards">${R.map(p=>`<div class="pgcard tilt" data-a="pgOpen" data-id="${p.id}"><div class="pgcv" style="background:${(COVERS[p.cover]||COVERS.none)[1]||'linear-gradient(120deg,#1d1217,#0c0709)'}"></div><div class="pgci">${esc(p.icon||'📄')}</div><b>${esc(p.t)}</b><p>${esc(p.body.replace(/[#*>\[\]|`=-]/g,' ').replace(/\s+/g,' ').trim().slice(0,90))}</p><small>${new Date(p.u||p.c||Date.now()).toLocaleDateString()}</small></div>`).join('')||'<div class="empty">Хуудас алга. Дээрх загваруудаас эхлээрэй.</div>'}</div></div>`;
}
function pgTrashHTML(){const T=S.notes.filter(n=>n.trashed).sort((a,b)=>b.trashed-a.trashed);
 return `<div class="pgh"><h2 class="mdh" style="font:700 30px var(--goth);margin:0 0 6px">🗑 Хогийн сав</h2><p class="muted" style="font-size:12.5px">Устгасан хуудсууд 30 хоног хадгалагдана.</p>
 ${T.map(p=>`<div class="li"><span style="font-size:18px">${esc(p.icon||'📄')}</span><div class="t"><b>${esc(p.t)}</b><div class="muted" style="font-size:11.5px">${new Date(p.trashed).toLocaleDateString()} устгасан</div></div><button class="btn sm" data-a="pgRestore" data-id="${p.id}">Сэргээх</button><button class="ib" data-a="pgPurge" data-id="${p.id}" title="Бүрмөсөн устгах">✕</button></div>`).join('')||'<div class="empty">Хогийн сав хоосон</div>'}</div>`}
function pgPageHTML(p){
 const cv=(COVERS[p.cover]||COVERS.none)[1],kids=pgKids(p.id),crumb=pgCrumb(p);
 const tags=(p.tags||'').split(',').map(s=>s.trim()).filter(Boolean);
 return `<div class="pgpage">
 <div class="pgcover ${cv?'':'nocv'}" style="${cv?`background:${cv}`:''}"><div class="pgcvb"><button class="btn sm" data-a="pgCoverT">${cv?'Ковер солих':'+ Ковер нэмэх'}</button></div>
  ${ui.pgCover?`<div class="pgpick cvp">${Object.entries(COVERS).map(([k,[l,b]])=>`<button data-a="pgCoverSet" data-id="${k}" style="background:${b||'#111'}"><span>${l}</span></button>`).join('')}</div>`:''}</div>
 <div class="pgbody">
  <div class="pgcrumb">${crumb.map(c=>`<span data-a="pgOpen" data-id="${c.id}">${esc(c.icon||'📄')} ${esc(c.t)}</span><i>/</i>`).join('')}<span class="muted">${esc(p.t)}</span></div>
  <div class="pgicon" data-a="pgIconT" title="Дүрс солих">${esc(p.icon||'📄')}</div>
  ${ui.pgIcon?`<div class="pgpick icp">${PG_ICONS.map(ic=>`<button data-a="pgIconSet" data-id="${ic}">${ic}</button>`).join('')}</div>`:''}
  <input class="pgtitle" id="pgTitle" value="${esc(p.t)}" placeholder="Нэргүй хуудас">
  <div class="pgmeta"><span class="pgprop"><i>#</i><input id="pgTags" value="${esc(p.tags||'')}" placeholder="шошго, таслалаар"></span>${tags.map(t=>`<span class="tag">#${esc(t)}</span>`).join('')}
   <span class="sp"></span><span class="muted">${new Date(p.u||Date.now()).toLocaleString()}</span>
   ${pubBtn('page',p)}
   <button class="ib ${p.fav?'danger':''}" data-a="pgFav" title="Онцлох">★</button>
   <button class="btn sm ${ui.pgEdit?'red':''}" data-a="pgEditT">${ui.pgEdit?'✓ Дууссан':'✎ Засах'}</button>
   <button class="ib" data-a="pgMenuT" title="Бусад">⋯</button></div>
  ${ui.pgMenu?`<div class="pgmenu"><button data-a="pgSub">📄 Дэд хуудас нэмэх</button><button data-a="pgDup">⧉ Хуулбар үүсгэх</button><button data-a="pgCopyMd">⎘ Markdown хуулах</button><button data-a="pgDel">🗑 Хогийн сав руу</button></div>`:''}
  ${ui.pgEdit?`<div class="ta-wrap"><textarea id="pgBody" class="pg-ta" spellcheck="false" placeholder="Бичиж эхлээрэй… “/” дарвал блокийн цэс гарна">${esc(p.body)}</textarea><div id="slPop" class="acpop"></div></div>
   <div class="lbl" style="margin-top:6px">“/” — блок нэмэх · [[ — хуудас холбох · Ctrl+B / I</div>`
   :`<div class="md-view pgview" data-a="pgViewClick">${md(p.body,'pg',{chk:true,empty:'<p class="muted pgph">Хоосон хуудас. “✎ Засах” дарж эсвэл энд давхар дарж бичиж эхлээрэй.</p>'})}</div>`}
  <div class="pgkids"><div class="lbl" style="margin-bottom:6px">Дэд хуудсууд${kids.length?' · '+kids.length:''}</div>${kids.map(k=>`<div class="pgkid" data-a="pgOpen" data-id="${k.id}"><span>${esc(k.icon||'📄')}</span>${esc(k.t)}</div>`).join('')}<button class="pgkid add" data-a="pgSub">+ Дэд хуудас</button></div>
 </div></div>`;
}
V.notes=()=>{
 const p=pgCur();if(ui.pg&&(!p||p.trashed))ui.pg='';
 const main=ui.pgTrash?pgTrashHTML():ui.pg?pgPageHTML(pgCur()):pgHomeHTML();
 const mob=innerWidth<=860;
 return (ui.pg&&mob?'':head('notes','Хуудас ба мэдлэг','Хуудас','Notion шиг хуудсууд: ковер, дүрс, дэд хуудас, хүснэгт, toggle, callout, хийх жагсаалт. “/” дарж блок нэмнэ.',`<button class="btn red" data-a="pgNewMenu">+ Шинэ хуудас</button>`))+
 `${ui.pgNewM?`<div class="pn pgnewm"><div class="row" style="justify-content:space-between;margin-bottom:10px"><b class="lbl" style="color:var(--acc)">Шинэ хуудас — загвар сонго</b><button class="ib" data-a="pgNewMenu">✕</button></div><div class="tplg">${PG_TPL.map(([k,ic,t,cv])=>`<button class="tplc" data-a="pgTpl" data-id="${k}"><span class="tplcv" style="background:${(COVERS[cv]||COVERS.none)[1]||'#ffffff08'}"></span><span class="tplic">${ic}</span><b>${t}</b></button>`).join('')}</div></div>`:''}
 <div class="pgwrap ${ui.pg||ui.pgTrash?'has':''}">${mob&&(ui.pg||ui.pgTrash)?`<button class="btn sm" data-a="pgHome" style="margin-bottom:10px">← Бүх хуудас</button>`:`<div class="pgside pn">${pgSideHTML()}</div>`}<div class="pgmain pn">${main}</div></div>`;
};
function pgAfter(){const ta=$('#pgBody');if(ta){pgAuto(ta);if(ui.pgCaret!=null){ta.focus();ta.setSelectionRange(ui.pgCaret,ui.pgCaret);ui.pgCaret=null}}}
function pgAuto(ta){ta.style.height='auto';ta.style.height=Math.max(260,ta.scrollHeight+4)+'px'}
function slCheck(ta){
 const pop=$('#slPop');if(!pop)return;const pre=ta.value.slice(0,ta.selectionStart),line=pre.slice(pre.lastIndexOf('\n')+1);
 let m=line.match(/(?:^|\s)\/([^\s\/]*)$/),lk=pre.match(/\[\[([^\]\n|]*)$/);
 if(lk){const q=lk[1].toLowerCase(),R=pgs().filter(x=>x.id!==ui.pg&&x.t.toLowerCase().includes(q)).slice(0,8);ui.sl={mode:'link',q:lk[1],start:pre.length-lk[1].length,i:0,items:R.map(x=>x.id)};
  pop.innerHTML=R.map((x,i)=>`<div class="aci ${i?'':'on'}" data-a="slPick" data-id="${i}"><i>${esc(x.icon||'📄')}</i>${esc(x.t)}</div>`).join('')+(lk[1].trim()?`<div class="aci new ${R.length?'':'on'}" data-a="slPick" data-id="${R.length}">＋ Шинэ хуудас: “${esc(lk[1].trim())}”</div>`:'');
  if(lk[1].trim())ui.sl.items.push('__new');pop.classList.toggle('on',!!ui.sl.items.length);placeSl(ta);return}
 if(!m){pop.classList.remove('on');ui.sl=null;return}
 const q=m[1].toLowerCase(),R=SLASH.filter(s=>!q||s[2].toLowerCase().includes(q)||s[0].includes(q));
 if(!R.length){pop.classList.remove('on');ui.sl=null;return}
 ui.sl={mode:'slash',q:m[1],start:pre.length-m[1].length-1,i:0,items:R.map(s=>s[0])};
 pop.innerHTML=R.map((s,i)=>`<div class="aci sli ${i?'':'on'}" data-a="slPick" data-id="${i}"><i class="slk">${s[1]}</i>${s[2]}</div>`).join('');pop.classList.add('on');placeSl(ta);
}
function placeSl(ta){const pop=$('#slPop');try{const {x,y}=caretXY(ta);pop.style.left=Math.min(Math.max(8,x),Math.max(8,ta.clientWidth-290))+'px';pop.style.right='auto';pop.style.width='280px';pop.style.top=(y+6)+'px'}catch(e){}}
function slApply(idx){
 const ta=$('#pgBody'),s=ui.sl;if(!ta||!s)return;const id=s.items[idx];const e=ta.selectionStart;let ins='';
 if(s.mode==='link'){let t;if(id==='__new'){t=s.q.trim();const p=pgCur();pgNew({t,parent:p?p.id:''});}else t=S.notes.find(n=>n.id===id).t;
  let after=ta.value.slice(e);if(after.startsWith(']]'))after=after.slice(2);ta.value=ta.value.slice(0,s.start)+t+']]'+after;const c=s.start+t.length+2;ta.setSelectionRange(c,c)}
 else{const it=SLASH.find(x=>x[0]===id);ins=it[3];
  if(ins==='__SUB__'){const cur=pgCur();const k=pgNew({t:'Шинэ дэд хуудас',parent:cur.id});ins='[['+k.t+']]';toast('Дэд хуудас үүслээ')}
  const lineStart=ta.value.lastIndexOf('\n',s.start-1)+1,onlySlash=ta.value.slice(lineStart,s.start).trim()==='';
  const before=ta.value.slice(0,s.start),after=ta.value.slice(e);const pre=!onlySlash&&/^(#|-|1\.|>|\||---)/.test(ins)?'\n':'';
  ta.value=before+pre+ins+after;const c=(before+pre+ins).length;ta.setSelectionRange(c,c)}
 $('#slPop').classList.remove('on');ui.sl=null;ta.focus();ta.dispatchEvent(new Event('input',{bubbles:true}));
}
Object.assign(A,{
 pgOpen:id=>{ui.pg=id;ui.pgTrash=false;ui.pgEdit=false;ui.pgIcon=ui.pgCover=ui.pgMenu=false;ui.pgNewM=false;if(cur()!=='notes')go('notes');else route();scrollTo({top:0})},
 pgHome:()=>{ui.pg='';ui.pgTrash=false;route()},
 pgTrashV:()=>{ui.pg='';ui.pgTrash=true;route()},
 pgTog:(id,b,e)=>{e&&e.stopPropagation();ui['pgo_'+id]=ui['pgo_'+id]===false;route()},
 pgNewMenu:()=>{ui.pgNewM=!ui.pgNewM;route();scrollTo({top:0})},
 pgTpl:k=>{const t=PG_TPL.find(x=>x[0]===k);const p=pgNew({t:k==='blank'?'Нэргүй хуудас':t[2],icon:t[1],cover:t[3],body:t[4]});ui.pgNewM=false;A.pgOpen(p.id);ui.pgEdit=true;route();setTimeout(()=>{const ti=$('#pgTitle');if(ti&&k==='blank'){ti.focus();ti.select()}},60)},
 pgEditT:()=>{ui.pgEdit=!ui.pgEdit;ui.pgMenu=false;route();if(ui.pgEdit)setTimeout(()=>{const t=$('#pgBody');t&&t.focus()},40)},
 pgViewClick:(_,el,e)=>{if(e&&e.detail>=2&&!e.target.closest('a,.cbx,summary')){ui.pgEdit=true;route();setTimeout(()=>{const t=$('#pgBody');t&&t.focus()},40)}},
 pgIconT:()=>{ui.pgIcon=!ui.pgIcon;ui.pgCover=false;route()},
 pgIconSet:ic=>{const p=pgCur();p.icon=ic;p.u=Date.now();ui.pgIcon=false;save();route()},
 pgCoverT:()=>{ui.pgCover=!ui.pgCover;ui.pgIcon=false;route()},
 pgCoverSet:k=>{const p=pgCur();p.cover=k==='none'?'':k;p.u=Date.now();ui.pgCover=false;save();route()},
 pgFav:()=>{const p=pgCur();p.fav=!p.fav;save();route()},
 pgMenuT:()=>{ui.pgMenu=!ui.pgMenu;route()},
 pgSub:()=>{const cur=pgCur();const k=pgNew({t:'Шинэ дэд хуудас',parent:cur.id});ui['pgo_'+cur.id]=true;A.pgOpen(k.id);ui.pgEdit=true;route();setTimeout(()=>{const t=$('#pgTitle');t&&(t.focus(),t.select())},50)},
 pgDup:()=>{const p=pgCur();const n=pgNew({...p,t:p.t+' (хуулбар)'});A.pgOpen(n.id);toast('Хуулбар үүслээ')},
 pgCopyMd:async()=>{const p=pgCur();ui.pgMenu=false;try{await navigator.clipboard.writeText(`# ${p.t}\n\n${p.body}`);toast('Хуулагдлаа')}catch(e){toast('Хуулж чадсангүй')}route()},
 pgDel:()=>{const p=pgCur();const mark=x=>{x.trashed=Date.now();pgKids(x.id).forEach(mark)};mark(p);ui.pg=p.parent||'';ui.pgMenu=false;save();route();toast('Хогийн сав руу шилжлээ')},
 pgRestore:id=>{const p=S.notes.find(n=>n.id===id);delete p.trashed;if(p.parent&&!pgs().some(n=>n.id===p.parent))p.parent='';save();route();toast('Сэргээгдлээ')},
 pgPurge:(id,b)=>confirmDel(b,()=>{S.notes=S.notes.filter(n=>n.id!==id);save();route()}),
 pgLink:(_,el)=>{const t=el.dataset.t;let p=pgFind(t);if(!p){const cur=pgCur();p=pgNew({t,parent:cur?cur.id:''});toast('“'+t+'” хуудас үүслээ')}A.pgOpen(p.id)},
 mdChk:id=>{const p=pgCur();if(!p)return;const L=p.body.split('\n');const i=+id;if(L[i]==null)return;L[i]=L[i].replace(/\[( |x|X)\]/,m=>m==='[ ]'?'[x]':'[ ]');p.body=L.join('\n');p.u=Date.now();save();const v=$('.pgview');if(v)v.innerHTML=md(p.body,'pg',{chk:true})},
 slPick:id=>slApply(+id),
 newNote:()=>{ui.pgNewM=true;if(cur()!=='notes')go('notes');else route()},
 editNote:id=>A.pgOpen(id),
});
/* хогийн савыг 30 хоногийн дараа цэвэрлэнэ */
setTimeout(()=>{const lim=Date.now()-30*864e5,n=S.notes.length;S.notes=S.notes.filter(x=>!x.trashed||x.trashed>lim);if(S.notes.length!==n)save()},4000);
document.addEventListener('input',e=>{const el=e.target;
 if(el.id==='pgBody'){const p=pgCur();if(!p)return;p.body=el.value;p.u=Date.now();saveSoon();pgAuto(el);slCheck(el);return}
 if(el.id==='pgTitle'){const p=pgCur();if(!p)return;p.t=el.value||'Нэргүй хуудас';p.u=Date.now();saveSoon();const s=$('.pgside');if(s&&!ui.pgq)clearTimeout(el._t),el._t=setTimeout(()=>{s.innerHTML=pgSideHTML()},400);return}
 if(el.id==='pgTags'){const p=pgCur();if(!p)return;p.tags=el.value;p.u=Date.now();saveSoon();return}
 if(el.id==='pgq'){ui.pgq=el.value;const s=$('.pgside');if(s){const pos=el.selectionStart;s.innerHTML=pgSideHTML();const n=$('#pgq');n.focus();n.setSelectionRange(pos,pos)}return}
},true);
document.addEventListener('keydown',e=>{const el=e.target;
 if(el.id==='pgBody'){
  if(ui.sl&&$('#slPop.on')){const items=[...document.querySelectorAll('#slPop .aci')];
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopImmediatePropagation();ui.sl.i=(ui.sl.i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;items.forEach((x,i)=>x.classList.toggle('on',i===ui.sl.i));return}
   if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();e.stopImmediatePropagation();slApply(ui.sl.i);return}
   if(e.key==='Escape'){e.stopImmediatePropagation();$('#slPop').classList.remove('on');ui.sl=null;return}}
  if((e.ctrlKey||e.metaKey)&&(e.key==='b'||e.key==='i')){e.preventDefault();fmtTA(el,e.key);return}
  if(e.key==='Enter'&&!e.shiftKey){const s=el.selectionStart,v=el.value,ls=v.lastIndexOf('\n',s-1)+1,line=v.slice(ls,s);const m=line.match(/^(\s*(?:[-*] \[[ xX]\] |[-*] |\d+\. |> ))/);
   if(m){e.preventDefault();if(line.trim()===m[1].trim()){el.setRangeText('',ls,s,'end')}else{let pre=m[1].replace(/\[[xX]\]/,'[ ]');const n=pre.match(/^(\s*)(\d+)\. /);if(n)pre=n[1]+(+n[2]+1)+'. ';el.setRangeText('\n'+pre,s,el.selectionEnd,'end')}el.dispatchEvent(new Event('input',{bubbles:true}))}}
  if(e.key==='Escape'){e.preventDefault();A.pgEditT()}
 }
 if(el.id==='pgTitle'&&e.key==='Enter'){e.preventDefault();if(!ui.pgEdit)A.pgEditT();else{const t=$('#pgBody');t&&t.focus()}}
},true);
document.addEventListener('click',e=>{if(!e.target.closest('.pgpick')&&!e.target.closest('[data-a=pgIconT]')&&!e.target.closest('[data-a=pgCoverT]')&&(ui.pgIcon||ui.pgCover)){ui.pgIcon=ui.pgCover=false;if(cur()==='notes')route()}},true);

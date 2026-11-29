/* AZATH0TH · Миний Ертөнц — Хүмүүс
   Хүн бүрт карт: хэн бэ, хэзээ, хаана танилцсан, уулзалт бүрийн тэмдэглэл, холбоотой мөчүүд, төрсөн өдөр.
   Энэ хэсэг үргэлж хувийн — портфолио, нийтлэх, AI-д огт ордоггүй. */
Object.assign(ui,{person:'',pq:''});
const pplF=[{k:'name',label:'Нэр',ph:'Болд'},{k:'who',label:'Хэн бэ',ph:'Ангийн найз, хамтран ажиллагч…',opt:true},
 {k:'metDate',label:'Танилцсан огноо',type:'date',opt:true},{k:'metPlace',label:'Хаана танилцсан',ph:'Шинхан, хэлний бэлтгэл',opt:true},
 {k:'bday',label:'Төрсөн өдөр',type:'date',opt:true},{k:'contact',label:'Холбоо барих (заавал биш)',ph:'@instagram, утас…',opt:true}];
const pFind=id=>(S.people||[]).find(p=>p.id===id);
function bdayIn(p){if(!p.bday)return null;const [,m,d]=p.bday.split('-');const t=new Date(TODAY()+'T00:00');let n=new Date(t.getFullYear(),+m-1,+d);if(n<t)n=new Date(t.getFullYear()+1,+m-1,+d);return Math.round((n-t)/864e5)}
function pMoments(p){return S.journal.filter(j=>moOpen(j)&&Array.isArray(j.people)&&j.people.includes(p.id)).sort((a,b)=>b.date.localeCompare(a.date))}
function pAvatar(p,cls=''){return p.photo?`<div class="pp-av ${cls}" data-mp="${esc(p.photo.t||p.photo.p)}"></div>`:`<div class="pp-av ${cls} ini">${esc((p.name||'?').trim().slice(0,1).toUpperCase())}</div>`}
function personHTML(p){const n=[...(p.notes||[])].sort((a,b)=>(b.d||'').localeCompare(a.d||'')),M=pMoments(p),bd=bdayIn(p);
 return `<button class="btn sm" data-a="pBack" style="margin-bottom:12px">← Бүх хүмүүс</button>
 <div class="grid g2"><div class="pn studs pp-card big">${pAvatar(p,'lg')}
  <div><h2 style="margin:0 0 4px;font:700 34px var(--goth)">${esc(p.name)}</h2>${p.who?`<div class="muted">${esc(p.who)}</div>`:''}
  <div class="pp-meta">${p.metDate||p.metPlace?`<span>🤝 ${esc([p.metDate&&fmtD(p.metDate),p.metPlace].filter(Boolean).join(' · '))}</span>`:''}${p.bday?`<span>🎂 ${esc(fmtD(p.bday))}${bd!=null?` · ${bd===0?'<b>Өнөөдөр!</b>':bd+' хоногийн дараа'}`:''}</span>`:''}${p.contact?`<span>☍ ${esc(p.contact)}</span>`:''}</div>
  <div class="row" style="gap:6px;margin-top:12px;flex-wrap:wrap"><button class="btn sm" data-a="pEd" data-id="${p.id}">✎ Засах</button><label class="btn sm"><input type="file" accept="image/*" hidden data-pimg="${p.id}">📷 Зураг</label></div></div></div>
  <div class="pn"><h3><span class="g">✎</span>Уулзалтын тэмдэглэл</h3>
   <div class="row" style="gap:6px;margin-bottom:10px"><input class="in" type="date" id="pnD" value="${TODAY()}" style="width:auto"><input class="in" id="pnT" placeholder="Юу ярилцсан, юу болсон… (Enter)" style="flex:1"></div>
   ${n.map(x=>`<div class="li"><span class="lbl" style="min-width:86px">${esc(fmtD(x.d))}</span><div class="t">${esc(x.t)}</div><button class="ib" data-a="pNoteDel" data-id="${x.id}">✕</button></div>`).join('')||'<div class="empty" style="padding:12px">Одоогоор тэмдэглэл алга</div>'}</div></div>
 <div class="pn" style="margin-top:14px"><h3><span class="g">☾</span>Холбоотой мөчүүд · ${M.length}</h3>
  ${M.length?`<div class="mo-grid">${M.map(moTile).join('')}</div>`:'<p class="muted" style="margin:0;font-size:12.5px">Мөч дээрх «👥 Хүмүүс» талбарт энэ хүний нэрийг бичвэл энд гарна.</p>'}</div>`}
V.people=()=>{const P=S.people||[];const p=ui.person&&pFind(ui.person);
 if(p)return head('people','Хувийн','Хүмүүс','')+personHTML(p);
 const q=(ui.pq||'').toLowerCase(),L=P.filter(x=>!q||[x.name,x.who,x.metPlace].join(' ').toLowerCase().includes(q)).sort((a,b)=>(a.name||'').localeCompare(b.name||''));
 const soon=P.map(x=>({x,d:bdayIn(x)})).filter(z=>z.d!=null&&z.d<=30).sort((a,b)=>a.d-b.d);
 return head('people','Үргэлж хувийн','Хүмүүс','Миний амьдралд байгаа хүмүүс — хэзээ, хаана танилцсан, юу ярилцсан. Энэ хэсэг хэзээ ч нийтлэгдэхгүй.',`<button class="btn red" data-a="pNew">+ Хүн нэмэх</button>`)+
 (soon.length?`<div class="pn" style="margin-bottom:14px"><div class="lbl" style="color:var(--acc);margin-bottom:6px">🎂 Удахгүй төрсөн өдөр</div>${soon.map(({x,d})=>`<div class="li" style="cursor:pointer" data-a="pOpen" data-id="${x.id}"><b>${esc(x.name)}</b><span class="sp"></span><span class="tag ${d<=7?'hot':''}">${d===0?'Өнөөдөр':d+' хоног'}</span></div>`).join('')}</div>`:'')+
 `<input class="in" id="pq" placeholder="Хүмүүсээс хайх…" value="${esc(ui.pq||'')}" style="margin-bottom:12px">`+
 (L.length?`<div class="pp-grid">${L.map(x=>`<div class="pn pp-card" data-a="pOpen" data-id="${x.id}">${pAvatar(x)}<div><b>${esc(x.name)}</b><small class="muted">${esc(x.who||'')}</small><small class="muted">${(x.notes||[]).length} тэмдэглэл · ${pMoments(x).length} мөч</small></div></div>`).join('')}</div>`
 :'<div class="empty">Одоогоор хүн алга.</div>')};
/* Нүүр хуудсанд: 7 хоногийн доторх төрсөн өдөр + шинээр нээгдсэн капсул */
function remindersHTML(){const b=(S.people||[]).map(x=>({x,d:bdayIn(x)})).filter(z=>z.d!=null&&z.d<=7).sort((a,b)=>a.d-b.d),c=typeof capFresh==='function'?capFresh():[];
 if(!b.length&&!c.length)return '';
 return `<div class="pn full rm-bar">${c.map(x=>`<div class="rm-i hot" data-go="capsule">✉ <b>Капсул нээгдлээ:</b> ${esc(x.t||'Ирээдүйн өөртөө')} <span class="sp"></span><span class="btn sm red">Нээх</span></div>`).join('')}
  ${b.map(({x,d})=>`<div class="rm-i" data-a="pOpen" data-id="${x.id}">🎂 <b>${esc(x.name)}</b> — ${d===0?'өнөөдөр төрсөн өдөр нь!':d+' хоногийн дараа төрсөн өдөр'}</div>`).join('')}</div>`}
const _vHomePpl=V.home;
V.home=()=>{const h=_vHomePpl(),r=remindersHTML();if(!r)return h;const k='<div class="grid dash">';const i=h.indexOf(k);return i<0?r+h:h.slice(0,i)+r+h.slice(i)};
Object.assign(A,{
 pNew:()=>openForm('Хүн нэмэх',pplF,{},o=>{S.people=S.people||[];const p={id:uid(),...o,notes:[]};S.people.push(p);ui.person=p.id}),
 pEd:id=>{const p=pFind(id);openForm('Засах',pplF,p,o=>Object.assign(p,o),()=>{if(p.photo){mediaDel(p.photo.p);mediaDel(p.photo.t)}S.people=S.people.filter(x=>x.id!==id);S.journal.forEach(j=>{if(Array.isArray(j.people))j.people=j.people.filter(x=>x!==id)});ui.person=''})},
 pOpen:id=>{ui.person=id;if(cur()!=='people')go('people');else route();scrollTo({top:0})},
 pBack:()=>{ui.person='';route()},
 pNoteDel:id=>{const p=pFind(ui.person);p.notes=(p.notes||[]).filter(x=>x.id!==id);save();route()},
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='pnT'&&e.target.value.trim()){const p=pFind(ui.person);if(!p)return;p.notes=p.notes||[];p.notes.push({id:uid(),d:($('#pnD')||{}).value||TODAY(),t:e.target.value.trim()});save();route();setTimeout(()=>{const t=$('#pnT');t&&t.focus()},30)}});
document.addEventListener('input',e=>{if(e.target.id==='pq'){ui.pq=e.target.value;const pos=e.target.selectionStart;route();const n=$('#pq');if(n){n.focus();n.setSelectionRange(pos,pos)}}});
document.addEventListener('change',async e=>{const id=e.target.dataset&&e.target.dataset.pimg;if(!id)return;const p=pFind(id),f=e.target.files[0];if(!p||!f)return;
 try{const big=await compressImg(f,800,.82),th=await compressImg(f,240,.75),k=uid();const pp=`m/ppl/${id}/${k}.${big.ext}`,tp=`m/ppl/${id}/${k}_t.${th.ext}`;await mediaPut(pp,big.blob);await mediaPut(tp,th.blob);
  if(p.photo){mediaDel(p.photo.p);mediaDel(p.photo.t)}p.photo={p:pp,t:tp};save();route()}catch(err){toast('Зургийг уншиж чадсангүй')}});

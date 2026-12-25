/* AZATH0TH · Миний Ертөнц — Бүх зүйлээс хайх ба «Энэ өдөр»
   Ctrl/⌘+K цонхонд 2+ тэмдэгт бичихэд даалгавар, мөч, хуудас, зохиол, хүмүүс, мөнгө, дасгал, мөрөөдөл,
   амьдралын үйл явдал, нээгдсэн капсул бүгдээс хайна. Монгол, солонгос, англи бичвэр бүгд ажиллана.
   Шүүлтүүр: in:мөнгө (хэсэг) · #шошго · 2026 / 2026-03 / 2026-03-05 (огноо). */
const SRCH_SEC={task:['✠','Даалгавар'],moment:['☾','Мөч'],page:['❖','Хуудас'],doc:['✒','Зохиол'],proj:['◈','Төсөл'],goal:['☩','Зорилго'],people:['☍','Хүмүүс'],
 money:['₩','Мөнгө'],fit:['⚔','Дасгал'],dream:['✧','Мөрөөдөл'],life:['✟','Амьдрал'],capsule:['✉','Капсул'],link:['↗','Холбоос']};
const SRCH_ALIAS={даалгавар:'task',task:'task',мөч:'moment',тэмдэглэл:'moment',дурсамж:'moment',moment:'moment',хуудас:'page',page:'page',зохиол:'doc',doc:'doc',төсөл:'proj',
 зорилго:'goal',хүмүүс:'people',хүн:'people',people:'people',мөнгө:'money',money:'money',дасгал:'fit',fit:'fit',мөрөөдөл:'dream',dream:'dream',амьдрал:'life',life:'life',капсул:'capsule',холбоос:'link',link:'link'};
function srchIndex(){const R=[],add=(sec,t,text,date,tags,f)=>R.push({sec,t:String(t||''),hay:(String(t||'')+' '+(text||'')).toLowerCase(),date:date||'',tags:(tags||[]).map(x=>String(x).toLowerCase()),f});
 S.tasks.forEach(x=>add('task',x.t,[x.tag,x.note].join(' '),x.due,x.tag?[x.tag]:[],()=>A.editTask(x.id)));
 S.journal.forEach(j=>{if(!moOpen(j))return;add('moment',j.t||fmtD(j.date),[j.body,j.place,moCols(j).join(' '),(j.people||[]).map(id=>(pFind(id)||{}).name).join(' ')].join(' '),j.date,tagsOf(j.body||''),()=>A.jOpen(j.id))});
 S.notes.forEach(n=>{if(n.trashed)return;add('page',n.t,n.body,(n.u?dkey(new Date(n.u)):''),(n.tags||'').split(',').map(s=>s.trim()).filter(Boolean),()=>A.pgOpen(n.id))});
 (S.docs||[]).forEach(d=>add('doc',d.t,d.body,d.u?dkey(new Date(d.u)):'',tagsOf(d.body||''),()=>docView(d)));
 S.projects.forEach(p=>add('proj',p.t,[p.desc,p.next].join(' '),p.due,[],()=>go('projects')));
 S.goals.forEach(g=>add('goal',g.t,(g.steps||[]).map(s=>s.t).join(' '),'',[],()=>go('goals')));
 (S.people||[]).forEach(p=>add('people',p.name,[p.who,p.metPlace,p.contact,(p.notes||[]).map(n=>n.t).join(' ')].join(' '),p.metDate,[],()=>A.pOpen(p.id)));
 ((S.money||{}).tx||[]).forEach(t=>{const c=typeof catOf==='function'?catOf(t.type,t.cat):null;add('money',(t.note||(c&&c[2])||t.cat||'')+' · '+(t.type==='in'?'+':'−')+WON(t.amt),[t.cat,c&&c[2]].join(' '),t.d,[],()=>go('money'))});
 ((S.fit||{}).logs||[]).forEach(l=>add('fit',l.name||(FK[l.kind]||[])[1]||'Дасгал',[l.note,l.km&&l.km+' км'].join(' '),l.d,[],()=>go('fit')));
 (S.dream||[]).forEach(d=>{if(d.type!=='img'||d.t)add('dream',d.t||'Мөрөөдөл',[d.why,d.s,d.by].join(' '),'',[],()=>go('dream'))});
 (S.life||[]).forEach(l=>add('life',l.t,[l.desc,l.place,l.when].join(' '),l.date,[],()=>go('life')));
 (S.capsules||[]).forEach(c=>{if(capOpen(c))add('capsule',c.t||'Ирээдүйн өөртөө',c.body,c.openAt,[],()=>go('capsule'))});
 S.links.forEach(l=>add('link',l.t,[l.url,l.cat].join(' '),'',l.cat?[l.cat]:[],()=>go('links')));
 return R}
/* Бичих самбарыг хассан тул олдсон зохиолыг унших цонхонд нээнэ */
function docView(d){$('#md').innerHTML=`<h3>✒ ${esc(d.t||'Гарчиггүй')}</h3><div class="md-view" style="max-height:62vh;overflow:auto">${md(d.body||'',null)||'<p class="muted">Хоосон</p>'}</div>
 <div class="acts"><button class="btn" id="dvC">Хуулах</button><span class="sp"></span><button class="btn red" id="dvX">Хаах</button></div>`;$('#ov').classList.add('show');$('#dvX').onclick=closeModal;
 $('#dvC').onclick=async()=>{try{await navigator.clipboard.writeText((d.t?'# '+d.t+'\n\n':'')+(d.body||''));toast('Хууллаа')}catch(e){toast('Хуулж чадсангүй')}}}
function srchRun(raw){let q=raw.trim().toLowerCase(),sec='',tag='',date='';
 q=q.replace(/(?:^|\s)in:(\S+)/,(m,s)=>{sec=SRCH_ALIAS[s]||'';return ' '}).replace(/(?:^|\s)#(\S+)/,(m,t)=>{tag=t;return ' '}).replace(/(?:^|\s)(\d{4}(?:-\d{2}(?:-\d{2})?)?)(?=\s|$)/,(m,d)=>{date=d;return ' '}).trim();
 const words=q.split(/\s+/).filter(Boolean);
 return srchIndex().filter(r=>(!sec||r.sec===sec)&&(!tag||r.tags.some(t=>t.includes(tag))||r.hay.includes('#'+tag))&&(!date||r.date.startsWith(date))&&words.every(w=>r.hay.includes(w)))
  .map(r=>({r,s:(words.length&&r.t.toLowerCase().includes(words[0])?2:1)+(r.date?r.date.localeCompare('1970')/1e9:0)})).sort((a,b)=>b.s-a.s||b.r.date.localeCompare(a.r.date)).slice(0,40).map(x=>x.r)}
const _drawPalS=drawPal;
drawPal=function(){
 if(typeof palMode!=='undefined'&&palMode==='docs')return _drawPalS();
 const raw=$('#palIn').value;if(raw.trim().length<2)return _drawPalS();
 const ql=raw.toLowerCase(),cmds=CMDS().filter(c=>c.l.toLowerCase().includes(ql)&&!/^(✠|☾|❖)$/.test(c.g)).slice(0,4);
 const hits=srchRun(raw).map(r=>({g:SRCH_SEC[r.sec][0],l:r.t,sub:SRCH_SEC[r.sec][1]+(r.date?' · '+r.date:''),f:r.f}));
 palItems=[...cmds,...hits];palIx=Math.min(palIx,Math.max(0,palItems.length-1));
 $('#palList').innerHTML=palItems.map((c,i)=>`<li class="${i===palIx?'on':''}" data-i="${i}"><span class="g">${c.g}</span><span class="pl-t">${esc(c.l)}</span>${c.sub?`<span class="lbl" style="margin-left:auto;white-space:nowrap">${esc(c.sub)}</span>`:''}</li>`).join('')||'<li class="muted">Илэрц олдсонгүй · Шүүлтүүр: in:мөнгө · #шошго · 2026-03</li>';
};
const _openPalS=openPal;openPal=function(m){_openPalS(m);if(!m||m==='cmd')$('#palIn').placeholder='Хайх эсвэл команд… (in:мөч · #шошго · 2026-03)'};
$('#palBtn').onclick=()=>openPal();

/* ---------- «Энэ өдөр»: 1, 2, 3, 5, 10 жилийн өмнөх бүх зүйл ---------- */
onThisDayHTML=function(){const T=dkey(),md_=T.slice(5),y=+T.slice(0,4),d=new Date(),me=d.getDate()>=26||d.getDate()<=3,ym=d.getDate()<=3?dkey(new Date(d.getFullYear(),d.getMonth()-1,1)).slice(0,7):T.slice(0,7);
 const groups=[1,2,3,5,10].map(n=>{const day=(y-n)+'-'+md_,it=[];
  S.journal.filter(j=>j.date===day).forEach(j=>it.push({g:'☾',t:moTitle(j),ph:moPhotos(j)[0],a:`data-a="jOpen" data-id="${j.id}"`}));
  ((S.fit||{}).logs||[]).filter(l=>l.d===day).forEach(l=>it.push({g:'⚔',t:(l.name||(FK[l.kind]||[])[1]||'Дасгал')+(+l.km?' · '+l.km+' км':''),a:'data-go="fit"'}));
  ((S.money||{}).tx||[]).filter(t=>t.d===day&&t.type!=='in').forEach(t=>it.push({g:'₩',t:(t.note||t.cat||'Зарлага')+' · '+WON(t.amt),a:'data-go="money"'}));
  (S.life||[]).filter(l=>l.date===day).forEach(l=>it.push({g:'✟',t:l.t,a:'data-go="life"'}));
  return {n,it}}).filter(g=>g.it.length);
 return `<div class="pn studs full mo-otd"><h3><span class="g">⟲</span>Энэ өдөр<span class="sp"></span><button class="btn sm" data-a="moRand">🎲 Санамсаргүй дурсамж</button>${me?`<button class="btn sm red" data-a="moCine" data-id="${ym}">🎬 ${+ym.slice(5)}-р сарын кино</button>`:''}</h3>
  ${groups.length?groups.map(g=>`<div class="otd-g"><span class="tag hot">${g.n} жилийн өмнө</span><div class="mo-otdl">${g.it.map(x=>`<div class="mo-otdi" ${x.a}>${x.ph?`<img data-mp="${esc(x.ph.t||x.ph.p)}" alt="">`:`<div class="mo-tl0">${x.g}</div>`}<div><b>${esc(x.t)}</b></div></div>`).join('')}</div></div>`).join('')
  :`<p class="muted" style="margin:0;font-size:12.5px">1, 2, 3, 5, 10 жилийн өмнөх энэ өдөр бүртгэл алга. Өнөөдрийн мөчөө үлдээвэл ирэх жилүүдэд энд гарч ирнэ.</p>`}</div>`};
/* 12-р сарын 20-ноос жилийн тойм санал болгоно */
const _vHomeRev=V.home;
V.home=()=>{const h=_vHomeRev(),d=new Date();if(!(d.getMonth()===11&&d.getDate()>=20))return h;
 const b=`<div class="pn full rm-bar"><div class="rm-i hot" data-a="revOpen">✦ <b>${d.getFullYear()} оны тойм бэлэн боллоо</b> — бичсэн үг, хуримтлал, дасгал, шилдэг зургууд <span class="sp"></span><span class="btn sm red">Үзэх</span></div></div>`;
 const k='<div class="grid dash">',i=h.indexOf(k);return i<0?b+h:h.slice(0,i)+b+h.slice(i)};
A.revOpen=()=>{ui.lifeTab='rev';ui.revY=new Date().getFullYear();go('life')};

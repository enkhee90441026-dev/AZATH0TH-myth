/* AZATH0TH · Миний Ертөнц — Мөнгө (мөн графикууд, ensX)
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
/* ================= МӨНГӨ · БИЕ БЯЛДАР · МӨРӨӨДӨЛ ================= */
const WON=n=>'₩'+Math.round(+n||0).toLocaleString('ko-KR');
const numIn=v=>+(String(v||'').replace(/[^\d.\-]/g,''))||0;
const OUTC=[['food','🍜','Хоол'],['rent','⌂','Түрээс'],['bus','🚇','Тээвэр'],['shop','🛒','Дэлгүүр'],['study','✎','Хичээл'],['home','🛏','Гэр ахуй'],['fun','✦','Зугаа'],['health','✚','Эрүүл мэнд'],['phone','☏','Утас, интернэт'],['other','·','Бусад']];
const INC=[['pay','₩','Цалин'],['part','⚒','Part-time'],['gift','✉','Гэрээс, бэлэг'],['oth','·','Бусад']];
const catOf=(t,c)=>(t==='in'?INC:OUTC).find(x=>x[0]===c)||['other','·','Бусад'];
const ymOf=(off=0)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()+off);return d.toISOString().slice(0,7)};
const ymLbl=ym=>{const [y,m]=ym.split('-');return `${y} оны ${+m}-р сар`};
function ensX(){
 if(!S.money||typeof S.money!=='object')S.money={};const M=S.money;
 if(!Array.isArray(M.tx))M.tx=[];if(!Array.isArray(M.goals))M.goals=[{id:uid(),t:'Ширээ авах',target:300000,saved:0,ic:'🪑'}];if(M.budget==null)M.budget=0;
 if(!S.fit||typeof S.fit!=='object')S.fit={};const F=S.fit;
 if(!Array.isArray(F.logs))F.logs=[];if(!Array.isArray(F.body))F.body=[];if(F.wk==null)F.wk=4;
 if(!Array.isArray(S.dream))S.dream=[];
}
/* SVG графикууд */
function lineSVG(pts,opt={}){
 if(pts.length<1)return '<div class="empty">Мэдээлэл алга</div>';
 const W=600,H=opt.h||180,P=28,ys=pts.map(p=>p.y),mn=Math.min(...ys),mx=Math.max(...ys),rg=mx-mn||1;
 const X=i=>pts.length===1?W/2:P+i*(W-2*P)/(pts.length-1),Y=v=>H-P-(v-mn)/rg*(H-2*P);
 const line=pts.map((p,i)=>`${X(i).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');
 const area=`${X(0)},${H-P} ${line} ${X(pts.length-1)},${H-P}`;
 const step=Math.ceil(pts.length/6);
 return `<svg class="mz-ch" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="mzg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--acc)" stop-opacity=".35"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs>
 ${[0,.5,1].map(f=>`<line x1="${P}" x2="${W-P}" y1="${P+f*(H-2*P)}" y2="${P+f*(H-2*P)}" stroke="#ffffff14"/><text x="2" y="${P+f*(H-2*P)-4}" class="mz-ax">${+(mx-f*rg).toFixed(1)}</text>`).join('')}
 <polygon points="${area}" fill="url(#mzg)"/><polyline points="${line}" fill="none" stroke="var(--acc)" stroke-width="2.4" vector-effect="non-scaling-stroke"/>
 ${pts.map((p,i)=>`<circle cx="${X(i)}" cy="${Y(p.y)}" r="4" fill="#050304" stroke="var(--acc)" stroke-width="2" vector-effect="non-scaling-stroke"/>${i%step===0||i===pts.length-1?`<text x="${X(i)}" y="${H-8}" text-anchor="middle" class="mz-ax">${esc(p.x)}</text>`:''}`).join('')}</svg>`;
}
function barsSVG(rows){ /* rows:[{x,a,b}] a=орлого b=зарлага */
 const W=600,H=170,P=24,mx=Math.max(1,...rows.flatMap(r=>[r.a,r.b])),bw=(W-2*P)/rows.length;
 return `<svg class="mz-ch" viewBox="0 0 ${W} ${H}">${rows.map((r,i)=>{const x=P+i*bw,ha=(r.a/mx)*(H-2*P),hb=(r.b/mx)*(H-2*P);
  return `<rect x="${x+bw*.18}" y="${H-P-ha}" width="${bw*.3}" height="${ha}" fill="#cfd2da" opacity=".55"/><rect x="${x+bw*.52}" y="${H-P-hb}" width="${bw*.3}" height="${hb}" fill="var(--acc)"/><text x="${x+bw/2}" y="${H-6}" text-anchor="middle" class="mz-ax">${esc(r.x)}</text>`}).join('')}
 <line x1="${P}" x2="${W-P}" y1="${H-P}" y2="${H-P}" stroke="#ffffff22"/></svg>`;
}
const kpi=(l,v,s='',hot)=>`<div class="mz-k ${hot?'hot':''}"><small>${l}</small><b>${v}</b>${s?`<i>${s}</i>`:''}</div>`;

/* ---------- МӨНГӨ ---------- */
V.money=()=>{ensX();const M=S.money,ym=ymOf(ui.mOff||0);
 const tx=M.tx.filter(t=>(t.d||'').slice(0,7)===ym).sort((a,b)=>b.d<a.d?-1:b.d>a.d?1:0);
 const inc=tx.filter(t=>t.type==='in').reduce((s,t)=>s+t.amt,0),out=tx.filter(t=>t.type!=='in').reduce((s,t)=>s+t.amt,0);
 const byC={};tx.filter(t=>t.type!=='in').forEach(t=>byC[t.cat]=(byC[t.cat]||0)+t.amt);
 const cats=Object.entries(byC).sort((a,b)=>b[1]-a[1]);const mxC=cats.length?cats[0][1]:1;
 const days=new Date(+ym.slice(0,4),+ym.slice(5),0).getDate(),isCur=!(ui.mOff||0),dayN=isCur?new Date().getDate():days;
 const six=[...Array(6)].map((_,i)=>{const k=ymOf((ui.mOff||0)-5+i);const L=M.tx.filter(t=>(t.d||'').slice(0,7)===k);return{x:+k.slice(5)+'-р',a:L.filter(t=>t.type==='in').reduce((s,t)=>s+t.amt,0),b:L.filter(t=>t.type!=='in').reduce((s,t)=>s+t.amt,0)}});
 const ty=ui.mType||'out',C=ty==='in'?INC:OUTC,sc=ui.mCat&&C.some(c=>c[0]===ui.mCat)?ui.mCat:C[0][0];
 const groups={};tx.forEach(t=>(groups[t.d]=groups[t.d]||[]).push(t));
 const bud=+M.budget||0;
 return head('money','Алт ба цус','Мөнгө','Орсон, гарсан вон бүрээ бүртгэ. Хуримтлал бол ирээдүйн өөрт өгөх бэлэг.',`<button class="btn" data-a="mGoalNew">+ Хуримтлалын зорилго</button>`)+
 `<div class="mz-mon"><button class="ib" data-a="mOff" data-id="-1">‹</button><b>${ymLbl(ym)}</b><button class="ib" data-a="mOff" data-id="1" ${isCur?'disabled':''}>›</button></div>
 <div class="mz-kp">${kpi('Орлого',WON(inc))}${kpi('Зарлага',WON(out),'Өдөрт дунджаар '+WON(out/Math.max(1,dayN)),true)}${kpi('Үлдэгдэл',WON(inc-out),inc?Math.round((inc-out)/inc*100)+'% хэмнэсэн':'')}${kpi('Сарын төсөв',bud?WON(bud):'—',bud?(out>bud?'Хэтэрсэн '+WON(out-bud):'Үлдсэн '+WON(bud-out)):'<a data-a="mBud">Тогтоох</a>')}</div>
 ${bud?`<div class="bar mz-bud" data-a="mBud" title="Төсөв засах"><i style="width:${Math.min(100,out/bud*100)}%;${out>bud?'filter:hue-rotate(-20deg) saturate(2)':''}"></i></div>`:''}
 <div class="grid g2" style="margin-top:14px">
 <div class="pn studs"><h3><span class="g">✚</span>Шинэ бүртгэл</h3>
  <div class="seg mz-seg"><button class="${ty==='out'?'on':''}" data-a="mType" data-id="out">− Зарлага</button><button class="${ty==='in'?'on':''}" data-a="mType" data-id="in">+ Орлого</button></div>
  <input class="in mz-amt" id="mAmt" inputmode="numeric" placeholder="₩ 0" autocomplete="off">
  <div class="mz-qa">${[1000,5000,10000,50000].map(v=>`<button class="chip" data-a="mQuick" data-id="${v}">+${v.toLocaleString('ko-KR')}</button>`).join('')}</div>
  <div class="mz-cats">${C.map(([k,g,l])=>`<button class="${k===sc?'on':''}" data-a="mCat" data-id="${k}"><span>${g}</span>${l}</button>`).join('')}</div>
  <div class="row" style="gap:8px"><input class="in" id="mNote" placeholder="Тэмдэглэл (заавал биш)" style="flex:1"><input class="in" id="mDate" type="date" value="${isCur?TODAY():ym+'-01'}" style="width:150px"></div>
  <button class="btn red" data-a="mAdd" style="width:100%;margin-top:10px">Бүртгэх</button></div>
 <div class="pn studs"><h3><span class="g">◔</span>Юунд зарцуулав</h3>
  ${cats.length?cats.map(([c,v])=>{const k=catOf('out',c);return `<div class="mz-cr"><span class="mz-ci">${k[1]}</span><div style="flex:1"><div class="row" style="justify-content:space-between"><span>${k[2]}</span><b>${WON(v)}</b></div><div class="bar"><i style="width:${v/mxC*100}%"></i></div></div><small>${out?Math.round(v/out*100):0}%</small></div>`}).join(''):'<div class="empty">Энэ сард зарлага бүртгээгүй байна</div>'}
  <div class="lbl" style="margin:16px 0 4px">Сүүлийн 6 сар · <span style="color:#cfd2da">■ орлого</span> <span style="color:var(--acc)">■ зарлага</span></div>${barsSVG(six)}</div>
 </div>
 <div class="pn studs" style="margin-top:14px"><h3><span class="g">☩</span>Хуримтлалын зорилго</h3>
  <div class="mz-goals">${M.goals.map(g=>{const p=g.target?Math.min(100,Math.round(g.saved/g.target*100)):0;return `<div class="mz-goal ${p>=100?'won':''}"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><span class="mz-gi">${esc(g.ic||'✦')}</span><b>${esc(g.t)}</b></div><button class="ib" data-a="mGoalEd" data-id="${g.id}" title="Засах">✎</button></div>
   <div class="mz-gv"><b>${WON(g.saved)}</b> / ${WON(g.target)}</div><div class="bar" style="height:9px"><i style="width:${p}%"></i></div>
   <div class="row" style="justify-content:space-between;margin-top:8px"><small>${p>=100?'✠ Биелсэн!':p+'% · дутуу '+WON(g.target-g.saved)}${g.by?' · '+esc(g.by)+' хүртэл':''}</small><div class="row" style="gap:6px"><button class="chip" data-a="mGoalAdd" data-id="${g.id}|-1">−</button><button class="chip on" data-a="mGoalAdd" data-id="${g.id}|1">+ Нэмэх</button></div></div></div>`}).join('')||'<div class="empty">Зорилго нэмээрэй</div>'}</div></div>
 <div class="pn studs" style="margin-top:14px"><h3><span class="g">☰</span>Гүйлгээ · ${tx.length}</h3>
  ${Object.keys(groups).map(d=>{const L=groups[d],net=L.reduce((s,t)=>s+(t.type==='in'?t.amt:-t.amt),0);return `<div class="mz-day"><div class="mz-dh"><span>${fmtD(d)} · ${WDS[new Date(d+'T00:00').getDay()]}</span><span class="${net<0?'neg':'pos'}">${net<0?'−':'+'}${WON(Math.abs(net))}</span></div>
   ${L.map(t=>{const k=catOf(t.type,t.cat);return `<div class="mz-tx"><span class="mz-ci">${k[1]}</span><div style="flex:1;min-width:0"><b>${k[2]}</b>${t.note?`<small>${esc(t.note)}</small>`:''}</div><span class="${t.type==='in'?'pos':'neg'}">${t.type==='in'?'+':'−'}${WON(t.amt)}</span><button class="ib" data-a="mDel" data-id="${t.id}" title="Устгах">✕</button></div>`}).join('')}</div>`}).join('')||'<div class="empty">Гүйлгээ алга. Дээрээс эхний бүртгэлээ хий.</div>'}
 </div>`;
};

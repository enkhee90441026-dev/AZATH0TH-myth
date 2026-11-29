/* AZATH0TH · Миний Ертөнц — Даалгавар: самбар, хүснэгт, хуанли
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
V.tasks=()=>{
 const tags=[...new Set(S.tasks.map(t=>t.tag).filter(Boolean))];
 const f=ui.tag;
 return head('tasks','Ажлын тавцан','Даалгавар','Картыг чирж зөөх эсвэл ← → товчоор баганаас баганад шилжүүлээрэй.',`<button class="btn red" data-a="newTask">+ Шинэ</button><button class="btn" data-a="clearDone">Дууссаныг цэвэрлэх</button>`)+
 (tags.length?`<div class="chips" style="margin-bottom:14px"><button class="chip ${!f?'on':''}" data-a="tagF" data-id="">Бүгд</button>${tags.map(t=>`<button class="chip ${f===t?'on':''}" data-a="tagF" data-id="${esc(t)}">${esc(t)}</button>`).join('')}</div>`:'')+
 `<div class="kb">${COLS.map(([c,l],ci)=>{const L=S.tasks.filter(t=>t.col===c&&(!f||t.tag===f));return `<div class="col" data-c="${c}"><header>${l}<span>${String(L.length).padStart(2,'0')}</span></header><div class="cards">${L.map(t=>`
  <div class="tk" draggable="true" data-tid="${t.id}"><div class="tt">${esc(t.t)}</div><div class="ft">${t.tag?`<span class="tag">${esc(t.tag)}</span>`:''}${t.due?`<span class="tag ${t.due<=TODAY()&&c!=='done'?'hot':''}">⏳ ${fmtD(t.due)}</span>`:''}<span class="sp"></span><span class="ops">${ci>0?`<button class="ib" data-a="mv" data-id="${t.id}" data-d="-1" title="Өмнөх багана">←</button>`:''}${ci<2?`<button class="ib" data-a="mv" data-id="${t.id}" data-d="1" title="Дараагийн багана">→</button>`:''}<button class="ib" data-a="editTask" data-id="${t.id}" title="Засах">✎</button><button class="ib" data-a="delTask" data-id="${t.id}" title="Устгах">✕</button></span></div></div>`).join('')||'<div class="empty" style="padding:16px">Хоосон</div>'}</div></div>`}).join('')}</div>`;
};


/* ================= ДААЛГАВАР: Хүснэгт ба Хуанли харагдац ================= */
const PRI={high:['🔴','Өндөр',0],mid:['🟡','Дунд',1],low:['⚪','Бага',2]};
taskF.splice(3,0,{k:'pr',label:'Ач холбогдол',type:'select',opts:[['','—'],['high','🔴 Өндөр'],['mid','🟡 Дунд'],['low','⚪ Бага']]});
Object.assign(ui,{tv:'board',tSort:'due',tDir:1,tq:'',tCal:''});
const _vTasks=V.tasks;
V.tasks=()=>{
 const sw=`<div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px"><div class="seg tvseg">${[['board','▥ Самбар'],['table','▤ Хүснэгт'],['cal','▦ Хуанли']].map(([k,l])=>`<button class="${ui.tv===k?'on':''}" data-a="tView" data-id="${k}">${l}</button>`).join('')}</div>${ui.tv!=='board'?`<input class="in" id="tq" placeholder="Даалгавар хайх…" value="${esc(ui.tq||'')}" style="max-width:240px;padding:8px 10px">`:''}</div>`;
 const html=_vTasks();
 if(ui.tv==='board')return html.replace('<div class="kb">',sw+'<div class="kb">');
 const headEnd=html.indexOf('<div class="kb">');const top=html.slice(0,headEnd);
 return top+sw+(ui.tv==='table'?tTable():tCal());
};
function tList(){const q=(ui.tq||'').toLowerCase();return S.tasks.filter(t=>(!ui.tag||t.tag===ui.tag)&&(!q||(t.t+' '+(t.tag||'')).toLowerCase().includes(q)))}
function tTable(){
 const k=ui.tSort,d=ui.tDir,colI=c=>COLS.findIndex(x=>x[0]===c);
 const key={t:x=>x.t.toLowerCase(),col:x=>colI(x.col),pr:x=>PRI[x.pr]?PRI[x.pr][2]:9,due:x=>x.due||'9999',tag:x=>x.tag||'~'}[k]||(x=>0);
 const L=tList().sort((a,b)=>{const A=key(a),B=key(b);return (A<B?-1:A>B?1:0)*d});
 const th=(c,l)=>`<th data-a="tSort" data-id="${c}" class="${k===c?'on':''}">${l}${k===c?(d>0?' ↑':' ↓'):''}</th>`;
 return `<div class="pn" style="padding:0;overflow:auto"><table class="ttbl"><thead><tr><th style="width:34px"></th>${th('t','Нэр')}${th('col','Төлөв')}${th('pr','Ач холбогдол')}${th('tag','Шошго')}${th('due','Хугацаа')}<th></th></tr></thead><tbody>
 ${L.map(t=>`<tr class="${t.col==='done'?'dn':''}"><td><input type="checkbox" class="chk" ${t.col==='done'?'checked':''} data-ch="tDone" data-id="${t.id}"></td><td class="tn" data-a="editTask" data-id="${t.id}">${esc(t.t)}</td>
 <td><select class="tsel s-${t.col}" data-ch="tCol" data-id="${t.id}">${COLS.map(([c,l])=>`<option value="${c}" ${t.col===c?'selected':''}>${l}</option>`).join('')}</select></td>
 <td><select class="tsel" data-ch="tPr" data-id="${t.id}"><option value="">—</option>${Object.entries(PRI).map(([p,[i,l]])=>`<option value="${p}" ${t.pr===p?'selected':''}>${i} ${l}</option>`).join('')}</select></td>
 <td>${t.tag?`<span class="tag">${esc(t.tag)}</span>`:''}</td><td class="${t.due&&t.due<dkey()&&t.col!=='done'?'od':''}">${t.due?fmtD(t.due):''}</td><td><button class="ib" data-a="delTask" data-id="${t.id}">✕</button></td></tr>`).join('')}
 <tr class="addr"><td></td><td colspan="6"><input class="in" id="tAddRow" placeholder="+ Шинэ даалгавар бичээд Enter" style="border:0;background:none;padding:6px 0"></td></tr></tbody></table></div>`;
}
function tCal(){
 const base=ui.tCal?new Date(ui.tCal+'-01T12:00'):new Date();const y=base.getFullYear(),m=base.getMonth();
 const first=new Date(y,m,1),start=(first.getDay()+6)%7,days=new Date(y,m+1,0).getDate(),T=dkey(),L=tList();
 let cells='';for(let i=0;i<start;i++)cells+='<div class="tcd emp"></div>';
 for(let d=1;d<=days;d++){const k=dkey(new Date(y,m,d)),D=L.filter(t=>t.due===k);
  cells+=`<div class="tcd ${k===T?'t':''}" data-a="tCalNew" data-id="${k}"><span class="tcn">${d}</span>${D.slice(0,4).map(t=>`<div class="tcc ${t.col}" data-a="editTask" data-id="${t.id}">${PRI[t.pr]?PRI[t.pr][0]+' ':''}${esc(t.t)}</div>`).join('')}${D.length>4?`<div class="lbl">+${D.length-4}</div>`:''}</div>`}
 const nod=L.filter(t=>!t.due&&t.col!=='done');
 return `<div class="pn studs"><div class="row" style="justify-content:space-between;margin-bottom:10px"><button class="ib" data-a="tCalM" data-id="-1">‹</button><b style="font:700 22px var(--serif)">${y} оны ${m+1}-р сар</b><button class="ib" data-a="tCalM" data-id="1">›</button></div>
 <div class="tcal">${['Даваа','Мягмар','Лхагва','Пүрэв','Баасан','Бямба','Ням'].map(x=>`<div class="tch">${x}</div>`).join('')}${cells}</div>
 <div class="lbl" style="margin-top:8px">Өдөр дээр дарж тухайн өдрийн даалгавар нэмнэ</div></div>
 ${nod.length?`<div class="pn" style="margin-top:12px"><div class="lbl" style="margin-bottom:6px">Хугацаагүй даалгаврууд · ${nod.length}</div><div class="chips">${nod.map(t=>`<button class="chip" data-a="editTask" data-id="${t.id}">${esc(t.t)}</button>`).join('')}</div></div>`:''}`;
}
Object.assign(A,{
 tView:id=>{ui.tv=id;route()},
 tSort:id=>{if(ui.tSort===id)ui.tDir*=-1;else{ui.tSort=id;ui.tDir=1}route()},
 tDone:(id,el)=>{const t=find('tasks',id);t.col=el.checked?'done':'todo';save();route()},
 tCol:(id,el)=>{find('tasks',id).col=el.value;save();route()},
 tPr:(id,el)=>{find('tasks',id).pr=el.value;save();route()},
 tCalM:d=>{const b=ui.tCal?new Date(ui.tCal+'-01T12:00'):new Date();b.setMonth(b.getMonth()+(+d));ui.tCal=dkey(b).slice(0,7);route()},
 tCalNew:(k,el,e)=>{if(e&&e.target.closest('.tcc'))return;openForm('Шинэ даалгавар · '+fmtD(k),taskF,{col:'todo',due:k},o=>S.tasks.unshift({id:uid(),...o}))},
});
document.addEventListener('keydown',e=>{if(e.target.id==='tAddRow'&&e.key==='Enter'&&e.target.value.trim()){S.tasks.unshift({id:uid(),t:e.target.value.trim(),col:'todo',tag:ui.tag||'',due:''});save();route();setTimeout(()=>{const n=$('#tAddRow');n&&n.focus()},30)}},true);
document.addEventListener('input',e=>{if(e.target.id==='tq'){ui.tq=e.target.value;const pos=e.target.selectionStart;route();const n=$('#tq');if(n){n.focus();n.setSelectionRange(pos,pos)}}},true);

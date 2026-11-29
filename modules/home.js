/* AZATH0TH · Миний Ертөнц — Нүүр хуудас ба төвлөрлийн таймер
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
V.home=()=>{
 const h=new Date().getHours();
 const greet=h<5?'Шөнийн мэнд':h<12?'Өглөөний мэнд':h<18?'Өдрийн мэнд':'Оройн мэнд';
 const open=S.tasks.filter(t=>t.col!=='done');
 const doing=S.tasks.filter(t=>t.col==='doing');
 const top=[...doing,...S.tasks.filter(t=>t.col==='todo')].slice(0,5);
 const habDone=S.habits.filter(x=>x.days[TODAY()]).length;
 const best=S.habits.reduce((m,x)=>Math.max(m,streak(x)),0);
 const lastJ=[...S.journal].sort((a,b)=>b.date.localeCompare(a.date))[0];
 const [q,qs]=todayQuote();
 const ap=S.projects.find(p=>p.status==='active')||S.projects[0];
 const title='Бодол бүр\nөөрийн одтой.';
 return `
 <section class="hero"><div class="spot"></div>
  <div class="stamp">Өөрийн замаар ✠</div>
  <div class="copy">
   <div class="hero-logo">${LOGO()}</div>
   <span class="tape">✠ ${esc(greet)}, ${esc(S.name)}</span>
   <h1 class="glitch" data-t="${esc(title)}">Бодол бүр<br><em>өөрийн одтой.</em></h1>
   <p>Дурсамж, мөрөөдөл, мэдлэг, төлөвлөгөө маань энд нэг дор оршино. Өөрийгөө таньж, санаагаа ургуулж, ирээдүйгээ өөрийн гараар бүтээх орон зай.</p>
   <div class="acts"><button class="btn red" data-a="newTask">+ Даалгавар</button><button class="btn" data-a="newJournal">☾ Тэмдэглэл бичих</button><button class="btn" data-go="projects">✒ Зохиол бичих</button></div>
  </div>
  ${SIGIL('hsig')}
 </section>
 <div class="wire"></div>
 <div class="grid g4" style="margin-bottom:14px">
  <div class="pn stat tilt"><div class="lbl">Хийгдэх ажил</div><b>${open.length}<i>✠</i></b><small>Үүнээс ${doing.length} нь хийгдэж байна</small></div>
  <div class="pn stat tilt"><div class="lbl">Өнөөдрийн хэвшил</div><b>${habDone}/${S.habits.length}<i>▦</i></b><small>Хамгийн урт цуваа: ${best} өдөр</small></div>
  <div class="pn stat tilt"><div class="lbl">Тэмдэглэл</div><b>${S.journal.length}<i>☾</i></b><small>Мэдлэгийн хуудас: ${S.notes.length}</small></div>
  <div class="pn stat tilt"><div class="lbl">Төвлөрсөн цаг</div><b>${S.pomos[TODAY()]||0}<i>⏱</i></b><small>Өнөөдрийн төвлөрлийн сесс</small></div>
 </div>
 <div class="grid dash">
  <div class="pn studs">
   <h3><span class="g">✦</span>Өнөөдрийн гол зорилт</h3>
   <input class="in" data-ch="focus" value="${esc(S.focus)}" placeholder="Өнөөдөр заавал хийх ганц зүйл юу вэ?" style="font:600 16px var(--body);margin-bottom:16px">
   <div class="lbl" style="margin-bottom:6px">Шуурхай тэмдэглэх · Enter дар</div>
   <div class="row"><select class="sel" id="qcT" style="width:auto"><option value="task">Даалгавар</option><option value="note">Санаа</option><option value="link">Холбоос</option></select><input class="in" id="qc" placeholder="Толгойд орсон зүйлээ шууд бич…"></div>
   <div class="lbl" style="margin:18px 0 4px">Дараагийн алхмууд</div>
   ${top.length?top.map(t=>`<div class="li"><input type="checkbox" class="chk" data-ch="doneTask" data-id="${t.id}" title="Дууссан гэж тэмдэглэх"><div class="t">${esc(t.t)}</div>${t.col==='doing'?'<span class="tag hot">хийж байна</span>':''}${t.tag?`<span class="tag">${esc(t.tag)}</span>`:''}</div>`).join(''):'<div class="empty">Бүх ажил дууссан. Өнөөдөр чи ялсан ✠</div>'}
  </div>
  <div class="pn">
   <h3><span class="g">⏱</span>Төвлөрлийн цаг</h3>
   <div class="pomo"><div class="ring" id="ring"><b id="pT">25:00</b><small id="pM">ТӨВЛӨРӨЛ</small></div>
   <div style="display:grid;gap:8px;flex:1"><button class="btn red" data-a="pomoGo" id="pGo">Эхлүүлэх</button><button class="btn" data-a="pomoReset">Дахин эхлүүлэх</button><div class="chips"><button class="chip ${pomo.len===25*60?'on':''}" data-a="pomoLen" data-id="25">25 мин</button><button class="chip ${pomo.len===50*60?'on':''}" data-a="pomoLen" data-id="50">50</button><button class="chip ${pomo.len===5*60?'on':''}" data-a="pomoLen" data-id="5">Амралт</button></div></div></div>
   <div class="orn">✠</div>
   <div class="qsrc">Өнөөдрийн үг · ${esc(qs)}</div>
   <p class="quote">${esc(q)}</p>
   <button class="btn sm" data-a="nextQuote">Өөр ишлэл ↻</button>
  </div>
  <div class="pn">
   <h3><span class="g">☩</span>Зорилгууд<button class="btn sm ghost r" data-go="goals">Бүгд →</button></h3>
   ${S.goals.slice(0,4).map(g=>`<div style="margin-bottom:15px;cursor:pointer" data-go="goals"><div class="row" style="justify-content:space-between;margin-bottom:7px"><b style="font-size:13px">${esc(g.t)}</b><span class="lbl" style="color:var(--acc)">${gprog(g)}%</span></div><div class="bar"><i style="width:${gprog(g)}%"></i></div></div>`).join('')||'<div class="empty">Зорилго нэмээгүй байна</div>'}
   ${ap?`<div class="orn">◈</div><div class="lbl" style="margin-bottom:6px">Идэвхтэй бүтээл</div><div style="cursor:pointer" data-go="projects"><b style="font:700 21px var(--serif)">${esc(ap.t)}</b><div class="bar" style="margin:8px 0"><i style="width:${pProg(ap)}%"></i></div>${ap.next?`<small class="muted">Дараагийн алхам: ${esc(ap.next)}</small>`:''}</div>`:''}
  </div>
  <div class="pn studs full">
   <h3><span class="g">✟</span>Миний зам<span class="lbl r" style="font-family:var(--mono)">Цэг дээр дарж засна</span></h3>
   ${pathHTML()}
  </div>
  <div class="pn full">
   <h3><span class="g">☾</span>Сүүлийн тэмдэглэл<button class="btn sm ghost r" data-go="journal">Бүгд →</button></h3>
   ${lastJ?`<div style="cursor:pointer" data-a="editJournal" data-id="${lastJ.id}"><div class="lbl">${esc(lastJ.date)} · ${(MOODS[lastJ.mood]||MOODS.calm).join(' ')}</div><b style="display:block;font:700 22px var(--serif);margin:6px 0 4px">${esc(lastJ.t)}</b><p class="muted" style="font-size:12.5px;margin:0">${esc(lastJ.body.slice(0,220))}${lastJ.body.length>220?'…':''}</p></div>`:'<div class="empty">Одоогоор тэмдэглэл алга</div>'}
   <div class="orn">☾</div>
   <div class="row"><span class="muted" style="font:italic 600 17px var(--serif);flex:1">${esc(PROMPTS[dayNo()%PROMPTS.length])}</span><button class="btn sm" data-a="newJournal" data-id="prompt">Бичих →</button></div>
  </div>
 </div>`;
};

function pathHTML(){return `<div class="path">${S.path.map((p,i)=>`<div class="stop ${p.st}" data-a="editStop" data-id="${p.id}"><div class="n"><span>${p.st==='done'?'✠':p.st==='now'?'✦':ROMAN[i]||i+1}</span></div><b>${esc(p.t)}</b><small>${esc(p.s)}</small><div class="when">${esc(p.w?p.w+' · ':'')}${PATHST[p.st]}</div></div>`).join('')}<div class="stop" data-a="newStop"><div class="n"><span>+</span></div><b class="muted">Шинэ цэг</b></div></div>`}


/* төвлөрлийн таймер */
const pomo={len:25*60,left:25*60,run:false,t:null,mode:'ТӨВЛӨРӨЛ'};
function paintPomo(){const r=$('#ring');if(!r)return;const m=Math.floor(pomo.left/60),s=pomo.left%60;$('#pT').textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');$('#pM').textContent=pomo.mode;r.style.setProperty('--p',(1-pomo.left/pomo.len)*100);const g=$('#pGo');if(g)g.textContent=pomo.run?'Түр зогсоох':'Эхлүүлэх';document.title=pomo.run?`${$('#pT').textContent} · Миний Ертөнц`:'Миний Ертөнц — Gothic Punk Workspace'}
function pomoStop(){clearInterval(pomo.t);pomo.run=false;document.title='Миний Ертөнц — Gothic Punk Workspace'}
function pomoToggle(){
 if(pomo.run){pomoStop();paintPomo();return}
 pomo.run=true;paintPomo();
 pomo.t=setInterval(()=>{pomo.left--;if(pomo.left<=0){pomoStop();if(pomo.mode==='ТӨВЛӨРӨЛ'){S.pomos[TODAY()]=(S.pomos[TODAY()]||0)+1;save();toast('Төвлөрөл дууслаа ✠ Жаахан амар')}else toast('Амралт дууслаа. Дахин урагшаа');pomo.left=pomo.len;if(cur()==='home'&&!typing()&&!modalOpen())route()}paintPomo()},1000);
}

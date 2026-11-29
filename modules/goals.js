/* AZATH0TH · Миний Ертөнц — Зорилго
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
V.goals=()=>head('goals','Ирээдүйн зураглал','Зорилго','Том зорилгоо жижиг алхмуудад хувааж, нэг нэгээр нь биелүүл.',`<button class="btn red" data-a="newGoal">+ Зорилго</button>`)+
 `<div class="pn studs" style="margin-bottom:14px"><h3><span class="g">✟</span>Миний зам</h3>${pathHTML()}</div>
 <div class="grid g3">${S.goals.map(g=>`<div class="pn studs"><div class="row" style="justify-content:space-between"><span class="tag hot">${esc(g.area||'—')}</span><span class="row" style="gap:4px"><button class="ib" data-a="editGoal" data-id="${g.id}" title="Засах">✎</button><button class="ib" data-a="delGoal" data-id="${g.id}" title="Устгах">✕</button></span></div>
  <h3 style="margin-top:12px">${esc(g.t)}</h3><div class="row" style="margin-bottom:12px"><div class="bar" style="flex:1"><i style="width:${gprog(g)}%"></i></div><b class="lbl" style="color:var(--acc)">${gprog(g)}%</b></div>
  ${g.steps.map((s,i)=>`<div class="li ${s.d?'done':''}"><input type="checkbox" class="chk" ${s.d?'checked':''} data-ch="step" data-id="${g.id}:${i}"><div class="t">${esc(s.t)}</div><button class="ib" data-a="delStep" data-id="${g.id}:${i}" style="width:22px;height:22px" title="Алхам устгах">✕</button></div>`).join('')}
  <input class="in" placeholder="+ Шинэ алхам нэмэх (Enter)" data-step="${g.id}" style="margin-top:10px"></div>`).join('')||'<div class="empty">Анхны зорилгоо нэмээрэй</div>'}</div>`;
